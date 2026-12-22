// All charts are made of dots. In the curve every dot stands for one of 1000 people.
import { ageMean, AGE_MIN } from './norms.js';
import { normCdf } from './scoring.js';
import { t, getLang } from './i18n.js';
const LO = 55, HI = 145, SIGNAL = '#ffd400', OFF = '#3a3a40', REST = '#8f8f97', GROUP = '#9cc4ff';
const clamp = (v) => Math.max(LO, Math.min(HI, v));
const svg = (w, hgt, inner, label) => `<svg width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}" role="img" aria-label="${label}">${inner}</svg>`;
const dot = (x, y, r, fill, cls = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}"${cls ? ` class="${cls}"` : ''}/>`;

// 1000 people on the normal curve. One column for every IQ point from 50 to 150. The thin ends
// come from the quantiles (person 1, 2, 3 ... of 1000), the middle is the exact share per column,
// rounded so that everything adds up to 1000 and the outline stays smooth.
const inverse = (p) => { let a = -4, b = 4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (normCdf(m) < p) a = m; else b = m; } return (a + b) / 2; };
const FROM = 50, TO = 150, COLS = TO - FROM + 1, END = 30;
export const PILES = Array(COLS).fill(0);
for (let i = 0; i < 1000; i++) { const v = Math.round(100 + 15 * inverse((i + 0.5) / 1000)); if (Math.abs(v - 100) >= END) PILES[v - FROM]++; }
{
  const mid = PILES.map((_, c) => c).filter((c) => Math.abs(c + FROM - 100) < END), part = (c) => normCdf((c + FROM - 99.5) / 15) - normCdf((c + FROM - 100.5) / 15);
  const people = 1000 - PILES.reduce((x, y) => x + y, 0), sum = mid.reduce((x, c) => x + part(c), 0), want = Object.fromEntries(mid.map((c) => [c, (people * part(c)) / sum]));
  for (const c of mid) PILES[c] = Math.floor(want[c]);
  let left = 1000 - PILES.reduce((x, y) => x + y, 0);
  for (const c of mid.slice().sort((x, y) => (want[y] % 1) - (want[x] % 1))) if (left-- > 0) PILES[c]++;
}
const TOP = Math.max(...PILES), MARKS = [55, 70, 85, 100, 115, 130, 145];
const PARTS = [[FROM, 70], [70, 85], [85, 100], [100, 115], [115, 130], [130, TO]];
const partShare = ([a, b]) => Math.round(100 * ((b === TO ? 1 : normCdf((b - 100) / 15)) - (a === FROM ? 0 : normCdf((a - 100) / 15))));
export const iqAt = (x, w) => Math.floor((x / w) * COLS) + FROM;

// white = lower value, yellow = the same IQ point as you, grey = higher value
export const crowd = ({ iq, shown = iq, label, lo = null, hi = null, drop = false }) => (w) => {
  const s = w / COLS, r = s * 0.39, base = TOP * s + 44, x = (v) => (v - FROM + 0.5) * s, at = Math.max(FROM, Math.min(TO, iq));
  // every pile is one line of round points, so 1000 dots stay fast while the slider moves
  const piles = PILES.map((n, c) => (n ? { c, col: c + FROM < at ? '#fff' : c + FROM > at ? OFF : SIGNAL, d: Array.from({ length: n }, (_, k) => `M${x(c + FROM).toFixed(1)} ${(base - (k + 0.5) * s).toFixed(1)}h.01`).join('') } : null)).filter(Boolean);
  const people = piles.map((p) => `<path d="${p.d}" fill="none" stroke="${p.col}" stroke-width="${(2 * r).toFixed(2)}" stroke-linecap="round"${drop ? ` class="drop k${Math.floor(p.c / 10.2)}"` : ''}/>`).join('');
  const lx = x(at), pile = base - PILES[at - FROM] * s;
  const lines = MARKS.map((v) => `<line x1="${x(v).toFixed(1)}" x2="${x(v).toFixed(1)}" y1="${base + 5}" y2="${base + 12}" stroke="${OFF}" stroke-width="1.5"/>`).join('');
  let lead = ''; for (let v = pile - 8; v > 24; v -= 7) lead += dot(lx, v, 1.3, SIGNAL);
  const you = PILES[at - FROM] ? '' : dot(lx, base - s / 2, Math.max(3, r), SIGNAL);
  let band = ''; const c = (v) => Math.max(FROM, Math.min(TO, v));
  if (lo !== null) for (let v = c(lo); v <= c(hi) + 0.01; v += (TO - FROM) / Math.max(30, w / 9)) band += dot(x(v), base + 8, 2, SIGNAL);
  const half = Math.max(24, label.length * 4.2), y = base + 32;
  return svg(w, base + 60, `${people}${you}${lead}${band || lines}<text class="hi" x="${Math.max(half, Math.min(w - half, lx)).toFixed(1)}" y="14" text-anchor="middle">${label}</text>
    ${MARKS.map((v) => `<text x="${x(v).toFixed(1)}" y="${y}" text-anchor="middle">${v}</text>`).join('')}
    ${PARTS.map((p) => `<text class="${at >= p[0] && (at < p[1] || p[1] === TO) ? 'on' : 'part'}" x="${((x(p[0]) + x(p[1])) / 2).toFixed(1)}" y="${y + 24}" text-anchor="middle">${partShare(p)}${getLang() === 'de' ? '\u00a0' : ''}%</text>`).join('')}`, `${t('res.iq')} ${shown}`);
};
const shown = (r) => (r.capped === 'high' ? `${r.max}+` : r.capped === 'low' ? `&lt; ${r.min}` : r.iq);
export const bell = (r) => crowd({ iq: r.capped === 'high' ? r.max : r.capped === 'low' ? r.min : r.iq, shown: shown(r), label: `${t('res.you')} ${shown(r)}`, lo: r.capped ? null : r.lo, hi: r.hi, drop: true });

