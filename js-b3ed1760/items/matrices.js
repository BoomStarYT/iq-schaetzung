// Matrix reasoning. Every item is generated from explicit row rules (taxonomy of
// Carpenter, Just & Shell, 1990). The 8 options are all combinations of three
// two-valued features, so each feature value appears exactly 4 times and the
// answer cannot be found by looking at the options alone.
import { shape, line, svg, seeded, shuffle, TAG } from './draw.js';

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

// ---- line and board patterns for the extra versions, found by a seeded search ----
const pop = (m) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
const pickBits = (rnd, from, n) => shuffle(from, rnd).slice(0, n);
const ALL12 = [...Array(12).keys()], ALL9 = [...Array(9).keys()];
function table(op, seed, bitsN, make) {
  const rnd = seeded(seed);
  for (let t = 0; t < 5000; t++) {
    const rows = [0, 1, 2].map(() => make(rnd)), full = rows.map(([a, b]) => [a, b, op(a, b)]), flat = full.flat();
    // all cells different, none empty, and the rule must not also work down the columns
    if (new Set(flat).size === 9 && flat.every((m) => pop(m) > 1 && pop(m) < bitsN) && ![0, 1, 2].some((c) => op(full[0][c], full[1][c]) === full[2][c])) return rows;
  }
  throw new Error('no table');
}
const orRows = (rnd) => { const p = pickBits(rnd, ALL12, 4); return [bits(p[0], p[1]), bits(p[2], p[3])]; };
const xorRows = (rnd) => { const p = pickBits(rnd, ALL12, 6); return [bits(p[0], p[1], p[2], p[3]), bits(p[0], p[1], p[4], p[5])]; };
const eqRows = (rnd) => [bits(...pickBits(rnd, ALL9, 4 + Math.floor(rnd() * 2))), bits(...pickBits(rnd, ALL9, 4 + Math.floor(rnd() * 2)))];
const list = (m) => ALL12.filter((i) => m & (1 << i));
const or = (a, b) => a | b;
const OR_V = [null, 11, 12, 13].map((s) => s && table(or, s, 7, orRows));
const XOR_V = [null, 21, 22, 23].map((s) => s && table(xor, s, 7, xorRows));
const XOR2_V = [null, 31, 32, 33].map((s) => s && table(xor, s, 7, xorRows));
const EQ_V = [null, 41, 42, 43].map((s) => s && table(xnor, s, 8, eqRows));
// wrong answers for these: forget to delete a double line, drop a line, add a line
const tOr = ([a, b]) => [list(a)[0], list(b)[1], list(~(a | b) & 4095)[2]];
const tXor = ([a, b]) => [list(a & b)[0], list(b & ~a)[0], list(a & b)[1]];
const tEq = ([a, b]) => [ALL9.find((i) => !((a | b) & (1 << i))) ?? ALL9.find((i) => a & b & (1 << i)), ALL9.find((i) => a & b & (1 << i)), ALL9.find((i) => (a ^ b) & (1 << i))];

// orbit: two marks walk around the border at different speeds and never meet
function orbit(seed, d1, d2, kinds) {
  const rnd = seeded(seed), mod = (x) => ((x % 8) + 8) % 8;
  for (let t = 0; t < 5000; t++) {
    const [s1, s2] = [0, 0].map(() => Math.floor(rnd() * 8)), [k1, k2] = [0, 0].map(() => 1 + Math.floor(rnd() * 6));
    const rule = (r, c) => ({ p1: mod(s1 + k1 * r + d1 * c), p2: mod(s2 + k2 * r + d2 * c), kind: kinds[r] });
    const e = rule(2, 2), q1 = mod(e.p1 - d1), q2 = mod(e.p2 - Math.sign(d2));
    const free = [0, 1, 2].every((r) => [0, 1, 2].every((c) => rule(r, c).p1 !== rule(r, c).p2));
    if (free && k1 !== mod(d1) && k2 !== mod(d2) && new Set([e.p1, e.p2, q1, q2]).size === 4) return { rule, alt: [{ p1: q1 }, { p2: q2 }, { kind: kinds[1] }] };
  }
  throw new Error('no orbit');
}
const turn = (s, R) => (deg) => (((s * deg + R) % 360) + 360) % 360;
const clock2 = (g, marks) => ({ rule: (r, c) => ({ h1: g((90 * r + 45 * c) % 360), h2: g(([180, 45, 270][r] - 90 * c + 720) % 360), mark: marks[cw(r, c)] }), alt: [{ h1: g(225) }, { h2: g(135) }, { mark: marks[0] }] });
const T = (de, en) => ({ de, en });

