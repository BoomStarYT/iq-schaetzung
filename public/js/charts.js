// All charts are made of dots. In the curve every dot stands for one of 100 people.
import { ageMean, AGE_MIN } from './norms.js';
import { normCdf } from './scoring.js';
import { t } from './i18n.js';
const LO = 55, HI = 145, SIGNAL = '#ffd400', OFF = '#3a3a40', REST = '#8f8f97', GROUP = '#9cc4ff';
const clamp = (v) => Math.max(LO, Math.min(HI, v));
const svg = (w, hgt, inner, label) => `<svg width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}" role="img" aria-label="${label}">${inner}</svg>`;
const dot = (x, y, r, fill, cls = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}"${cls ? ` class="${cls}"` : ''}/>`;

// 100 people in the order of their IQ (the 100 quantiles of the normal curve), stacked in
// columns of three IQ points
const inverse = (p) => { let a = -4, b = 4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (normCdf(m) < p) a = m; else b = m; } return (a + b) / 2; };
const STEP = 3, COLS = (HI - LO) / STEP;
export const PEOPLE = Array.from({ length: 100 }, (_, i) => { const iq = 100 + 15 * inverse((i + 0.5) / 100); return { iq, col: Math.max(0, Math.min(COLS - 1, Math.floor((iq - LO) / STEP))) }; });
{ const n = {}; for (const p of PEOPLE) { p.row = n[p.col] || 0; n[p.col] = p.row + 1; } }
const TOP = Math.max(...PEOPLE.map((p) => p.row)) + 1;

// below = how many of the 100 are lower; that many dots are white, the next one is you
export const crowd = ({ iq, below, label, lo = null, hi = null, drop = false }) => (w) => {
  const s = w / COLS, r = s * 0.36, base = TOP * s + 40, x = (v) => ((v - LO) / (HI - LO)) * w, you = Math.min(99, below);
  const people = PEOPLE.map((p, i) => dot((p.col + 0.5) * s, base - (p.row + 0.5) * s, i === you ? r * 1.12 : r, i < you ? '#fff' : i === you ? SIGNAL : OFF, drop ? `drop k${Math.floor(p.col / 3)}` : '')).join('');
  const y = PEOPLE[you], lx = (y.col + 0.5) * s, pile = base - PEOPLE.filter((p) => p.col === y.col).length * s;
  let lead = ''; for (let v = pile - 6; v > 24; v -= 7) lead += dot(lx, v, 1.3, SIGNAL);
  let band = '';
  if (lo !== null) for (let v = clamp(lo); v <= clamp(hi) + 0.01; v += (HI - LO) / Math.max(30, w / 9)) band += dot(x(v), base + 12, 2, SIGNAL);
  return svg(w, base + 48, `${people}${lead}${band}<text class="hi" x="${Math.max(34, Math.min(w - 34, lx)).toFixed(1)}" y="14" text-anchor="middle">${label}</text>
    ${[70, 85, 100, 115, 130].map((v) => `<text x="${x(v).toFixed(1)}" y="${base + 40}" text-anchor="middle">${v}</text>`).join('')}`, `${t('res.iq')} ${iq}`);
};
const shown = (r) => (r.capped === 'high' ? '135+' : r.capped === 'low' ? '&lt; 70' : r.iq);
export const bell = (r, below) => crowd({ iq: shown(r), label: `${t('res.you')} ${shown(r)}`, below, lo: r.capped ? null : r.lo, hi: r.hi, drop: true });

export const range = (r, group) => (w) => {
  const n = Math.max(31, Math.min(61, Math.round(w / 11))), at = (i) => LO + (i * (HI - LO)) / (n - 1), x = (v) => 8 + ((v - LO) / (HI - LO)) * (w - 16);
  const lo = r.capped === 'high' ? 135 : clamp(r.lo), hi = r.capped === 'low' ? 70 : clamp(r.hi), size = Math.min(3.4, ((w - 16) / (n - 1)) * 0.36), g = group == null ? 100 : group;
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
