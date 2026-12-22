// Moral values are never accepted here (MODS): they are sensitive and stay in the browser.
// Checks the request. The mail itself is written by ../public/js/mail-template.js. The visitor can only influence numbers inside
// fixed limits, the language and the recipient. No free text ever reaches the mail.
const EMAIL = /^[^\s@,;:<>()[\]\\"'\u0000-\u001f\u007f-\uffff]{1,64}@[a-z0-9](?:[a-z0-9.-]{0,250}[a-z0-9])?\.[a-z]{2,24}$/i;
const DOMAINS = ['fluid', 'spatial', 'verbal', 'crystal'], MODS = ['mem', 'read', 'eq', 'sq', 'cope', 'crea'], CAPS = ['', 'high', 'low'];
const TYPES = ['matrix', 'analogy', 'rotation', 'vocabulary', 'series', 'logic', 'folding', 'knowledge'];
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
  // solved tasks: [solved, all], optional
  const types = [];
  if (r.types !== undefined) {
    if (!plain(r.types)) return { error: 'result' };
    for (const x of TYPES) if (has(r.types, x)) { const v = r.types[x]; if (!Array.isArray(v) || v.length !== 2 || !int(v[1], 1, 20) || !int(v[0], 0, v[1])) return { error: 'result' }; types.push({ id: x, ok: v[0], n: v[1] }); }
  }
  return { email: b.email, lang: b.lang, total, domains, types, mods };
}