// One line per task: difficulty, drawing, explanation, then four versions with the same
// kind of rule and other shapes, directions or numbers. b = a-priori difficulty (z units, adults 20-34)
const SLOTS = [
  { id: 'M01', b: -2.4, k: 'glyph', hint: T('Zwei Merkmale ändern sich: Form und Grösse. Schau Zeilen und Spalten getrennt an.', 'Two features change: shape and size. Look at rows and columns separately.'), v: [
    { rule: (r, c) => ({ shape: S1[r], size: SIZE[c], fill: 0 }), alt: [{ shape: 'square' }, { size: 25 }, { fill: 2 }] },
    { rule: (r, c) => ({ shape: ['star', 'diamond', 'hexagon'][r], size: SIZE[2 - c], fill: 2 }), alt: [{ shape: 'diamond' }, { size: 25 }, { fill: 0 }] },
    { rule: (r, c) => ({ shape: ['cross', 'circle', 'pentagon'][c], size: SIZE[r], fill: 1 }), alt: [{ shape: 'circle' }, { size: 25 }, { fill: 2 }] },
    { rule: (r, c) => ({ shape: ['triangle', 'hexagon', 'square'][c], size: SIZE[2 - r], fill: 0 }), alt: [{ shape: 'hexagon' }, { size: 25 }, { fill: 2 }] }] },
  { id: 'M02', b: -2.0, k: 'count', hint: T('Zwei Merkmale ändern sich: die Anzahl und die Form.', 'Two features change: the number and the shape.'), v: [
    { rule: (r, c) => ({ n: c + 1, shape: S2[r], fill: 0 }), alt: [{ n: 2 }, { shape: 'diamond' }, { fill: 2 }] },
    { rule: (r, c) => ({ n: 3 - c, shape: ['star', 'circle', 'square'][r], fill: 2 }), alt: [{ n: 2 }, { shape: 'circle' }, { fill: 0 }] },
    { rule: (r, c) => ({ n: r + 1, shape: ['hexagon', 'triangle', 'cross'][c], fill: 0 }), alt: [{ n: 2 }, { shape: 'triangle' }, { fill: 2 }] },
    { rule: (r, c) => ({ n: 2 * c + 2, shape: ['diamond', 'star', 'circle'][r], fill: 1 }), alt: [{ n: 5 }, { shape: 'star' }, { fill: 2 }] }] },
  { id: 'M03', b: -1.5, k: 'clock', hint: T('Der Zeiger dreht sich in jeder Zeile gleich weiter. Schau auch auf seine Spitze.', 'The hand keeps turning in the same way in every row. Look at its tip as well.'), v: [
    { rule: (r, c) => ({ h1: 90 * r + 45 * c, end: r === 1 ? 'ball' : 'arrow' }), alt: [{ h1: 315 }, { end: 'ball' }, { ring: 1 }] },
    { rule: (r, c) => ({ h1: (360 - 90 * r - 45 * c) % 360, end: r === 1 ? 'arrow' : 'ball', ring: 1 }), alt: [{ h1: 45 }, { end: 'arrow' }, { ring: 0 }] },
    { rule: (r, c) => ({ h1: (45 + 45 * r + 90 * c) % 360, end: r === 2 ? 'ball' : 'arrow' }), alt: [{ h1: 270 }, { end: 'arrow' }, { ring: 1 }] },
    { rule: (r, c) => ({ h1: (585 + 45 * r - 90 * c) % 360, end: r === 2 ? 'arrow' : 'ball', ring: 1 }), alt: [{ h1: 180 }, { end: 'ball' }, { ring: 0 }] }] },
  { id: 'M04', b: -1.1, k: 'glyph', hint: T('Achte auf die Form und auf die Füllung. Jede Form kommt in jeder Zeile vor.', 'Look at the shape and the fill. Every shape appears in every row.'), v: [
    { rule: (r, c) => ({ shape: S1[cw(r, c)], size: 30, fill: r }), alt: [{ shape: 'circle' }, { fill: 1 }, { size: 18 }] },
    { rule: (r, c) => ({ shape: ['star', 'hexagon', 'cross'][ccw(r, c)], size: 30, fill: [2, 0, 1][r] }), alt: [{ shape: 'hexagon' }, { fill: 0 }, { size: 18 }] },
    { rule: (r, c) => ({ shape: ['diamond', 'circle', 'triangle'][cw(r, c)], size: 30, fill: [1, 2, 0][r] }), alt: [{ shape: 'diamond' }, { fill: 2 }, { size: 18 }] },
    { rule: (r, c) => ({ shape: ['pentagon', 'cross', 'circle'][ccw(r, c)], size: 30, fill: 2 - r }), alt: [{ shape: 'cross' }, { fill: 1 }, { size: 18 }] }] },
  { id: 'M05', b: -0.7, k: 'glyph', hint: T('Form und Füllung folgen je einer eigenen Regel. Prüf zuerst nur die Form, dann nur die Füllung.', 'Shape and fill each follow a rule of their own. Check only the shape first, then only the fill.'), v: [
    { rule: (r, c) => ({ shape: S2[cw(r, c)], size: 30, fill: ccw(r, c) }), alt: [{ shape: 'cross' }, { fill: 1 }, { size: 18 }] },
    { rule: (r, c) => ({ shape: ['circle', 'star', 'square'][cw(r, c)], size: 30, fill: 2 - ccw(r, c) }), alt: [{ shape: 'circle' }, { fill: 0 }, { size: 18 }] },
    { rule: (r, c) => ({ shape: ['triangle', 'hexagon', 'diamond'][ccw(r, c)], size: 30, fill: cw(r, c) }), alt: [{ shape: 'hexagon' }, { fill: 2 }, { size: 18 }] },
    { rule: (r, c) => ({ shape: ['cross', 'square', 'star'][ccw(r, c)], size: 30, fill: [1, 0, 2][cw(r, c)] }), alt: [{ shape: 'star' }, { fill: 2 }, { size: 18 }] }] },
  { id: 'M06', b: -0.3, k: 'orbit', hint: T('Zwei Zeichen wandern am Rand entlang, jedes in seinem eigenen Tempo. Verfolg eines nach dem andern.', 'Two marks move along the border, each at its own speed. Follow one after the other.'), v: [
    { rule: (r, c) => ({ p1: (3 * r + c) % 8, p2: (3 * r + 4 - 2 * c + 8) % 8, kind: r === 1 ? 'square' : 'diamond' }), alt: [{ p1: 7 }, { p2: 5 }, { kind: 'square' }] },
    orbit(51, -1, 2, ['triangle', 'square', 'triangle']), orbit(52, 1, -2, ['square', 'triangle', 'square']), orbit(53, -1, -2, ['diamond', 'triangle', 'diamond'])] },
  { id: 'M07', b: -0.2, k: 'seg', hint: T('Leg in jeder Zeile die ersten beiden Bilder in Gedanken übereinander.', 'In each row, lay the first two pictures on top of each other in your mind.'), v: [
    { rule: (r, c) => ({ m: pair(OR, or)(r, c) }), toggle: [8, 7, 10] },
    ...[1, 2, 3].map((n) => ({ rule: (r, c) => ({ m: pair(OR_V[n], or)(r, c) }), toggle: tOr(OR_V[n][2]) }))] },
  { id: 'M08', b: 0.1, k: 'nested', hint: T('Drei Dinge zählen: die äussere Form, die innere Form und die Füllung innen.', 'Three things matter: the outer shape, the inner shape and the fill inside.'), v: [
    { rule: (r, c) => ({ outer: S1[cw(r, c)], inner: S2[ccw(r, c)], ifill: r }), alt: [{ outer: 'circle' }, { inner: 'cross' }, { ifill: 1 }] },
    { rule: (r, c) => ({ outer: ['hexagon', 'square', 'circle'][cw(r, c)], inner: ['star', 'cross', 'triangle'][ccw(r, c)], ifill: [1, 2, 0][r] }), alt: [{ outer: 'circle' }, { inner: 'triangle' }, { ifill: 2 }] },
    { rule: (r, c) => ({ outer: ['circle', 'pentagon', 'square'][ccw(r, c)], inner: ['diamond', 'star', 'circle'][cw(r, c)], ifill: 2 - r }), alt: [{ outer: 'square' }, { inner: 'diamond' }, { ifill: 1 }] },
    { rule: (r, c) => ({ outer: ['square', 'triangle', 'hexagon'][cw(r, c)], inner: ['cross', 'circle', 'star'][ccw(r, c)], ifill: [2, 0, 1][r] }), alt: [{ outer: 'square' }, { inner: 'star' }, { ifill: 2 }] }] },
  { id: 'M09', b: 0.4, k: 'count', hint: T('Drei Regeln gelten zugleich: für die Anzahl, die Form und die Füllung. Bei der Anzahl hilft Rechnen.', 'Three rules apply at once: for number, shape and fill. For the number, try calculating.'), v: [
    { rule: (r, c) => ({ n: [[1, 2, 3], [3, 1, 4], [2, 3, 5]][r][c], shape: S3[cw(r, c)], fill: ccw(r, c) }), alt: [{ n: 4 }, { shape: 'hexagon' }, { fill: 1 }] },
    { rule: (r, c) => ({ n: [[2, 1, 3], [1, 3, 4], [3, 2, 5]][r][c], shape: ['circle', 'diamond', 'star'][cw(r, c)], fill: [1, 2, 0][ccw(r, c)] }), alt: [{ n: 4 }, { shape: 'circle' }, { fill: 2 }] },
    { rule: (r, c) => ({ n: [[2, 2, 4], [1, 4, 5], [3, 3, 6]][r][c], shape: ['triangle', 'circle', 'cross'][ccw(r, c)], fill: cw(r, c) }), alt: [{ n: 5 }, { shape: 'circle' }, { fill: 0 }] },
    { rule: (r, c) => ({ n: [[1, 1, 2], [2, 1, 3], [1, 3, 4]][r][c], shape: ['star', 'square', 'hexagon'][ccw(r, c)], fill: [2, 0, 1][cw(r, c)] }), alt: [{ n: 3 }, { shape: 'square' }, { fill: 2 }] }] },
  { id: 'M10', b: 0.8, k: 'seg', hint: T('Die ersten beiden Bilder ergeben das dritte. Achte auf Linien, die in beiden vorkommen.', 'The first two pictures make the third. Watch the lines that appear in both.'), v: [
    { rule: (r, c) => ({ m: pair(XOR, xor)(r, c) }), toggle: [5, 1, 3] },
    ...[1, 2, 3].map((n) => ({ rule: (r, c) => ({ m: pair(XOR_V[n], xor)(r, c) }), toggle: tXor(XOR_V[n][2]) }))] },
  { id: 'M11', b: 1.0, k: 'clock', hint: T('Drei Teile bewegen sich unabhängig: der Pfeil, der Zeiger mit dem Punkt und das Zeichen in der Mitte.', 'Three parts change independently: the arrow, the hand with the dot and the mark in the middle.'), v: [
    { ...clock2(turn(1, 0), ['circle', 'square', 'triangle']) }, clock2(turn(-1, 0), ['diamond', 'star', 'circle']), clock2(turn(1, 90), ['cross', 'triangle', 'circle']), clock2(turn(-1, 45), ['square', 'circle', 'star'])] },
  { id: 'M12', b: 1.2, k: 'nested', hint: T('Drei Merkmale: äussere Form, innere Form, Füllung innen. Die Füllung gehört zu einer der beiden Formen.', 'Three features: outer shape, inner shape, fill inside. The fill belongs to one of the two shapes.'), v: [
    { rule: (r, c) => ({ outer: S4[cw(r, c)], inner: S1[ccw(r, c)], ifill: [2, 0, 1][cw(r, c)] }), alt: [{ outer: 'hexagon' }, { inner: 'square' }, { ifill: 2 }] },
    { rule: (r, c) => ({ outer: ['circle', 'diamond', 'hexagon'][ccw(r, c)], inner: ['triangle', 'star', 'square'][cw(r, c)], ifill: [1, 2, 0][ccw(r, c)] }), alt: [{ outer: 'hexagon' }, { inner: 'triangle' }, { ifill: 0 }] },
    { rule: (r, c) => ({ outer: ['pentagon', 'triangle', 'circle'][cw(r, c)], inner: ['cross', 'diamond', 'star'][ccw(r, c)], ifill: [2, 1, 0][cw(r, c)] }), alt: [{ outer: 'circle' }, { inner: 'star' }, { ifill: 2 }] },
    { rule: (r, c) => ({ outer: ['square', 'hexagon', 'triangle'][ccw(r, c)], inner: ['circle', 'cross', 'diamond'][cw(r, c)], ifill: [0, 1, 2][ccw(r, c)] }), alt: [{ outer: 'hexagon' }, { inner: 'circle' }, { ifill: 2 }] }] },
  { id: 'M13', b: 1.4, k: 'signed', hint: T('Volle und leere Zeichen wirken gegeneinander. Rechne in jeder Zeile von links nach rechts.', 'Filled and empty marks work against each other. Calculate from left to right in each row.'), v: [
    [[[3, -1, 2], [1, -3, -2], [-1, 4, 3]], S1, [{ n: 4 }, { fill: 0 }, { shape: 'triangle' }]],
    [[[2, -3, -1], [-1, 4, 3], [1, -4, -3]], ['diamond', 'star', 'circle'], [{ n: 4 }, { fill: 2 }, { shape: 'circle' }]],
    [[[4, -1, 3], [-2, 4, 2], [2, -3, -1]], ['cross', 'circle', 'triangle'], [{ n: 2 }, { fill: 2 }, { shape: 'cross' }]],
    [[[-2, 3, 1], [3, -4, -1], [-4, 2, -2]], ['square', 'hexagon', 'star'], [{ n: 3 }, { fill: 2 }, { shape: 'star' }]],
  ].map(([t, sh, alt]) => ({ rule: (r, c) => ({ n: Math.abs(t[r][c]), fill: t[r][c] > 0 ? 2 : 0, shape: sh[cw(r, c)] }), alt })) },
  { id: 'M14', b: 2.1, k: 'board', hint: T('Vergleich die ersten beiden Bretter Feld für Feld: Wo sind sie gleich, wo verschieden?', 'Compare the first two boards square by square: where are they the same, where different?'), v: [
    { rule: (r, c) => ({ m: pair(EQ, xnor)(r, c) }), toggle: [0, 4, 7] },
    ...[1, 2, 3].map((n) => ({ rule: (r, c) => ({ m: pair(EQ_V[n], xnor)(r, c) }), toggle: tEq(EQ_V[n][2]) }))] },
  { id: 'M15', b: 1.7, k: 'seg', hint: T('Schau den Rahmen und die Linien getrennt an. Bei den Linien zählt, was in beiden Bildern vorkommt.', 'Look at the frame and the lines separately. For the lines, what appears in both pictures matters.'), v: [
    { rule: (r, c) => ({ m: pair(XOR2, xor)(r, c), frame: S1[ccw(r, c)] }), alt: [{ frame: 'square' }], toggle: [7, 9] },
    ...[[1, S1, cw, 'circle'], [2, ['square', 'circle', 'triangle'], ccw, 'triangle'], [3, ['triangle', 'square', 'circle'], cw, 'circle']].map(([n, fr, way, wrong]) => ({ rule: (r, c) => ({ m: pair(XOR2_V[n], xor)(r, c), frame: fr[way(r, c)] }), alt: [{ frame: wrong }], toggle: tXor(XOR2_V[n][2]).slice(0, 2) }))] },
];
const DEF = SLOTS.flatMap((s) => s.v.map((d, v) => ({ ...d, slot: s.id, v, id: s.id + TAG[v], b: s.b, k: s.k, hint: s.hint })));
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
  return { id: d.id, slot: d.slot, v: d.v, hint: d.hint, type: 'matrix', a: 1.3, b: d.b, c: 1 / 8, cells, options: order.map((k) => drawCell(d.k, opts[k])), key: order.indexOf(0) };
}
// the seed of the first versions stays as it was reviewed
export const matrices = DEF.map((d, i) => build(d, d.v ? 100 + i : SLOTS.findIndex((x) => x.id === d.slot))).sort((x, y) => x.b - y.b);
export const matrixWarmup = WARMUP_DEF.map((d, i) => build(d, i + 50));
