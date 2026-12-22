import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../server/index.js';
import { validate, canonical, network } from '../server/mail.js';
import { renderMail } from '../public/js/mail-template.js';

const O = 'https://iq.example.workers.dev';
const ok = { iq: 112, lo: 100, hi: 124, cap: '' };
const good = () => ({ email: 'a.b+c@example.com', lang: 'de', token: 'x'.repeat(30), result: { total: { ...ok }, domains: { fluid: { ...ok, on: true } }, mods: { eq: 60 } } });
const lim = (n) => { const m = new Map(); return { limit: async ({ key }) => { const c = (m.get(key) || 0) + 1; m.set(key, c); return { success: c <= n }; } }; };
const env = (o = {}) => ({ TURNSTILE_SITEKEY: 'site', TURNSTILE_SECRET: 'ts-secret', MAIL_URL: 'https://mail.example/exec', MAIL_SECRET: 'm-secret', IP_LIMIT: lim(4), TO_LIMIT: lim(2), ASSETS: { fetch: async () => new Response('asset') }, ...o });
const req = (body, { origin = O, method = 'POST', type = 'application/json', path = '/api/send', ip = '1.1.1.1' } = {}) => new Request(O + path, { method, headers: { ...(origin ? { origin } : {}), 'content-type': type, 'cf-connecting-ip': ip }, body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined });
let calls = [];
const net = (over = {}) => { calls = []; globalThis.fetch = async (u, init) => { calls.push([String(u), JSON.parse(init.body)]); if (String(u).includes('siteverify')) return Response.json({ success: true, hostname: 'iq.example.workers.dev', action: 'send', ...over.verify }); return Response.json(over.mail || { ok: true }); }; };
const st = async (r) => { const x = await r; return [x.status, await x.json()]; };

