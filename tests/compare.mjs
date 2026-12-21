// Short against full test: numbers shown on the start page (ACCURACY in norms.js).
import { sections } from '../public/js/battery.js';
import { estimate, p3, domainOf, compositeSd } from '../public/js/scoring.js';
import { DOMAINS } from '../public/js/norms.js';
import { seeded } from '../public/js/items/draw.js';
const rnd = seeded(5), N = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const rms = (a) => Math.sqrt(a.reduce((x, y) => x + y * y, 0) / a.length), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
for (const mode of ['short', 'full']) {
  const items = sections(mode, 'de').flatMap((s) => s.items), err = [], half = [], re = [], dom = [];
  for (let k = 0; k < 2000; k++) {
    const g = N(), t = Object.fromEntries(DOMAINS.map((d) => [d, 0.8 * g + 0.6 * N()]));
    const run = () => estimate(items.map((it) => ({ ...it, ok: rnd() < p3(t[domainOf(it.type)], it) })), { age: 25, mode }), a = run(), b = run();
    err.push(a.total.iq - (100 + (15 * mean(DOMAINS.map((d) => t[d]))) / compositeSd(DOMAINS))); half.push((a.total.hi - a.total.lo) / 2); re.push(a.total.iq - b.total.iq);
    for (const d of DOMAINS) dom.push(a.domains[d].iq - (100 + 15 * t[d]));
  }
  console.log(mode, items.length, 'error', rms(err).toFixed(2), 'retest avg', mean(re.map(Math.abs)).toFixed(1), '>10:', (100 * mean(re.map((x) => (Math.abs(x) > 10 ? 1 : 0)))).toFixed(0) + '%', 'area error', rms(dom).toFixed(1), 'shown +/-', mean(half).toFixed(1));
}
