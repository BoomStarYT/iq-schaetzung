// Matrix reasoning. Every item is generated from explicit row rules (taxonomy of
// Carpenter, Just & Shell, 1990). The 8 options are all combinations of three
// two-valued features, so each feature value appears exactly 4 times and the
// answer cannot be found by looking at the options alone.
import { shape, line, svg, seeded, shuffle } from './draw.js';

const cw = (r, c) => (r + c) % 3;        // distribution of three, first diagonal
const ccw = (r, c) => (r + 2 * c) % 3;   // distribution of three, second diagonal

const LAYOUT = {
  1: [[50, 50]], 2: [[32, 50], [68, 50]], 3: [[50, 31], [31, 66], [69, 66]],
  4: [[32, 32], [68, 32], [32, 68], [68, 68]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 34], [50, 34], [72, 34], [28, 66], [50, 66], [72, 66]],
};
const BORDER = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]]; // clockwise
const G = [18, 50, 82];
// twelve line segments on a 3x3 grid of points: 4 sides, 4 half diagonals, 4 half axes
const SEG = [
  [18, 18, 82, 18], [82, 18, 82, 82], [82, 82, 18, 82], [18, 82, 18, 18],
  [18, 18, 50, 50], [82, 18, 50, 50], [82, 82, 50, 50], [18, 82, 50, 50],
  [50, 18, 50, 50], [82, 50, 50, 50], [50, 82, 50, 50], [18, 50, 50, 50],
];
const bits = (...i) => i.reduce((m, k) => m | (1 << k), 0);

const DRAW = {
  glyph: (a) => shape(a.shape, { r: a.size, fill: a.fill, rot: a.rot || 0 }),
  nested: (a) => shape(a.outer, { r: 37, fill: 0 }) + shape(a.inner, { r: 14, fill: a.ifill }),
  count: (a) => LAYOUT[a.n].map(([x, y]) => shape(a.shape, { x, y, r: 12, fill: a.fill, sw: 2.5 })).join(''),
  clock: (a) => {
    const hand = (deg, len, end) => {
      const t = ((deg - 90) * Math.PI) / 180, x = 50 + len * Math.cos(t), y = 50 + len * Math.sin(t);
      const tip = end === 'ball' ? `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="6" fill="currentColor"/>`
        : `<polygon points="0,-9 7,5 -7,5" fill="currentColor" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg})"/>`;
      return line(50, 50, x, y) + tip;
    };
    return (a.ring ? shape('circle', { r: 46, sw: 2 }) : '') + hand(a.h1, 32, a.end || 'arrow')
      + (a.h2 === undefined ? '' : hand(a.h2, 27, 'ball')) + (a.mark ? shape(a.mark, { r: 10, fill: 2 }) : '');
  },
  orbit: (a) => {
    const at = (p) => BORDER[p].map((k) => G[k]);
    const grid = G.map((x) => G.map((y) => `<rect x="${x - 15}" y="${y - 15}" width="30" height="30" fill="none" stroke="#363a3f" stroke-width="1.5"/>`).join('')).join('');
    const [x1, y1] = at(a.p1), [x2, y2] = at(a.p2);
    return grid + shape('circle', { x: x1, y: y1, r: 11, fill: 2 }) + shape(a.kind, { x: x2, y: y2, r: 9, fill: 0 });
  },
  seg: (a) => (a.frame ? shape(a.frame, { r: a.frame === 'circle' ? 50 : a.frame === 'square' ? 40 : 42, sw: 2 }) : '')
    + `<g${a.frame ? ' transform="translate(50 50) scale(.52) translate(-50 -50)"' : ''}>`
    + SEG.map((s, i) => (a.m & (1 << i) ? line(...s, a.frame ? 7 : 4.5) : '')).join('') + '</g>',
  board: (a) => {
    let s = '';
    for (let i = 0; i < 9; i++) {
      const x = 8 + (i % 3) * 28, y = 8 + Math.floor(i / 3) * 28;
      s += `<rect x="${x}" y="${y}" width="28" height="28" fill="${a.m & (1 << i) ? 'currentColor' : 'none'}" stroke="#7d8187" stroke-width="2"/>`;
    }
    return s;
  },
  signed: (a) => {
    const L = { 1: [50], 2: [34, 66], 3: [22, 50, 78], 4: [14, 38, 62, 86] }[a.n];
    return L.map((x) => shape(a.shape, { x, y: 50, r: a.n === 4 ? 9 : 11, fill: a.fill, sw: 2.5 })).join('');
  },
};
export const drawCell = (family, a) => svg(DRAW[family](a));

