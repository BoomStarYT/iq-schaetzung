// Moral values are never accepted here (MODS): they are sensitive and stay in the browser.
// Checks the request and writes the mail. The visitor can only influence numbers inside
// fixed limits, the language and the recipient. No free text ever reaches the mail.
const EMAIL = /^[^\s@,;:<>()[\]\\"'\u0000-\u001f\u007f-\uffff]{1,64}@[a-z0-9](?:[a-z0-9.-]{0,250}[a-z0-9])?\.[a-z]{2,24}$/i;
const DOMAINS = ['fluid', 'spatial', 'verbal', 'crystal'], MODS = ['mem', 'read', 'eq', 'sq', 'cope', 'crea'], CAPS = ['', 'high', 'low'];
const TEXT = {
  de: { subject: 'Dein Ergebnis der IQ-Schätzung', title: 'Dein Ergebnis', iq: 'Geschätzter IQ', band: '90-%-Bereich', areas: 'Bereiche', extra: 'Zusatzteile (0 bis 100)', off: 'zählt nicht zum Gesamtwert', high: 'oder höher', low: 'oder tiefer',
    fluid: 'Fluide Intelligenz', spatial: 'Visuell-räumliches Denken', verbal: 'Verbales Denken', crystal: 'Kristalline Intelligenz', mem: 'Gedächtnis', read: 'Leseverständnis', eq: 'EQ, Emotionale Kompetenz', sq: 'SQ, Soziale Kompetenz', cope: 'Widerstandskraft', crea: 'Kreativität',
    note: 'Das ist eine Schätzung ohne Aufsicht, kein offizieller IQ-Test und keine Diagnose. 100 ist der Durchschnitt deiner Altersgruppe.', why: 'Du bekommst diese E-Mail, weil deine Adresse auf der Ergebnisseite eingegeben wurde. Warst du das nicht, kannst du sie löschen. Es folgen keine weiteren Nachrichten.' },
  en: { subject: 'Your IQ estimate result', title: 'Your result', iq: 'Estimated IQ', band: '90% range', areas: 'Areas', extra: 'Extra parts (0 to 100)', off: 'does not count towards the total', high: 'or higher', low: 'or lower',
    fluid: 'Fluid intelligence', spatial: 'Visual-spatial thinking', verbal: 'Verbal reasoning', crystal: 'Crystallized intelligence', mem: 'Memory', read: 'Reading comprehension', eq: 'EQ, emotional competence', sq: 'SQ, social competence', cope: 'Resilience', crea: 'Creativity',
    note: 'This is an unsupervised estimate, not an official IQ test and not a diagnosis. 100 is the average for your age group.', why: 'You receive this e-mail because your address was entered on the result page. If that was not you, you can delete it. No further messages will follow.' },
};
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const plain = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
function score(x) {
  if (!plain(x) || !int(x.iq, 70, 145) || !int(x.lo, 0, 200) || !int(x.hi, 0, 200) || x.lo > x.iq || x.iq > x.hi || !CAPS.includes(x.cap)) return null;
  if ((x.cap === 'high' && ![135, 140, 145].includes(x.iq)) || (x.cap === 'low' && x.iq !== 70)) return null;   // only the real limits
  return { iq: x.iq, lo: x.lo, hi: x.hi, cap: x.cap };
}
// a+tag@gmail.com and a.b@gmail.com reach the same inbox and count as one person
export function canonical(email) {
  let [name, host] = email.toLowerCase().split('@');
  name = name.split('+')[0];
  if (host === 'gmail.com' || host === 'googlemail.com') { name = name.replaceAll('.', ''); host = 'gmail.com'; }
  return `${name}@${host}`;
}
// one IPv6 connection owns a whole /64 network, so the limit counts networks there
export function network(ip) {
  if (!ip.includes(':')) return ip;
  const [a, b] = ip.toLowerCase().split('::'), left = a ? a.split(':') : [], right = b ? b.split(':') : [];
  const all = b === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return all.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':');
}
export function validate(b) {
  if (!plain(b)) return { error: 'json' };
  if (typeof b.email !== 'string' || b.email.length > 254 || b.email.includes('..') || !EMAIL.test(b.email)) return { error: 'email' };
  if (b.lang !== 'de' && b.lang !== 'en') return { error: 'lang' };
  const r = b.result;
  if (!plain(r) || !plain(r.domains) || !plain(r.mods)) return { error: 'result' };
  const total = score(r.total); if (!total) return { error: 'result' };
  const domains = [];
  for (const d of DOMAINS) if (has(r.domains, d)) { const s = score(r.domains[d]); if (!s) return { error: 'result' }; domains.push({ id: d, on: r.domains[d].on === true, ...s }); }
  if (!domains.length) return { error: 'result' };
  const mods = [];
  for (const m of MODS) if (has(r.mods, m)) { if (!int(r.mods[m], 0, 100)) return { error: 'result' }; mods.push({ id: m, v: r.mods[m] }); }
  return { email: b.email, lang: b.lang, total, domains, mods };
}
export function renderMail({ lang, total, domains, mods }) {
  const T = TEXT[lang];
  const val = (s) => (s.cap ? `${s.iq} ${T[s.cap]}` : String(s.iq)), band = (s) => (s.cap ? '' : `${s.lo}–${s.hi}`);
  const td = 'padding:10px 0;border-bottom:1px solid #e3e3e3;font-size:15px;color:#1a1a1a';
  const row = (a, b, c = '') => `<tr><td style="${td}">${a}</td><td style="${td};text-align:right">${b}</td><td style="${td};text-align:right;color:#6b6f75;padding-left:16px;white-space:nowrap">${c}</td></tr>`;
  const head = (x) => `<h2 style="font:400 18px/24px Arial,Helvetica,sans-serif;margin:32px 0 6px;color:#0a0a0a">${x}</h2>`;
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif"><div style="max-width:560px;margin:0 auto;padding:32px 20px">
<h1 style="font:400 26px/32px Arial,Helvetica,sans-serif;margin:0 0 24px;color:#0a0a0a">${T.title}</h1>
<p style="margin:0;font-size:14px;color:#6b6f75">${T.iq}</p><p style="margin:4px 0;font-size:${total.cap ? 34 : 60}px;line-height:1.1;color:#0a0a0a">${val(total)}</p>${total.cap ? '' : `<p style="margin:0;font-size:15px;color:#1a1a1a">${T.band}: ${band(total)}</p>`}
${head(T.areas)}<table role="presentation" width="100%" cellspacing="0" cellpadding="0">${domains.map((d) => row(T[d.id] + (d.on ? '' : ` (${T.off})`), val(d), band(d))).join('')}</table>
${mods.length ? `${head(T.extra)}<table role="presentation" width="100%" cellspacing="0" cellpadding="0">${mods.map((m) => row(T[m.id], m.v)).join('')}</table>` : ''}
<p style="margin:28px 0 0;font-size:14px;line-height:21px;color:#1a1a1a">${T.note}</p><p style="margin:16px 0 0;font-size:12px;line-height:18px;color:#6b6f75">${T.why}</p></div></body></html>`;
  const text = [T.title, '', `${T.iq}: ${val(total)}${total.cap ? '' : ` (${T.band}: ${band(total)})`}`, '', `${T.areas}:`, ...domains.map((d) => `${T[d.id]}: ${val(d)}${d.cap ? '' : ` (${band(d)})`}${d.on ? '' : `, ${T.off}`}`), ...(mods.length ? ['', `${T.extra}:`, ...mods.map((m) => `${T[m.id]}: ${m.v}`)] : []), '', T.note, '', T.why].join('\n');
  return { subject: T.subject, html, text };
}