test('sends a valid result once', async () => { net(); assert.deepEqual(await st(worker.fetch(req(good()), env())), [200, { ok: true }]); assert.equal(calls.length, 2); assert.equal(calls[1][1].to, 'a.b+c@example.com'); assert.match(calls[1][1].html, /112/); });
test('rejects foreign or missing origin, wrong type, wrong method', async () => {
  net(); assert.equal((await st(worker.fetch(req(good(), { origin: 'https://evil.example' }), env())))[0], 403); assert.equal((await st(worker.fetch(req(good(), { origin: null }), env())))[0], 403);
  assert.equal((await st(worker.fetch(req(good(), { type: 'text/plain' }), env())))[0], 415); assert.equal((await st(worker.fetch(req(null, { method: 'GET' }), env())))[0], 405); assert.equal(calls.length, 0);
});
test('needs a real Turnstile answer for this host and action', async () => {
  for (const verify of [{ success: false }, { hostname: 'other.example' }, { action: 'login' }]) { net({ verify }); assert.deepEqual(await st(worker.fetch(req(good()), env())), [403, { error: 'token' }]); assert.equal(calls.length, 1); }
  net(); assert.equal((await st(worker.fetch(req({ ...good(), token: undefined }), env())))[0], 403); assert.equal(calls.length, 0);
});
test('test key only works on localhost', async () => { net({ verify: { hostname: 'x', action: '' } }); assert.equal((await st(worker.fetch(req(good()), env({ TURNSTILE_SECRET: '1x0000000000000000000000000000000AA' }))))[0], 403); });
test('limits per IP and per recipient', async () => {
  net(); const e = env(); for (let i = 0; i < 2; i++) assert.equal((await st(worker.fetch(req(good(), { ip: `2.2.2.${i}` }), e)))[0], 200); assert.equal((await st(worker.fetch(req({ ...good(), email: 'A.B+C@example.com' }, { ip: '2.2.2.9' }), e)))[0], 429);
  const f = env(); let last; for (let i = 0; i < 5; i++) last = (await st(worker.fetch(req({ ...good(), email: `u${i}@example.com` }), f)))[0]; assert.equal(last, 429);
});
test('limits body size', async () => { net(); assert.equal((await st(worker.fetch(req({ ...good(), pad: 'x'.repeat(9000) }), env())))[0], 413); });
test('addresses: only one plain address', () => {
  for (const email of ['a@b', 'a@example.com,b@example.com', 'a@example.com\nbcc: x@y.ch', 'a b@example.com', '<a@example.com>', 'a@exa..mple.com', '', null, ['a@example.com'], `${'a'.repeat(70)}@example.com`]) assert.equal(validate({ ...good(), email }).error, 'email', String(email));
});
test('only whitelisted numbers get into the mail', () => {
  const inj = '<script>alert(1)</script>';
  for (const f of [(g) => { g.result.total.iq = inj; }, (g) => { g.result.total.lo = 1e9; }, (g) => { g.result.total.cap = inj; }, (g) => { g.result.mods.eq = '60'; }, (g) => { g.result.domains = {}; }, (g) => { g.result.domains.fluid.iq = 1.5; }, (g) => { g.lang = '__proto__'; }]) { const g = good(); f(g); assert.ok(validate(g).error); }
  const g = good(); g.result.mods.x = inj; g.result.domains.evil = inj; g.note = inj; const m = renderMail(validate(g)); assert.ok(!JSON.stringify(m).includes('script'));
});
test('no secrets in any response', async () => {
  net({ mail: { ok: false, error: 'ts-secret m-secret' } }); const r = JSON.stringify(await st(worker.fetch(req(good()), env()))) + JSON.stringify(await st(worker.fetch(req(null, { method: 'GET', path: '/api/config' }), env()))); assert.ok(!/ts-secret|m-secret|mail\.example/.test(r)); assert.match(r, /"sitekey":"site"/);
});
test('stays off without configuration', async () => { net(); const e = env({ MAIL_SECRET: '' }); assert.deepEqual((await st(worker.fetch(req(null, { method: 'GET', path: '/api/config' }), e)))[1], { mail: false, sitekey: '', contact: '' }); assert.equal((await st(worker.fetch(req(good()), e)))[0], 503); });
test('network failure gives a clean error', async () => { globalThis.fetch = async () => { throw new Error('secret detail'); }; const o = console.error; console.error = () => {}; assert.deepEqual(await st(worker.fetch(req(good()), env())), [500, { error: 'other' }]); console.error = o; });
test('mail variants and IPv6 addresses count as one', () => {
  assert.equal(canonical('A.b+x@GoogleMail.com'), 'ab@gmail.com'); assert.equal(canonical('a.b+x@example.com'), 'a.b@example.com');
  assert.equal(network('2001:db8:1:2:aaaa::1'), network('2001:0db8:0001:0002:ffff:1:2:3')); assert.notEqual(network('2001:db8:1:2::1'), network('2001:db8:1:3::1')); assert.equal(network('::1'), '0:0:0:0'); assert.equal(network('1.2.3.4'), '1.2.3.4');
});

test('limits of the scale reach the mail as "or higher" and "or lower"', () => {
  const send = (total) => validate({ ...good(), result: { ...good().result, total } });
  const high = send({ iq: 145, lo: 139, hi: 163, cap: 'high' }), low = send({ iq: 70, lo: 50, hi: 76, cap: 'low' });
  assert.match(renderMail(high).text, /145 oder höher/); assert.match(renderMail({ ...low, lang: 'en' }).text, /70 or lower/);
  assert.equal(send({ iq: 180, lo: 170, hi: 190, cap: '' }).error, 'result'); assert.equal(send({ iq: 144, lo: 139, hi: 163, cap: 'high' }).error, 'result');
});

test('designed mail: thanks, honest note, graphics, no foreign files, small enough', () => {
  const full = { ...good(), result: { ...good().result, types: { matrix: [9, 15], logic: [0, 9] } } };
  for (const lang of ['de', 'en']) for (const auto of [true, false]) {
    const m = renderMail(validate({ ...full, lang }), { auto });
    for (const x of [m.html, m.text]) { assert.match(x, lang === 'de' ? /Danke/ : /Thank you/); assert.match(x, lang === 'de' ? /spielerisches Schätzen/ : /playful estimate/); assert.match(x, /112/); assert.match(x, /9 \/ 15/); assert.ok(!/undefined|NaN|\{\w+\}/.test(x)); }
    assert.ok(!/<(img|script|link|style)|url\(/i.test(m.html)); assert.ok(m.html.length < 60000, `${m.html.length}`);
  }
  for (const types of [{ matrix: [10, 9] }, { matrix: ['1', 9] }, { matrix: 3 }, 'x']) assert.equal(validate({ ...full, result: { ...full.result, types } }).error, 'result');
});
