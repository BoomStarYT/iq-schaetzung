// Monte Carlo check of the scoring: people with a known ability take the test while the
// TRUE item difficulties differ from our assumed ones. Shows bias, error and coverage.
import { sections } from '../public/js/battery.js';
import { estimate, p3, domainOf, compositeSd } from '../public/js/scoring.js';
import { DOMAINS, ageMean } from '../public/js/norms.js';
import { seeded } from '../public/js/items/draw.js';
const rnd = seeded(42);
const N = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
function run(mode, trueLambda, age, n = 1500) {
  const items = sections(mode, 'de').flatMap((s) => s.items), types = [...new Set(items.map((i) => i.type))];
  let e = [], cov = 0, x = [], y = [];
  for (let k = 0; k < n; k++) {
    const common = 0.2 * N(), shift = Object.fromEntries(types.map((t) => [t, 0.35 * N()]));   // wrong difficulty level
    const g = N(), t = Object.fromEntries(DOMAINS.map((d) => [d, trueLambda * g + Math.sqrt(1 - trueLambda ** 2) * N() + ageMean(d, age)]));
    const each = DOMAINS.map((d) => t[d] - ageMean(d, age)), pop = compositeSd(DOMAINS, Object.fromEntries(DOMAINS.map((d) => [d, trueLambda])));
    const ans = items.map((it) => { const real = { ...it, a: it.a * Math.exp(0.25 * N()), b: it.b + common + shift[it.type] + 0.4 * N() }; return { ...it, ok: rnd() < p3(t[domainOf(it.type)], real) }; });
    const r = estimate(ans, { age, mode }).total, iq = 100 + (15 * each.reduce((a, b) => a + b, 0)) / DOMAINS.length / pop;
    e.push(r.iq - iq); if (iq >= r.lo && iq <= r.hi) cov++; x.push(iq); y.push(r.iq);
  }
  const m = (a) => a.reduce((p, q) => p + q, 0) / a.length, mx = m(x), my = m(y);
  const r = m(x.map((v, i) => (v - mx) * (y[i] - my))) / Math.sqrt(m(x.map((v) => (v - mx) ** 2)) * m(y.map((v) => (v - my) ** 2)));
  console.log(`${mode.padEnd(5)} items=${items.length} age=${age} lambda=${trueLambda}  bias=${m(e).toFixed(1)}  RMSE=${Math.sqrt(m(e.map((v) => v * v))).toFixed(1)}  r=${r.toFixed(2)}  in 90% band=${(100 * cov / n).toFixed(0)}%`);
}
for (const mode of ['short', 'full']) for (const l of [0.7, 0.8, 0.9]) run(mode, l, 25);
run('full', 0.8, 15); run('full', 0.8, 65); run('short', 0.8, 65);
