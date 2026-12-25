// E-mail form. The browser only sends numbers; the text of the mail is written by the
// server, so the form cannot be used to send foreign content to anybody.
import { h, btn } from './ui.js';
import { t, getLang } from './i18n.js';
import { DOMAINS } from './norms.js';
import { ORDER } from './battery.js';
import { MODULES } from './items/profiles.js';
import { renderMail } from './mail-template.js';

const EMAIL = /^[^\s@,;<>()[\]\\"']{1,64}@[a-z0-9](?:[a-z0-9.-]{0,250}[a-z0-9])?\.[a-z]{2,24}$/i;
let config, script;
const noServer = () => Boolean(document.querySelector('meta[name="iq-host"]')); // static hosting, no mail endpoint
const getConfig = () => (config ??= noServer() ? Promise.resolve(null) : fetch('api/config', { headers: { accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)).catch(() => null));
const loadTurnstile = () => (script ??= new Promise((ok, no) => {
  const s = document.createElement('script');
  window.iqTurnstileReady = ok;
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=iqTurnstileReady'; s.async = true;
  s.onerror = () => { script = null; no(new Error('turnstile')); };
  document.head.append(s);
}));
// Copies the designed mail together with a plain version. The copy event works at once, so it
// is finished before the new tab opens; the newer interface is the second try.
async function copyMail({ html, text }) {
  let done = false;
  const put = (e) => { e.clipboardData.setData('text/html', html); e.clipboardData.setData('text/plain', text); e.preventDefault(); done = true; };
  document.addEventListener('copy', put, { once: true, capture: true });
  try { document.execCommand('copy'); } catch { /* not allowed here */ }
  document.removeEventListener('copy', put, { capture: true });
  if (done) return true;
  try { await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]); return true; } catch { return false; }
}
// shows the mail inside the page, shielded from the styles of the site
function mailView(html) {
  const host = h('div', { class: 'mailview', tabindex: '0', role: 'region', 'aria-label': t('res.mailView') }), root = host.attachShadow({ mode: 'open' });
  const doc = new DOMParser().parseFromString(html, 'text/html');
  // the security rules of the page forbid style attributes, setting them by script is allowed
  for (const el of doc.body.querySelectorAll('[style]')) { const s = el.getAttribute('style'); el.removeAttribute('style'); el.style.cssText = s; }
  for (const a of doc.body.querySelectorAll('a')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  const page = h('div'); page.append(...doc.body.childNodes); root.append(page);
  // the mail needs 320 pixels, in narrower boxes it is shown a little smaller
  new ResizeObserver(() => { const w = host.clientWidth; if (w) page.style.zoom = String(Math.min(1, w / 322)); }).observe(host);
  return host;
}
// outside the measurable range only the limit is sent
const cut = (r) => { const iq = Math.max(r.min, Math.min(r.max, r.iq)); return { iq, lo: Math.min(r.lo, iq), hi: Math.max(r.hi, iq), cap: r.capped || '' }; };
export const payload = (S) => ({
  total: cut(S.result.total),
  domains: Object.fromEntries(DOMAINS.filter((d) => S.result.domains[d]).map((d) => [d, { ...cut(S.result.domains[d]), on: S.result.counted.includes(d) }])),
  types: Object.fromEntries(ORDER.filter((x) => S.result.types[x]).map((x) => [x, [S.result.types[x].ok, S.result.types[x].n]])),
  mods: Object.fromEntries(Object.entries(S.mods).filter(([m, v]) => m !== 'moral' && v.total !== null).map(([m, v]) => [m, v.total])),
});

// the same shape that server/mail.js makes out of the payload
const list = (o) => Object.entries(o);
export const mailData = (S) => { const p = payload(S); return { lang: getLang(), total: p.total, domains: list(p.domains).map(([id, v]) => ({ id, ...v })), types: list(p.types).map(([id, [ok, n]]) => ({ id, ok, n })), mods: MODULES.filter((m) => p.mods[m] !== undefined).map((id) => ({ id, v: p.mods[id] })) }; };

export function mailForm(S, plain) {
  const box = h('div', { class: 'stack' });
  // Without a mail server: a link can only hand over plain text. So the designed mail is copied
  // and a new message opens in the person's own mail service, ready for pasting. This also keeps
  // the result out of web addresses and the browser history.
  const own = () => {
    const mail = renderMail(mailData(S)), su = encodeURIComponent(mail.subject), body = encodeURIComponent(plain()), done = h('p', { class: 'small', role: 'status' });
    const GMAIL = `https://mail.google.com/mail/?view=cm&fs=1&su=${su}`, OUTLOOK = `https://outlook.live.com/mail/0/deeplink/compose?subject=${su}`;
    const copy = async () => { done.textContent = ''; const ok = await copyMail(mail); done.textContent = t(ok ? 'res.mailCopied' : 'res.mailCopyErr'); };
    const web = (label, href, cls = '') => h('a', { class: `btn ${cls}`, href, target: '_blank', rel: 'noopener noreferrer', onclick: copy }, label);
    box.replaceChildren(h('div', { class: 'mailgrid' }, mailView(mail.html), h('div', { class: 'stack' }, h('p', {}, t('res.mailLead')), h('ol', { class: 'mailsteps' }, t('res.mailSteps').map((x) => h('li', {}, x))),
      h('div', { class: 'row' }, web('Gmail', GMAIL, 'primary'), web('Outlook', OUTLOOK), btn(t('res.mailCopy'), copy)), done,
      h('p', { class: 'small mute' }, `${t('res.mailOther')} `, h('a', { href: `mailto:?subject=${su}&body=${body}` }, t('res.mailOwn'))))));
  };
  getConfig().then((c) => {
    if (!c || !c.mail || !c.sitekey) { own(); return; }
    let token = '', widget = null;
    const msg = h('p', { class: 'err', role: 'alert' }), ok = h('p', { role: 'status' });
    const email = h('input', { class: 'input', id: 'email', type: 'email', autocomplete: 'email', maxlength: '254', 'aria-describedby': 'mail-err' }); msg.id = 'mail-err';
    const consent = h('input', { type: 'checkbox', id: 'consent' }), slot = h('div');
    const send = h('button', { class: 'btn primary', type: 'submit' }, t('res.send'));
    const fail = (k) => { msg.textContent = t(`res.mailErr.${k}`); };
    const form = h('form', { class: 'stack', novalidate: true, onsubmit: async (e) => {
      e.preventDefault(); msg.textContent = ''; ok.textContent = '';
      const to = email.value.trim();
      if (!EMAIL.test(to)) { fail('email'); email.focus(); return; }
      if (!consent.checked) { fail('consent'); consent.focus(); return; }
      if (!token) { fail('token'); return; }
      send.disabled = true; send.textContent = t('res.sending');
      let code = 'other';
      try {
        const r = await fetch('api/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: to, lang: getLang(), token, result: payload(S) }) });
        code = r.ok ? '' : (await r.json().catch(() => ({}))).error || 'other';
      } catch { /* network */ }
      send.disabled = false; send.textContent = t('res.send'); token = '';
      try { window.turnstile.reset(widget); } catch { /* widget gone */ }
      if (code) fail(['email', 'token', 'rate', 'quota'].includes(code) ? code : 'other'); else { ok.textContent = t('res.sent'); email.value = ''; consent.checked = false; }
    } }, h('div', { class: 'field' }, h('label', { for: 'email' }, t('res.mailL')), email), h('label', { class: 'check', for: 'consent' }, consent, h('span', {}, t('res.consent'))), slot, h('div', {}, send), msg, ok);
    box.replaceChildren(form);
    // Cloudflare is only contacted once somebody actually starts to fill in the form
    let started = false;
    const start = () => { if (started) return; started = true; loadTurnstile().then(() => { widget = window.turnstile.render(slot, { sitekey: c.sitekey, action: 'send', theme: 'dark', language: getLang(), callback: (x) => { token = x; msg.textContent = ''; }, 'expired-callback': () => { token = ''; }, 'error-callback': () => { token = ''; return true; } }); }).catch(own); };
    form.addEventListener('focusin', start, { once: true });
  });
  return box;
}
