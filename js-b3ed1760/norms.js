// Every number that is not measured by this site lives in this file, with its origin.
// tag 'src' = taken or directly derived from the source, 'est' = our own assumption.
export const DOMAINS = ['fluid', 'spatial', 'verbal', 'crystal'];
export const TYPES = {
  fluid: ['matrix', 'series'], spatial: ['rotation', 'folding'],
  verbal: ['analogy', 'logic'], crystal: ['vocabulary', 'knowledge'],
};

// Loading of each domain on the general factor. WAIS-IV subtests like
// ours load about .64 to .71 on g (Canivez & Watkins, 2010; all ten core subtests: .54 to
// .74). A domain of two tasks should load higher; .80 is our assumption. The effect of .70 and .90 is checked in tests/simulate.mjs.
export const LAMBDA = { fluid: 0.8, spatial: 0.8, verbal: 0.8, crystal: 0.8 };

// Mean ability by age in SD units, relative to adults aged about 20 to 30.
// fluid, 25+: Salthouse (2019) cross-sectional slopes (-0.025 SD/yr at 25-45, -0.038 in the
//   60s, -0.062 in the 70s), interpolated in between. 12-18: MaRs-IB accuracy by age
//   (Chierchia et al., 2019), damped because its adult group was small and young.
// crystal, 25+: Salthouse (2019) vocabulary slopes. Below 25: assumption.
// spatial = same curve as fluid (assumption). verbal = mean of fluid and crystal (assumption).
const AGE = [12, 14, 16, 18, 20, 25, 35, 45, 55, 65, 75, 85];
const FLUID = [-0.9, -0.6, -0.3, -0.1, 0, 0, -0.25, -0.5, -0.82, -1.2, -1.75, -2.3];
const CRYSTAL = [-1.2, -0.9, -0.6, -0.35, -0.2, 0, 0.02, 0.04, 0.04, 0.0, -0.12, -0.25];
const lerp = (tab, age) => {
  const a = Math.max(AGE[0], Math.min(AGE.at(-1), age));
  const i = Math.max(1, AGE.findIndex((x) => x >= a));
  const t = (a - AGE[i - 1]) / (AGE[i] - AGE[i - 1]);
  return tab[i - 1] + t * (tab[i] - tab[i - 1]);
};
export function ageMean(domain, age) {
  if (domain === 'crystal') return lerp(CRYSTAL, age);
  if (domain === 'verbal') return (lerp(CRYSTAL, age) + lerp(FLUID, age)) / 2;
  return lerp(FLUID, age);
}
export const AGE_MIN = 12, AGE_MAX = 90;

// Average difference men minus women in SD units, per task.
export const SEX = {
  matrix: { d: 0, src: 'giofre2022' },      // fluid: negligible
  rotation: { d: 0.56, src: 'voyer1995' },
  folding: { d: 0, src: 'yuan2019' },        // spatial visualisation: no reliable difference
  analogy: { d: 0.16, src: 'hyde1988' },
  vocabulary: { d: -0.02, src: 'hyde1988' },
};
// group average of a domain in IQ points around 100 (mean over the tasks above)
export function sexMean(domain, sex) {
  if (sex !== 'm' && sex !== 'f') return null;
  const s = sex === 'm' ? 0.5 : -0.5;
  const d = { fluid: 0, spatial: (0.56 + 0) / 2, verbal: 0.16 / 2, crystal: -0.02 }[domain];
  return 100 + 15 * d * s;
}

// The estimate itself is pulled towards 100, so a population would spread less than the
// usual SD of 15. These are the raw SDs found by tests/distribution.mjs; scoring divides
// by them so that the values follow the normal IQ curve. Rerun it after changing items.
export const RAW_SD = {
  full: { all: 14.5, nonverbal: 14.1, domain: 14.0 },
  short: { all: 14.2, nonverbal: 13.5, domain: 13.05 },
};

// Uncertainty that more questions cannot remove (difficulties are not calibrated on a
// sample, age curves are approximations). Judgement: 5 IQ points (1 SD).
export const NORM_SD = 5;
// Range that is shown as a number. Beyond it the estimate of artificial people falls 3 or more
// points short of their true value (tests/ceiling.mjs), so only the limit is shown.
// nonverbal = total made of the two picture areas only, domain = a single area.
export const LOWEST = 70, HIGHEST = { full: { all: 145, nonverbal: 140, domain: 135 }, short: { all: 140, nonverbal: 135, domain: 135 } };
// Weight of a task that was solved after an explanation. Our own rule: half. A wrong answer
// keeps its full weight, otherwise asking would be a way to soften mistakes.
export const HELP = 0.5;
export const MIN_HALF = { short: 11, full: 9 }; // smallest 90% half width ever shown

// Typical values from tests/compare.mjs, shown on the start page.
export const ACCURACY = { short: 12, full: 10, gain: 30 }; // +/- IQ points (90%), smaller measurement error of the full test in %

// Longest sequence remembered, by age: Monaco et al. (2013), corrected table (2015), 362
// healthy adults in Italy, digits spoken aloud. Below 20 we use the youngest group.
export const SPAN = {
  age: [30, 40, 50, 60, 70, 80, 120],
  forward: { m: [6.47, 6.38, 6.12, 5.8, 5.7, 5.39, 4.92], sd: [0.94, 1.09, 1.15, 0.95, 0.92, 0.86, 0.81] },
  backward: { m: [5.07, 5.16, 4.68, 4.66, 4.15, 3.92, 3.6], sd: [1.25, 1.04, 1.04, 1.24, 0.91, 0.98, 0.67] },
  corsi: { m: [6.0, 5.94, 5.5, 5.56, 5.17, 5.02, 4.42], sd: [1.09, 1.06, 1.02, 1.02, 0.98, 0.75, 0.89] },
};
export const spanZ = (task, span, age) => { const i = SPAN.age.findIndex((a) => age <= a); return (span - SPAN[task].m[i]) / SPAN[task].sd[i]; };

export const USES = { mean: 6.84, sd: 2.66, n: 80 };     // brick, 3 min; Hass, Rivera & Silvia 2018
