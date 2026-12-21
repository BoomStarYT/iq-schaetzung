// Does the site give a population the usual IQ curve (mean 100, SD 15)? Artificial people
// with normally distributed ability take the test; we compare the scores with theory.
import { sections } from '../public/js/battery.js';
import { estimate, p3, domainOf, normCdf } from '../public/js/scoring.js';
import { DOMAINS, LAMBDA, ageMean } from '../public/js/norms.js';
import { seeded } from '../public/js/items/draw.js';
const rnd = seeded(7), N = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
export function population(mode, use, age, n) {
  const items = sections(mode, 'de').flatMap((s) => s.items), total = [], dom = Object.fromEntries(DOMAINS.map((d) => [d, []]));
  for (let k = 0; k < n; k++) {
    const g = N(), t = Object.fromEntries(DOMAINS.map((d) => [d, LAMBDA[d] * g + Math.sqrt(1 - LAMBDA[d] ** 2) * N() + ageMean(d, age)]));
    const r = estimate(items.map((it) => ({ ...it, ok: rnd() < p3(t[domainOf(it.type)], it) })), { age, mode, use });
    total.push(r.total.iq); for (const d of DOMAINS) dom[d].push(r.domains[d].iq);
  }
  return { total, dom };
}
export const stats = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return [m, Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length)]; };
if (process.argv[1].endsWith('distribution.mjs')) {
  const n = Number(process.argv[2] || 3000), cuts = [70, 85, 100, 115, 130], th = cuts.map((c) => 100 * normCdf((c - 100) / 15));
  console.log('share below    ', cuts.join('     '), '\nnormal curve   ', th.map((x) => x.toFixed(1)).join('   '));
  for (const [mode, use, age] of [['full', DOMAINS, 25], ['short', DOMAINS, 25], ['full', ['fluid', 'spatial'], 25], ['short', ['fluid', 'spatial'], 25], ['full', DOMAINS, 14], ['full', DOMAINS, 50], ['full', DOMAINS, 75], ['short', DOMAINS, 14], ['short', DOMAINS, 75]]) {
    const { total, dom } = population(mode, use, age, n), [m, s] = stats(total);
    console.log(`${mode.padEnd(5)} ${use.length === 4 ? 'all ' : 'nonv'} age ${age}  mean=${m.toFixed(1)} SD=${s.toFixed(1)} |`, cuts.map((c) => (100 * total.filter((x) => x < c).length / n).toFixed(1)).join('   '), '| domain SD', DOMAINS.map((d) => stats(dom[d])[1].toFixed(1)).join(' '));
  }
}
