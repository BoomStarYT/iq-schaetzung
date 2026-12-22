// PDF and plain-text version of the result. The PDF is made in the browser.
import { t, getLang, facetText, partName } from './i18n.js';
import { MODULES } from './items/profiles.js';
import { DOMAINS } from './norms.js';
import { ORDER } from './battery.js';
import { mailText, SITE } from './mail-template.js';
import { countryName } from './views/setup.js';

const plainIq = (r) => (r.capped === 'high' ? `${r.max}+` : r.capped === 'low' ? `< ${r.min}` : String(r.iq));
const plainBand = (r) => (r.capped ? t('res.outside', { n: r.raw }) : `${r.lo}–${r.hi}`);
export function reportLines(S) {
  const r = S.result;
  return {
    total: [t('mailText.total'), plainIq(r.total), plainBand(r.total)],
    domains: DOMAINS.filter((d) => r.domains[d]).map((d) => [t(`domains.${d}`), plainIq(r.domains[d]), plainBand(r.domains[d]), r.counted.includes(d)]),
    mods: MODULES.filter((m) => S.mods[m]).map((m) => { const v = S.mods[m]; return [partName(m), v.total === null ? '' : `${v.total} / 100`, v.facets.map((f) => [t(`parts.${f.id}`), facetText(f)]), m]; }),
  };
}
// Moral values are left out on purpose: they are sensitive and a mail passes through others.
const mailMods = (mods) => { const some = mods.filter((x) => x[3] !== 'moral'); return [...(some.length ? ['', `${t('res.extra')}:`, ...some.flatMap(([a, b, fs]) => [`${a}: ${b}`, ...fs.map(([n, v]) => `- ${n}: ${v}`)])] : []), ...(some.length < mods.length ? ['', t('mailText.noMoral')] : [])]; };
export function mailBody(S) {
  const x = reportLines(S), row = ([a, b, c]) => `${a}: ${b}${c ? ` (${/^\d/.test(c) ? `${t('mailText.range')}: ` : ''}${c})` : ''}`;
  const T = mailText(getLang());
  return [T.thanks, '', T.intro, '', row(x.total), ...x.domains.map((d) => row(d) + (d[3] ? '' : `, ${t('res.notCounted')}`)),
    '', `${t('res.each')}:`, ...ORDER.filter((k) => S.result.types[k]).map((k) => `${t(`types.${k}`)}: ${t('res.solved', { a: S.result.types[k].ok, b: S.result.types[k].n })}`),
    ...mailMods(x.mods), '', `${T.playT}:`, T.play, ...T.points.map((p) => `- ${p}`), '', SITE].join('\n');
}
let lib;
const load = () => (lib ??= new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = new URL('./vendor/jspdf.umd.min.js', import.meta.url).href;
  s.onload = () => ok(window.jspdf.jsPDF); s.onerror = () => { lib = null; no(new Error('load')); };
  document.head.append(s);
}));
export async function makePdf(S) {
  const JsPDF = await load(), d = new JsPDF({ unit: 'mm', format: 'a4' }), x = reportLines(S), L = 20, R = 190;
  let y = 24;
  const text = (s, size = 11, col = 20, at = L, opt) => { d.setFontSize(size); d.setTextColor(col); d.text(s, at, y, opt); };
  const para = (s, size = 10, col = 90) => { d.setFontSize(size); d.setTextColor(col); for (const l of d.splitTextToSize(s, R - L)) { room(6); d.text(l, L, y); y += size * 0.48; } y += 2; };
  const room = (n) => { if (y + n > 280) { d.addPage(); y = 24; } };
  const rule = () => { d.setDrawColor(210); d.line(L, y, R, y); };
  text(t('name'), 11, 110); text(new Date().toLocaleDateString(getLang() === 'de' ? 'de-CH' : 'en-GB'), 11, 110, R, { align: 'right' }); y += 16;
  text(t('res.title'), 26); y += 26;
  text(x.total[1], 54); text(t('res.iq'), 11, 110, L + 52); y += 6;
  text(!S.result.total.capped ? `${t('res.band')}: ${x.total[2]}` : t(S.result.total.capped === 'high' ? 'res.capHigh' : 'res.capLow', { v: plainIq(S.result.total), a: S.result.total.lo, b: S.result.total.hi }), 11, 60, L + 52, { maxWidth: R - L - 52 }); y += 14;
  if (S.result.notes[0] === 'invalid') para(t('res.note.invalid'), 11, 20);
  // normal curve with the range
  const X = (v) => L + ((v - 50) / 100) * (R - L), H = 30, B = y + H, Y = (v) => B - H * Math.exp(-0.5 * ((v - 100) / 15) ** 2);
  const c = (v) => Math.max(50, Math.min(150, v)), tot = S.result.total;
  const a = tot.capped === 'high' ? tot.max : tot.capped === 'low' ? 50 : c(tot.lo), b = tot.capped === 'high' ? 150 : tot.capped === 'low' ? tot.min : c(tot.hi);
  d.setDrawColor(200); d.setLineWidth(0.25); for (let v = a; v <= b; v += 0.5) d.line(X(v), B, X(v), Y(v));
  d.setDrawColor(90); d.setLineWidth(0.4); for (let v = 50; v < 150; v++) d.line(X(v), Y(v), X(v + 1), Y(v + 1));
  if (!tot.capped) { d.setDrawColor(0); d.setLineWidth(1); d.line(X(c(tot.iq)), B, X(c(tot.iq)), Y(c(tot.iq))); }
  d.setLineWidth(0.2); y = B; rule(); y += 5; for (const v of [55, 70, 85, 100, 115, 130, 145]) text(String(v), 9, 110, X(v), { align: 'center' }); y += 12;
  text(t('res.areas'), 14); y += 5; rule(); y += 7;
  for (const [n, iq, band, on] of x.domains) { text(n + (on ? '' : ` (${t('res.notCounted')})`)); text(iq, 11, 20, 150, { align: 'right' }); text(band, 11, 110, R, { align: 'right' }); y += 3; rule(); y += 6; }
  y += 4; room(20 + ORDER.length * 6);
  text(t('res.each'), 14); y += 5; rule(); y += 7;
  for (const k of ORDER.filter((n) => S.result.types[n])) { const v = S.result.types[k]; text(t(`types.${k}`), 10); text(`${v.ok} / ${v.n}`, 10, 20, 150, { align: 'right' }); text(t('res.secs', { n: Math.round(v.sec / v.n) }), 10, 110, R, { align: 'right' }); y += 6; }
  y += 4;
  if (x.mods.length) {
    room(40); text(t('res.extra'), 14); y += 5; rule(); y += 7;
    for (const [n, v, fs] of x.mods) { room(10 + fs.length * 6); text(n); text(v, 11, 20, R, { align: 'right' }); y += 6; for (const [fn, fv] of fs) { text(fn, 9, 110, L + 4); text(fv, 9, 110, R, { align: 'right' }); y += 5; } rule(); y += 6; }
    y += 4;
  }
  room(40); text(t('res.notes'), 14); y += 7;
  for (const k of S.result.notes) para(t(`res.note.${k}`));
  const p = S.person, facts = [`${t('setup.age')}: ${p.age}`, p.sex !== 'n' && `${t('setup.sex')}: ${t(`setup.sexO.${p.sex}`)}`, p.country && `${t('setup.country').replace(/ \(.*/, '')}: ${countryName(p.country)}`, `${t('setup.mode')}: ${t(`home.${S.result.mode}T`)}`].filter(Boolean);
  para(facts.join('   '));
  return d.output('blob');
}
