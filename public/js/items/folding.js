// Paper folding (principle of Ekstrom et al., 1976, own items). The sheet is a
// 4x4 grid; folds are reflections, holes are found by unfolding every layer.
import { svg, seeded, shuffle, TAG } from './draw.js';

// fold = { n: [a, b], c }: points with a*x + b*y > c are folded over the line
const F = {
  right: (x = 2) => ({ n: [1, 0], c: x }), left: (x = 2) => ({ n: [-1, 0], c: -x }),
  top: (y = 2) => ({ n: [0, -1], c: -y }), bottom: (y = 2) => ({ n: [0, 1], c: y }),
  tr: (c = 0) => ({ n: [1, -1], c }),      // upper right corner over the main diagonal
  br: (c = 4) => ({ n: [1, 1], c }),       // lower right corner over the other diagonal
  tl: (c = 4) => ({ n: [-1, -1], c: -c }), bl: (c = 0) => ({ n: [-1, 1], c }),
};
const side = (fo, p) => fo.n[0] * p[0] + fo.n[1] * p[1] - fo.c;
const reflect = (fo, p) => {
  const q = (2 * side(fo, p)) / (fo.n[0] ** 2 + fo.n[1] ** 2);
  return [p[0] - q * fo.n[0], p[1] - q * fo.n[1]];
};
function clip(poly, fo, keepMoved) {
  const s = (p) => (keepMoved ? side(fo, p) : -side(fo, p));
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], a = s(p), b = s(q);
    if (a >= -1e-9) out.push(p);
    if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) { const t = a / (a - b); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  });
  return area(out) > 1e-6 ? out : null;
}
const area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const inside = (poly, p) => {
  let pos = 0, neg = 0;
  poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (c > 1e-9) pos++; else if (c < -1e-9) neg++; });
  return !(pos && neg);
};
export function simulate(folds) {
  let layers = [{ poly: [[0, 0], [4, 0], [4, 4], [0, 4]], hist: [], flip: 0 }];
  const steps = [{ layers, moved: [] }];
  for (const fo of folds) {
    const stay = [], move = [], ghosts = [];
    for (const L of layers) {
      const a = clip(L.poly, fo, false), b = clip(L.poly, fo, true);
      if (a) stay.push({ ...L, poly: a });
      if (b) { ghosts.push(b); move.push({ poly: b.map((p) => reflect(fo, p)), hist: [fo, ...L.hist], flip: 1 - L.flip }); }
    }
    layers = [...stay, ...move.reverse()];
    steps.push({ layers, moved: ghosts });
  }
  return steps;
}
export function holes(folds, punches, layers = simulate(folds).at(-1).layers) {
  const set = new Set();
  for (const p of punches) for (const L of layers) if (inside(L.poly, p)) {
    const q = L.hist.reduce((v, fo) => reflect(fo, v), p);
    set.add(`${Math.round(q[0] * 2) / 2},${Math.round(q[1] * 2) / 2}`);
  }
  return [...set].sort();
}
const pt = (p) => `${10 + p[0] * 20},${10 + p[1] * 20}`;
const poly = (p, extra) => `<polygon points="${p.map(pt).join(' ')}" stroke-linejoin="round" ${extra}/>`;
// true if no punch sits on the edge of a hidden layer (would be an ambiguous half hole)
export const cleanPunch = (folds, punches) => simulate(folds).at(-1).layers.every((L) => punches.every((p) => !L.poly.some((a, i) => {
  const b = L.poly[(i + 1) % L.poly.length], c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  return Math.abs(c) < 1e-6 && p[0] >= Math.min(a[0], b[0]) - 1e-6 && p[0] <= Math.max(a[0], b[0]) + 1e-6 && p[1] >= Math.min(a[1], b[1]) - 1e-6 && p[1] <= Math.max(a[1], b[1]) + 1e-6;
})));
export const FOLDS = F;
export function drawStep(step, punches = []) {
  const outline = poly([[0, 0], [4, 0], [4, 4], [0, 4]], 'fill="none" stroke="#363a3f" stroke-width="1.2" stroke-dasharray="3 3"');
  const seen = new Set();
  const ghost = step.moved.filter((g) => { const k = g.map((p) => p.map((v) => v.toFixed(2)).join()).sort().join('|'); return !seen.has(k) && seen.add(k); }).map((g) => poly(g, 'fill="none" stroke="#7d8187" stroke-width="1.2" stroke-dasharray="3 3"')).join('');
  const body = step.layers.map((L) => poly(L.poly, `fill="${L.flip ? '#7d8187' : '#2b2f35'}" stroke="currentColor" stroke-width="1.8"`)).join('');
  return svg(outline + ghost + body + punches.map((p) => `<circle cx="${10 + p[0] * 20}" cy="${10 + p[1] * 20}" r="4.6" fill="#0a0a0a" stroke="currentColor" stroke-width="2"/>`).join(''));
}
export function drawSheet(list) {
  let s = poly([[0, 0], [4, 0], [4, 4], [0, 4]], 'fill="#2b2f35" stroke="currentColor" stroke-width="1.8"');
  for (const h of list) { const [x, y] = h.split(',').map(Number); s += `<circle cx="${10 + x * 20}" cy="${10 + y * 20}" r="4.6" fill="#0a0a0a" stroke="currentColor" stroke-width="2"/>`; }
  return svg(s);
}
// distractors: typical unfolding mistakes
function distractors(folds, punches, key, rnd) {
  const K = key.join('|'), seen = new Set([K]), out = [];
  const add = (set) => { const a = [...new Set(set)].sort(), k = a.join('|'); if (a.length && a.every((h) => h.split(',').every((v) => v > 0 && v < 4)) && !seen.has(k)) { seen.add(k); out.push(a); } };
  const map = (fn) => key.map((h) => fn(...h.split(',').map(Number)).join());
  const pool = [];
  pool.push(() => { for (let i = folds.length - 1; i >= 0; i--) add(holes(folds.filter((_, k) => k !== i), punches)); });   // one fold forgotten
  pool.push(() => add(map((x, y) => [y, x])), () => add(map((x, y) => [4 - y, 4 - x])));                                  // wrong axis
  pool.push(() => add(map((x, y) => [4 - x, y])), () => add(map((x, y) => [x, 4 - y])));                                  // mirrored
  for (const g of shuffle([0.5, 1.5, 2.5, 3.5].flatMap((x) => [0.5, 1.5, 2.5, 3.5].map((y) => `${x},${y}`)), rnd)) {
    pool.push(() => { if (!key.includes(g)) add([...key.slice(1), g]); });                                                 // one hole misplaced
    pool.push(() => { if (!key.includes(g)) add([...key.slice(0, -1), g]); });
  }
  for (const fn of pool) { if (out.length >= 7) break; fn(); }
  const same = out.filter((o) => o.length === key.length), other = out.filter((o) => o.length !== key.length);
  return [...other.slice(0, 1), ...same].slice(0, 4);
}
const DEF = [
  { id: 'P01', b: -1.8, f: [F.right()], p: [[0.5, 1.5]] },
  { id: 'P02', b: -1.4, f: [F.top()], p: [[1.5, 3.5]] },
  { id: 'P03', b: -0.8, f: [F.tr()], p: [[0.5, 2.5]] },
  { id: 'P04', b: -0.5, f: [F.right(), F.top()], p: [[0.5, 2.5]] },
  { id: 'P05', b: 0.0, f: [F.right(), F.right(1)], p: [[0.5, 2.5]] },
  { id: 'P06', b: 0.4, f: [F.bottom(3), F.left()], p: [[2.5, 2.5]] },
  { id: 'P07', b: 0.8, f: [F.br(), F.top()], p: [[0.5, 2.5]] },
  { id: 'P08', b: 1.1, f: [F.right(), F.bottom(), F.left(1)], p: [[1.5, 0.5]] },
  { id: 'P09', b: 1.5, f: [F.right(), F.tr(), F.top()], p: [[0.5, 2.5]] },
  { id: 'P10', b: 1.9, f: [F.left(1), F.tr(), F.right()], p: [[1.5, 3.5]] },
  { id: 'PW1', b: 0, f: [F.left()], p: [[2.5, 0.5]] },
  { id: 'PW2', b: 0, f: [F.right(), F.bottom()], p: [[1.5, 0.5]] },
];
// Extra versions: the same folds seen from another side of the sheet and, where possible,
// another hole. The number of folds and holes stays the same, and so should the difficulty.
const VIEWS = [null, [[0, -1], [1, 0]], [[-1, 0], [0, -1]], [[0, 1], [1, 0]]];       // quarter turn, half turn, mirrored
const spin = (R, p) => [R[0][0] * (p[0] - 2) + R[0][1] * (p[1] - 2) + 2, R[1][0] * (p[0] - 2) + R[1][1] * (p[1] - 2) + 2];
const spinFold = (R, fo) => { const n = [R[0][0] * fo.n[0] + R[0][1] * fo.n[1], R[1][0] * fo.n[0] + R[1][1] * fo.n[1]]; return { n, c: fo.c - 2 * (fo.n[0] + fo.n[1]) + 2 * (n[0] + n[1]) }; };
const CENTRES = [0.5, 1.5, 2.5, 3.5].flatMap((x) => [0.5, 1.5, 2.5, 3.5].map((y) => [x, y]));
const used = new Set();
const sign = (f, p) => `${f.map((x) => `${x.n}:${x.c}`).join('|')}#${p}`;
function version(d, v) {
  if (!v) { used.add(sign(d.f, d.p)); return d; }
  const f = d.f.map((x) => spinFold(VIEWS[v], x)), n = holes(d.f, d.p).length, first = d.p.map((p) => spin(VIEWS[v], p));
  const other = shuffle(CENTRES, seeded(97 * v + d.id.charCodeAt(2) * 7 + d.id.charCodeAt(1))).map((p) => [p]);
  const p = [...other, first].find((q) => cleanPunch(f, q) && holes(f, q).length === n && !used.has(sign(f, q)));
  used.add(sign(f, p));
  return { ...d, f, p };
}
const hint = (n) => ({ de: `Das Papier liegt an der gelochten Stelle in ${n} Lagen, es entstehen also ${n} Löcher. Klapp die Faltungen in umgekehrter Reihenfolge auf.`, en: `At the punched spot the paper has ${n} layers, so there will be ${n} holes. Unfold in reverse order.` });
const all = DEF.flatMap((d0, i) => (d0.id.startsWith('PW') ? [0] : [0, 1, 2, 3]).map((v) => {
  const d = version(d0, v);
  if (!cleanPunch(d.f, d.p)) console.warn('punch on a hidden edge', d.id, v);
  const steps = simulate(d.f), key = holes(d.f, d.p, steps.at(-1).layers), rnd = seeded(31 * (i + 7) + 1000 * v);
  const opts = [key, ...distractors(d.f, d.p, key, rnd)], order = shuffle([0, 1, 2, 3, 4], rnd);
  return {
    id: d.id + TAG[v], slot: d.id, v, hint: hint(key.length), type: 'folding', a: 1.2, b: d.b, c: 1 / 5, holes: key,
    steps: [...steps.map((s) => drawStep(s)), drawStep({ ...steps.at(-1), moved: [] }, d.p)],
    options: order.map((k) => drawSheet(opts[k])), key: order.indexOf(0), optSets: order.map((k) => opts[k].join(' ')),
  };
}));
export const folding = all.filter((i) => !i.id.startsWith('PW'));
export const foldingWarmup = all.filter((i) => i.id.startsWith('PW'));
