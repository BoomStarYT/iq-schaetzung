// Puts the item banks together, defines the short test and draws a new form for every test.
import { matrices, matrixWarmup } from './items/matrices.js';
import { series, seriesWarmup } from './items/series.js';
import { rotation, rotationWarmup } from './items/rotation.js';
import { folding, foldingWarmup } from './items/folding.js';
import { analogyItems, logicItems, vocabularyItems, knowledgeItems, verbalWarmup } from './items/verbal.js';
import { seeded, shuffle } from './items/draw.js';

// order alternates between picture and language tasks to spread fatigue
export const ORDER = ['matrix', 'analogy', 'rotation', 'vocabulary', 'series', 'logic', 'folding', 'knowledge'];
export const SECONDS = { matrix: 90, series: 75, rotation: 60, folding: 75, analogy: 40, logic: 90, vocabulary: 25, knowledge: 25 };
const HARD = { matrix: 120 }; // items with b > 1
export const secondsFor = (it) => (it.b > 1 && HARD[it.type]) || SECONDS[it.type];

const SHORT = {
  matrix: ['M02', 'M05', 'M07', 'M09', 'M10', 'M12', 'M14'],
  series: ['N03', 'N05', 'N07', 'N08', 'N10'],
  rotation: ['R02', 'R03', 'R05', 'R07', 'R09'],
  folding: ['P03', 'P05', 'P07', 'P09'],
  analogy: ['A03', 'A05', 'A07', 'A08', 'A10', 'A11'],
  logic: ['L02', 'L05', 'L07', 'L09'],
  vocabulary: ['V03', 'V05', 'V07', 'V09', 'V11', 'V13', 'V15'],
  knowledge: ['K04', 'K06', 'K08', 'K09', 'K11', 'K12'],
};
export const VERSIONS = 4;
const PICTURE = ['matrix', 'rotation', 'series', 'folding'], LANGUAGE = ['analogy', 'vocabulary', 'logic', 'knowledge'];
export const bank = (lang) => ({
  matrix: matrices, series, rotation, folding,
  analogy: analogyItems[lang], logic: logicItems[lang], vocabulary: vocabularyItems[lang], knowledge: knowledgeItems[lang],
});
const inMode = (mode, type, it) => mode !== 'short' || SHORT[type].includes(it.slot);
// language tasks differ between German and English, so they are remembered per language
export const seenKey = (it, lang) => (LANGUAGE.includes(it.type) ? `${lang}:${it.id}` : it.id);

// A form is only a seed plus the version chosen for every task, so it fits into the session.
// Versions seen before in this browser are avoided; after four tests they start again, and
// the one seen last is never repeated straight away.
export function makeForm(mode, lang, seen = [], rnd = Math.random) {
  const pick = {}, b = bank(lang);
  for (const type of ORDER) for (const it of b[type]) if (it.v === 0 && inMode(mode, type, it)) {
    const last = (v) => seen.lastIndexOf(seenKey(b[type].find((x) => x.slot === it.slot && x.v === v), lang)), all = [0, 1, 2, 3];
    const fresh = all.filter((v) => last(v) < 0), old = all.slice().sort((x, y) => last(x) - last(y)).slice(0, 2), from = fresh.length ? fresh : old;
    pick[it.slot] = from[Math.floor(rnd() * from.length)];
  }
  const pics = shuffle(PICTURE, rnd), words = shuffle(LANGUAGE, rnd), first = rnd() < 0.5;
  const order = pics.flatMap((p, i) => (first ? [p, words[i]] : [words[i], p]));
  return { seed: Math.floor(rnd() * 1e9), pick, order };
}
// answers in a new order; "cannot be determined" stays last
function remix(it, rnd) {
  if (!it.options) return it;
  const n = it.options.length, idx = [...Array(n).keys()], order = it.last ? [...shuffle(idx.slice(0, -1), rnd), n - 1] : shuffle(idx, rnd);
  return { ...it, options: order.map((i) => it.options[i]), key: order.indexOf(it.key) };
}
// roughly from easy to hard, but mixed within three steps so that no test runs like the last one
function arrange(items, rnd) {
  const s = items.slice().sort((x, y) => x.b - y.b), k = Math.ceil(s.length / 3);
  return [0, 1, 2].flatMap((i) => shuffle(s.slice(i * k, (i + 1) * k), rnd));
}
export function sections(mode, lang, form) {
  const b = bank(lang);
  if (!form) return ORDER.map((type) => ({ type, items: b[type].filter((i) => i.v === 0 && inMode(mode, type, i)) }));   // the first version, for tests and simulations
  return form.order.map((type, n) => {
    const rnd = seeded(form.seed + 7919 * n), items = b[type].filter((i) => inMode(mode, type, i) && i.v === (form.pick[i.slot] ?? 0));
    return { type, items: arrange(items, rnd).map((i) => remix(i, rnd)) };
  });
}
export const warmup = (lang) => ORDER.map((type) => ({
  type,
  items: { matrix: matrixWarmup, series: seriesWarmup, rotation: rotationWarmup, folding: foldingWarmup }[type] || verbalWarmup[lang][type],
}));
