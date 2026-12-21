import { ageMean, AGE_MIN } from './norms.js';
import { t } from './i18n.js';
const LO = 55, HI = 145;
const clamp = (v) => Math.max(LO, Math.min(HI, v));
const svg = (w, hgt, inner, label) => `<svg width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}" role="img" aria-label="${label}">${inner}</svg>`;

export const bell = (r) => (w) => {
  const H = 270, base = 222, top = 34, x = (v) => 12 + ((v - LO) / (HI - LO)) * (w - 24);
  const y = (v) => base - (base - top) * Math.exp(-0.5 * ((v - 100) / 15) ** 2);
  const path = (a, b) => { let s = ''; for (let v = a; v <= b + 1e-6; v += 0.5) s += `${s ? 'L' : 'M'}${x(v).toFixed(1)},${y(v).toFixed(1)}`; return s; };
  const lo = clamp(r.lo), hi = clamp(r.hi), m = clamp(r.iq), end = r.capped ? '' : `${r.iq}`;
  const a = r.capped === 'high' ? 135 : lo, b = r.capped === 'low' ? 70 : r.capped === 'high' ? HI : hi, a2 = r.capped === 'low' ? LO : a;
  return svg(w, H, `
    <path d="${path(a2, b)}L${x(b).toFixed(1)},${base}L${x(a2).toFixed(1)},${base}Z" fill="#fff" fill-opacity=".16"/>
    <path d="${path(LO, HI)}" fill="none" stroke="#8b9096" stroke-width="1.5"/>
    <line x1="12" x2="${w - 12}" y1="${base}" y2="${base}" stroke="#363a3f"/>
    ${[70, 85, 100, 115, 130].map((v) => `<line x1="${x(v)}" x2="${x(v)}" y1="${base}" y2="${base + 6}" stroke="#8b9096"/><text x="${x(v)}" y="${base + 26}" text-anchor="middle">${v}</text>`).join('')}
    ${r.capped ? '' : `<line x1="${x(m)}" x2="${x(m)}" y1="${y(m)}" y2="${base}" stroke="#ff7a17" stroke-width="2"/><circle cx="${x(m)}" cy="${y(m)}" r="5" fill="#ff7a17"/><text class="hi" x="${x(m)}" y="${y(m) - 14}" text-anchor="middle">${t('res.you')} ${end}</text>`}`, `${t('res.iq')} ${end}`);
};

export const range = (r, group) => (w) => {
  const x = (v) => 8 + ((v - LO) / (HI - LO)) * (w - 16);
  const lo = r.capped === 'high' ? 135 : clamp(r.lo), hi = r.capped === 'low' ? 70 : clamp(r.hi);
  const g = group == null ? 100 : group;
  return svg(w, 48, `
    <line x1="8" x2="${w - 8}" y1="20" y2="20" stroke="#363a3f"/>
    <rect x="${x(lo)}" y="15" width="${Math.max(4, x(hi) - x(lo))}" height="10" rx="5" fill="#fff" fill-opacity=".22"/>
    ${r.capped ? '' : `<circle cx="${x(clamp(r.iq))}" cy="20" r="6" fill="#fff"/>`}
    <line x1="${x(g)}" x2="${x(g)}" y1="8" y2="32" stroke="#a0c3ec" stroke-width="2"/>
    ${[70, 100, 130].map((v) => `<text x="${x(v)}" y="46" text-anchor="middle">${v}</text>`).join('')}`, `${r.lo} – ${r.hi}`);
};

export const ages = (age, dom) => (w) => {
  const H = 340, L = 44, B = 296, T = 16, a0 = AGE_MIN, a1 = 85;
  const x = (a) => L + ((Math.min(a1, a) - a0) / (a1 - a0)) * (w - L - 16);
  const y = (v) => B - ((clamp(v) - LO) / (HI - LO)) * (B - T);
  const curve = (d) => { let s = ''; for (let a = a0; a <= a1; a++) s += `${s ? 'L' : 'M'}${x(a).toFixed(1)},${y(100 + 15 * ageMean(d, a)).toFixed(1)}`; return s; };
  const dot = (d, col) => { const r = dom[d]; if (!r) return ''; const v = r.iq + 15 * ageMean(d, age); return `<circle cx="${x(age)}" cy="${y(v)}" r="7" fill="${col}" stroke="#0a0a0a" stroke-width="2"/>`; };
  return svg(w, H, `
    ${[70, 85, 100, 115, 130].map((v) => `<line x1="${L}" x2="${w - 16}" y1="${y(v)}" y2="${y(v)}" stroke="#212327"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${[20, 30, 40, 50, 60, 70, 80].map((a) => `<text x="${x(a)}" y="${B + 22}" text-anchor="middle">${a}</text>`).join('')}
    <text x="${w - 16}" y="${B + 42}" text-anchor="end">${t('res.ageAxis')}</text>
    <path d="${curve('fluid')}" fill="none" stroke="#ff7a17" stroke-width="2"/><path d="${curve('crystal')}" fill="none" stroke="#a0c3ec" stroke-width="2"/>
    <line x1="${x(age)}" x2="${x(age)}" y1="${T}" y2="${B}" stroke="#363a3f" stroke-dasharray="3 4"/>
    ${dot('fluid', '#ff7a17')}${dot('crystal', '#a0c3ec')}`, t('res.compare'));
};
