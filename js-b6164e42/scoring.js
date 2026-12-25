// Scoring: 3-parameter logistic item model with a second-order general factor.
//   P(correct | t) = c + (1 - c) / (1 + exp(-1.7 a (t - b)))
//   t_domain = lambda * g + sqrt(1 - lambda^2) * e,   g, e ~ N(0, 1)
// t is measured relative to the person's own age group, so the age curve is added
// before an item is evaluated. The posterior is computed exactly on a grid.
import { DOMAINS, TYPES, LAMBDA, ageMean, NORM_SD, LOWEST, HIGHEST, MIN_HALF, RAW_SD, HELP } from './norms.js';

const GRID = Array.from({ length: 81 }, (_, i) => -4 + i * 0.1);
const pdf = (x) => Math.exp(-0.5 * x * x);
export const p3 = (t, it) => it.c + (1 - it.c) / (1 + Math.exp(-1.7 * it.a * (t - it.b)));
export const domainOf = (type) => DOMAINS.find((d) => TYPES[d].includes(type));

function likelihood(answers, shift) {
  // solved after an explanation counts half; not solved counts in full, so asking never pays off by itself
  const ll = GRID.map((t) => answers.reduce((s, r) => { const p = p3(t + shift, r); return s + (r.ok && r.help ? HELP : 1) * Math.log(r.ok ? p : 1 - p); }, 0));
  const m = Math.max(...ll);
  return ll.map((v) => Math.exp(v - m));
}
const moments = (w) => {
  const z = w.reduce((a, b) => a + b, 0);
  const m = w.reduce((a, v, i) => a + v * GRID[i], 0) / z;
  return { m, sd: Math.sqrt(w.reduce((a, v, i) => a + v * (GRID[i] - m) ** 2, 0) / z) };
};
export function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}
// where an IQ value lies among people of the same age: below = % with a lower value,
// side = % at the nearer end ("top 16%" or "bottom 16%"), one = "1 in so many people"
export function rank(iq) {
  const below = 100 * normCdf((iq - 100) / 15), side = iq < 100 ? below : 100 - below;
  return { below, side, one: Math.round(100 / side), up: iq >= 100 };
}

// SD of the mean of several areas in the population
export const compositeSd = (ds, lambda = LAMBDA) => {
  const k = ds.length; let v = 0;
  for (const a of ds) for (const b of ds) v += a === b ? 1 : lambda[a] * lambda[b];
  return Math.sqrt(v) / k;
};

// answers: [{type, a, b, c, ok}], opts: {age, mode, use: domains that count, lambda}
export function estimate(answers, { age, mode = 'full', use = DOMAINS, lambda = LAMBDA } = {}) {
  const L = {}, active = DOMAINS.filter((d) => answers.some((r) => domainOf(r.type) === d));
  for (const d of active) L[d] = likelihood(answers.filter((r) => domainOf(r.type) === d), ageMean(d, age));
  // message from domain d to g: M_d(g) = sum_t L_d(t) p(t | g)
  const cond = (d) => { const s = Math.sqrt(1 - lambda[d] ** 2); return GRID.map((g) => { const row = GRID.map((t) => pdf((t - lambda[d] * g) / s)), z = row.reduce((a, b) => a + b, 0); return row.map((v) => v / z); }); };
  const C = {}, M = {};
  for (const d of active) { C[d] = cond(d); M[d] = C[d].map((row) => row.reduce((a, v, i) => a + v * L[d][i], 0)); }
  const counted = active.filter((d) => use.includes(d));
  const post = GRID.map((g, i) => counted.reduce((v, d) => v * M[d][i], pdf(g)));
  // Total = mean of the counted areas, as in the usual full-scale IQ. Given g the areas are
  // independent, so mean and variance follow exactly from the conditional moments.
  const pz = post.reduce((a, b) => a + b, 0), k = counted.length;
  const byG = GRID.map((_, i) => counted.map((d) => moments(C[d][i].map((v, j) => v * L[d][j]))));
  const cm = byG.map((r) => r.reduce((a, x) => a + x.m, 0) / k), cv = byG.map((r) => r.reduce((a, x) => a + x.sd ** 2, 0) / (k * k));
  const m = cm.reduce((a, v, i) => a + v * post[i], 0) / pz, v2 = cm.reduce((a, v, i) => a + (cv[i] + (v - m) ** 2) * post[i], 0) / pz;
  const pop = compositeSd(counted, lambda), total = { m: m / pop, sd: Math.sqrt(v2) / pop };
  const domains = {};
  for (const d of active) {
    const others = counted.filter((x) => x !== d);
    const up = GRID.map((x, i) => others.reduce((v, o) => v * M[o][i], pdf(x)));
    const w = GRID.map((_, j) => L[d][j] * GRID.reduce((s, __, i) => s + up[i] * C[d][i][j], 0));
    domains[d] = band(moments(w), mode, 'domain');
  }
  return { total: band(total, mode, counted.length > 2 ? 'all' : 'nonverbal'), domains, counted };
}
function band({ m, sd }, mode, kind) {
  const iq = 100 + 15 * m * (15 / RAW_SD[mode][kind]);   // spread like the usual IQ curve
  const max = HIGHEST[mode]?.[kind] ?? HIGHEST.full[kind], min = LOWEST;
  const half = Math.max(MIN_HALF[mode] ?? 10, 1.645 * Math.hypot(15 * sd, NORM_SD));
  return {
    raw: Math.round(iq), iq: Math.round(iq), lo: Math.round(iq - half), hi: Math.round(iq + half), sem: 15 * sd,
    min, max, capped: Math.round(iq) > max ? 'high' : Math.round(iq) < min ? 'low' : null,
    pct: Math.round(100 * normCdf((iq - 100) / 15)),
  };
}
// text such as "112", "≥ 145" or "≤ 70"
export const showIq = (r) => (r.capped === 'high' ? `≥ ${r.max}` : r.capped === 'low' ? `≤ ${r.min}` : `${r.iq}`);
export const showBand = (r) => {
  const c = (v) => Math.max(r.min, Math.min(r.max, v));
  return `${c(r.lo)}–${c(r.hi)}${r.hi > r.max ? '+' : ''}`;
};

// ---- response checks -------------------------------------------------------
const FLOOR = { matrix: 4, series: 3, rotation: 3.5, folding: 4, analogy: 1.8, logic: 4, vocabulary: 1.2, knowledge: 1.2 };
export function checks(answers) {
  const fast = answers.filter((r) => !r.ok && !r.timeout && !r.skipped && r.sec < FLOOR[r.type]).length;
  const none = answers.filter((r) => r.timeout || r.skipped).length;
  const n = answers.length || 1;
  return { fast, none, n, rapid: fast / n > 0.1, invalid: fast / n > 0.25, many: none / n > 0.25 };
}

// ---- profile modules -------------------------------------------------------
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
export const pomp = (items, res) => 100 * mean(items.map((it) => { const v = res[it.id]; return (it.sign > 0 ? v - 1 : 5 - v) / 4; }));