const S1 = ['circle', 'square', 'triangle'], S2 = ['diamond', 'pentagon', 'cross'], S3 = ['hexagon', 'cross', 'triangle'], S4 = ['hexagon', 'diamond', 'triangle'];
const SIZE = [16, 25, 35];

// or / xor tables: first two columns given, third column computed
const OR = [[bits(0, 4), bits(2, 6)], [bits(3, 9), bits(1, 11)], [bits(8, 5), bits(7, 0)]];
const XOR = [[bits(0, 1, 4, 6), bits(1, 2, 6)], [bits(3, 8, 10, 5), bits(8, 0, 5)], [bits(4, 5, 2, 3), bits(5, 7, 3, 1)]];
const XOR2 = [[bits(4, 6, 8, 11), bits(6, 8, 5)], [bits(9, 11, 7, 4), bits(4, 9, 10)], [bits(5, 7, 10, 8), bits(7, 9, 8, 6)]];
const EQ = [[0b110010011, 0b010110001], [0b001011010, 0b101001110], [0b011100101, 0b110101001]];
const pair = (t, op) => (r, c) => (c < 2 ? t[r][c] : op(t[r][0], t[r][1]));
const xor = (a, b) => a ^ b;
const xnor = (a, b) => ~(a ^ b) & 511;

