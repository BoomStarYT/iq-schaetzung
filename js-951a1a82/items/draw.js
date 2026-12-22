// Shared SVG helpers. Everything here returns strings built from constants only
// (no user input), using presentation attributes so a strict CSP can stay in place.
const INK = 'currentColor';
const MID = '#7d8187';
const f = (n) => Math.round(n * 100) / 100;

export function fillOf(level) { return level === 2 ? INK : level === 1 ? MID : 'none'; }

function regular(n, r, x, y, rot) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = ((-90 + rot + (360 / n) * i) * Math.PI) / 180;
    pts.push(`${f(x + r * Math.cos(a))},${f(y + r * Math.sin(a))}`);
  }
  return pts.join(' ');
}

export function shape(kind, { x = 50, y = 50, r = 30, fill = 0, rot = 0, sw = 3 } = {}) {
  const attrs = `fill="${fillOf(fill)}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"`;
  if (kind === 'circle') return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.92)}" ${attrs}/>`;
  if (kind === 'square') return `<polygon points="${regular(4, r * 1.2, x, y, 45 + rot)}" ${attrs}/>`;
  if (kind === 'diamond') return `<polygon points="${regular(4, r * 1.15, x, y, rot)}" ${attrs}/>`;
  if (kind === 'triangle') return `<polygon points="${regular(3, r * 1.2, x, y + r * 0.16, rot)}" ${attrs}/>`;
  if (kind === 'pentagon') return `<polygon points="${regular(5, r * 1.08, x, y, rot)}" ${attrs}/>`;
  if (kind === 'hexagon') return `<polygon points="${regular(6, r * 1.05, x, y, rot)}" ${attrs}/>`;
  if (kind === 'star') {
    const p = []; for (let i = 0; i < 10; i++) { const a = ((-90 + rot + 36 * i) * Math.PI) / 180, q = i % 2 ? r * 0.5 : r * 1.12; p.push(`${f(x + q * Math.cos(a))},${f(y + r * 0.06 + q * Math.sin(a))}`); }
    return `<polygon points="${p.join(' ')}" ${attrs}/>`;
  }
  if (kind === 'cross') {
    const a = r * 0.36, b = r;
    const p = [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]];
    return `<polygon points="${p.map(([u, v]) => `${f(x + u)},${f(y + v)}`).join(' ')}" ${attrs}/>`;
  }
  return '';
}

export function line(x1, y1, x2, y2, sw = 4) {
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>`;
}

export function svg(inner, vb = '0 0 100 100', cls = 'cell') {
  return `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
}

// Small deterministic generator so that option order is the same for everyone.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// parallel versions of one task: M05, M05b, M05c, M05d
export const TAG = ['', 'b', 'c', 'd'];
export function shuffle(list, rnd) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