export const range = (r, group) => (w) => {
  const n = Math.max(31, Math.min(61, Math.round(w / 11))), at = (i) => LO + (i * (HI - LO)) / (n - 1), x = (v) => 8 + ((v - LO) / (HI - LO)) * (w - 16);
  const lo = r.capped === 'high' ? r.max : clamp(r.lo), hi = r.capped === 'low' ? r.min : clamp(r.hi), size = Math.min(3.4, ((w - 16) / (n - 1)) * 0.36), g = group == null ? 100 : group;
  const row = Array.from({ length: n }, (_, i) => dot(x(at(i)), 18, size, at(i) >= lo - 0.8 && at(i) <= hi + 0.8 ? '#fff' : OFF)).join('');
  return svg(w, 48, `${row}<circle cx="${x(g).toFixed(1)}" cy="18" r="8" fill="none" stroke="${GROUP}" stroke-width="2"/>${r.capped ? '' : dot(x(clamp(r.iq)), 18, 6.5, SIGNAL)}
    ${[70, 100, 130].map((v) => `<text x="${x(v)}" y="46" text-anchor="middle">${v}</text>`).join('')}`, `${r.lo} – ${r.hi}`);
};

export const ages = (age, dom) => (w) => {
  const H = 340, L = 44, B = 296, T = 16, a0 = AGE_MIN, a1 = 85;
  const x = (a) => L + ((Math.min(a1, a) - a0) / (a1 - a0)) * (w - L - 16);
  const y = (v) => B - ((clamp(v) - LO) / (HI - LO)) * (B - T);
  const curve = (d, col) => { const n = Math.round((w - L) / 13); return Array.from({ length: n + 1 }, (_, i) => a0 + (i * (a1 - a0)) / n).map((a) => dot(x(a), y(100 + 15 * ageMean(d, a)), 2.6, col)).join(''); };
  const you = (d, col) => { const r = dom[d]; if (!r) return ''; const v = r.iq + 15 * ageMean(d, age); return `<circle cx="${x(age)}" cy="${y(v)}" r="8" fill="${col}" stroke="#000" stroke-width="3"/>`; };
  return svg(w, H, `
    ${[70, 85, 100, 115, 130].map((v) => `<line x1="${L}" x2="${w - 16}" y1="${y(v)}" y2="${y(v)}" stroke="#2c2c31" stroke-width="2" stroke-linecap="round" stroke-dasharray="0 8"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${[20, 30, 40, 50, 60, 70, 80].map((a) => `<text x="${x(a)}" y="${B + 22}" text-anchor="middle">${a}</text>`).join('')}
    <text x="${w - 16}" y="${B + 42}" text-anchor="end">${t('res.ageAxis')}</text>
    ${curve('fluid', SIGNAL)}${curve('crystal', GROUP)}
    <line x1="${x(age)}" x2="${x(age)}" y1="${T}" y2="${B}" stroke="${REST}" stroke-width="2" stroke-linecap="round" stroke-dasharray="0 7"/>
    ${you('fluid', SIGNAL)}${you('crystal', GROUP)}`, t('res.compare'));
};
