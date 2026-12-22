// Cloudflare Worker. Serves the static site and one endpoint that mails a person their
// own result. No key is in this file: all secrets come from the Worker settings (env).
//   Variables: TURNSTILE_SITEKEY (public), CONTACT (optional, public)
//   Secrets:   TURNSTILE_SECRET, MAIL_URL, MAIL_SECRET
import { validate, canonical, network } from './mail.js';
import { renderMail } from '../public/js/mail-template.js';

const MAX_BODY = 6000;
const HEADERS = {
  'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'", 'referrer-policy': 'no-referrer', 'cross-origin-resource-policy': 'same-origin',
  'strict-transport-security': 'max-age=31536000',
};
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { ...HEADERS, ...extra } });
const ready = (env) => Boolean(env.TURNSTILE_SITEKEY && env.TURNSTILE_SECRET && env.MAIL_URL && env.MAIL_SECRET);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      if (url.pathname === '/api/config') {
        if (request.method !== 'GET') return json({ error: 'method' }, 405, { allow: 'GET' });
        return json({ mail: ready(env), sitekey: ready(env) ? env.TURNSTILE_SITEKEY : '', contact: env.CONTACT || '' });
      }
      if (url.pathname === '/api/send') {
        if (request.method !== 'POST') return json({ error: 'method' }, 405, { allow: 'POST' });
        return await send(request, env, url);
      }
      return json({ error: 'not_found' }, 404);
    } catch (e) {
      console.error('api error', e?.name);   // never log addresses or results
      return json({ error: 'other' }, 500);
    }
  },
};

async function send(request, env, url) {
  if (!ready(env)) return json({ error: 'other' }, 503);
  // only our own pages may call this
  if (request.headers.get('origin') !== url.origin) return json({ error: 'origin' }, 403);
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return json({ error: 'type' }, 415);
  // fail closed: without a working limiter nothing is sent
  const ip = request.headers.get('cf-connecting-ip') || 'none';
  if (!(await env.IP_LIMIT.limit({ key: network(ip) })).success) return json({ error: 'rate' }, 429, { 'retry-after': '60' });

  const raw = await readLimited(request);
  if (raw === null) return json({ error: 'size' }, 413);
  let body; try { body = JSON.parse(raw); } catch { return json({ error: 'json' }, 400); }
  const data = validate(body);
  if (data.error) return json({ error: data.error }, 400);

  if (!(await human(body.token, env, url.hostname))) return json({ error: 'token' }, 403);
  if (!(await env.TO_LIMIT.limit({ key: await digest(canonical(data.email)) })).success) return json({ error: 'rate' }, 429, { 'retry-after': '60' });

  const mail = renderMail(data, { site: `${url.origin}/`, auto: true });
  const r = await fetch(env.MAIL_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ secret: env.MAIL_SECRET, to: data.email, ...mail }), signal: AbortSignal.timeout(20000) });
  const out = r.ok ? await r.json().catch(() => ({})) : {};
  if (out.ok === true) return json({ ok: true });
  return json({ error: out.error === 'quota' ? 'quota' : 'other' }, 502);
}

async function readLimited(request) {
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY || !request.body) return null;
  const reader = request.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; n += value.byteLength; if (n > MAX_BODY) { await reader.cancel(); return null; } parts.push(value); }
  const all = new Uint8Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.byteLength; }
  return new TextDecoder().decode(all);
}
async function human(token, env, hostname) {
  if (typeof token !== 'string' || token.length < 10 || token.length > 2048) return false;
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token }), signal: AbortSignal.timeout(10000) });
  if (!r.ok) return false;
  const v = await r.json();
  const testKey = env.TURNSTILE_SECRET === '1x0000000000000000000000000000000AA' && (hostname === 'localhost' || hostname === '127.0.0.1');
  return v.success === true && (testKey || (v.hostname === hostname && v.action === 'send'));
}
async function digest(text) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