// a = discrimination, b = a-priori difficulty (z units, adults 20-34)
const DEF = [
  { id: 'M01', b: -2.4, k: 'glyph', rule: (r, c) => ({ shape: S1[r], size: SIZE[c], fill: 0 }), alt: [{ shape: 'square' }, { size: 25 }, { fill: 2 }] },
  { id: 'M02', b: -2.0, k: 'count', rule: (r, c) => ({ n: c + 1, shape: S2[r], fill: 0 }), alt: [{ n: 2 }, { shape: 'diamond' }, { fill: 2 }] },
  { id: 'M03', b: -1.5, k: 'clock', rule: (r, c) => ({ h1: 90 * r + 45 * c, end: r === 1 ? 'ball' : 'arrow' }), alt: [{ h1: 315 }, { end: 'ball' }, { ring: 1 }] },
  { id: 'M04', b: -1.1, k: 'glyph', rule: (r, c) => ({ shape: S1[cw(r, c)], size: 30, fill: r }), alt: [{ shape: 'circle' }, { fill: 1 }, { size: 18 }] },
  { id: 'M05', b: -0.7, k: 'glyph', rule: (r, c) => ({ shape: S2[cw(r, c)], size: 30, fill: ccw(r, c) }), alt: [{ shape: 'cross' }, { fill: 1 }, { size: 18 }] },
  { id: 'M06', b: -0.3, k: 'orbit', rule: (r, c) => ({ p1: (3 * r + c) % 8, p2: (3 * r + 4 - 2 * c + 8) % 8, kind: r === 1 ? 'square' : 'diamond' }), alt: [{ p1: 7 }, { p2: 5 }, { kind: 'square' }] },
  { id: 'M07', b: -0.2, k: 'seg', rule: (r, c) => ({ m: pair(OR, (a, b) => a | b)(r, c) }), toggle: [8, 7, 10] },
  { id: 'M08', b: 0.1, k: 'nested', rule: (r, c) => ({ outer: S1[cw(r, c)], inner: S2[ccw(r, c)], ifill: r }), alt: [{ outer: 'circle' }, { inner: 'cross' }, { ifill: 1 }] },
  { id: 'M09', b: 0.4, k: 'count', rule: (r, c) => ({ n: [[1, 2, 3], [3, 1, 4], [2, 3, 5]][r][c], shape: S3[cw(r, c)], fill: ccw(r, c) }), alt: [{ n: 4 }, { shape: 'hexagon' }, { fill: 1 }] },
  { id: 'M10', b: 0.8, k: 'seg', rule: (r, c) => ({ m: pair(XOR, xor)(r, c) }), toggle: [5, 1, 3] },
  { id: 'M11', b: 1.0, k: 'clock', rule: (r, c) => ({ h1: (90 * r + 45 * c) % 360, h2: ([180, 45, 270][r] - 90 * c + 720) % 360, mark: ['circle', 'square', 'triangle'][cw(r, c)] }), alt: [{ h1: 225 }, { h2: 135 }, { mark: 'circle' }] },
  { id: 'M12', b: 1.2, k: 'nested', rule: (r, c) => ({ outer: S4[cw(r, c)], inner: S1[ccw(r, c)], ifill: [2, 0, 1][cw(r, c)] }), alt: [{ outer: 'hexagon' }, { inner: 'square' }, { ifill: 2 }] },
  { id: 'M13', b: 1.4, k: 'signed', rule: (r, c) => { const v = [[3, -1, 2], [1, -3, -2], [-1, 4, 3]][r][c]; return { n: Math.abs(v), fill: v > 0 ? 2 : 0, shape: S1[cw(r, c)] }; }, alt: [{ n: 4 }, { fill: 0 }, { shape: 'triangle' }] },
  { id: 'M14', b: 2.1, k: 'board', rule: (r, c) => ({ m: pair(EQ, xnor)(r, c) }), toggle: [0, 4, 7] },
  { id: 'M15', b: 1.7, k: 'seg', rule: (r, c) => ({ m: pair(XOR2, xor)(r, c), frame: S1[ccw(r, c)] }), alt: [{ frame: 'square' }], toggle: [7, 9] },
];
export const WARMUP_DEF = [
  { id: 'MW1', b: 0, k: 'glyph', rule: (r, c) => ({ shape: ['hexagon', 'circle', 'diamond'][c], size: 30, fill: r }), alt: [{ shape: 'circle' }, { fill: 1 }, { size: 18 }] },
  { id: 'MW2', b: 0, k: 'count', rule: (r, c) => ({ n: r + c + 1, shape: 'square', fill: c === 1 ? 2 : 0 }), alt: [{ n: 4 }, { fill: 2 }, { shape: 'circle' }] },
];

function build(d, i) {
  const sol = d.rule(2, 2);
  const patches = [...(d.alt || []).map((p) => (a) => ({ ...a, ...p })), ...(d.toggle || []).map((t) => (a) => ({ ...a, m: a.m ^ (1 << t) }))];
  const opts = [];
  for (let mask = 0; mask < 8; mask++) opts.push(patches.reduce((a, p, k) => (mask & (1 << k) ? p(a) : a), sol));
  const order = shuffle([0, 1, 2, 3, 4, 5, 6, 7], seeded(1009 * (i + 3)));
  const cells = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (r + c < 4) cells.push(drawCell(d.k, d.rule(r, c)));
  return { id: d.id, type: 'matrix', a: 1.3, b: d.b, c: 1 / 8, cells, options: order.map((k) => drawCell(d.k, opts[k])), key: order.indexOf(0) };
}
export const matrices = DEF.map(build).sort((x, y) => x.b - y.b);
export const matrixWarmup = WARMUP_DEF.map((d, i) => build(d, i + 50));
