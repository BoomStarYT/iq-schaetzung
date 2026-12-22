// E-mail form. The browser only sends numbers; the text of the mail is written by the
// server, so the form cannot be used to send foreign content to anybody.
import { h, btn } from './ui.js';
import { t, getLang } from './i18n.js';
import { DOMAINS } from './norms.js';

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
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the older way */ }
  const a = h('textarea', { class: 'sr', readonly: true }); a.value = text; document.body.append(a); a.select();
  try { return document.execCommand('copy'); } catch { return false; } finally { a.remove(); }
}
// outside the measurable range only the limit is sent
const cut = (r) => { const iq = Math.max(r.min, Math.min(r.max, r.iq)); return { iq, lo: Math.min(r.lo, iq), hi: Math.max(r.hi, iq), cap: r.capped || '' }; };
export const payload = (S) => ({
  total: cut(S.result.total),
  domains: Object.fromEntries(DOMAINS.filter((d) => S.result.domains[d]).map((d) => [d, { ...cut(S.result.domains[d]), on: S.result.counted.includes(d) }])),
  mods: Object.fromEntries(Object.entries(S.mods).filter(([, v]) => v.total !== null).map(([m, v]) => [m, v.total])),
});

export function mailForm(S, plain) {
  const box = h('div', { class: 'stack' });
  // Without a mail server: open a finished message in the person's own mail service.
  // mailto: alone does nothing on a PC without a mail program, so it is only one option.
  const own = () => {
    const su = encodeURIComponent(t('mailText.subject')), body = encodeURIComponent(plain()), done = h('p', { class: 'small', role: 'status' });
    const web = (label, href, cls = '') => h('a', { class: `btn ${cls}`, href, target: '_blank', rel: 'noopener noreferrer' }, label);
    const copy = btn(t('res.mailCopy'), async () => { done.textContent = t((await copyText(plain())) ? 'res.mailCopied' : 'res.mailCopyErr'); });
    box.replaceChildren(h('p', { class: 'small mute' }, t('res.mailOwnHint')),
      h('div', { class: 'row' }, web('Gmail', `https://mail.google.com/mail/?view=cm&fs=1&su=${su}&body=${body}`, 'primary'), web('Outlook', `https://outlook.live.com/mail/0/deeplink/compose?subject=${su}&body=${body}`), copy),
      h('p', { class: 'small mute' }, `${t('res.mailOther')} `, h('a', { href: `mailto:?subject=${su}&body=${body}` }, t('res.mailOwn'))), done);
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
