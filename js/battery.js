// Puts the item banks together and defines which items belong to the short test.
import { matrices, matrixWarmup } from './items/matrices.js';
import { series, seriesWarmup } from './items/series.js';
import { rotation, rotationWarmup } from './items/rotation.js';
import { folding, foldingWarmup } from './items/folding.js';
import { analogyItems, logicItems, vocabularyItems, knowledgeItems, verbalWarmup } from './items/verbal.js';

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
const bank = (lang) => ({
  matrix: matrices, series, rotation, folding,
  analogy: analogyItems[lang], logic: logicItems[lang], vocabulary: vocabularyItems[lang], knowledge: knowledgeItems[lang],
});
export function sections(mode, lang) {
  const b = bank(lang);
  return ORDER.map((type) => ({ type, items: mode === 'short' ? b[type].filter((i) => SHORT[type].includes(i.id)) : b[type] }));
}
export const warmup = (lang) => ORDER.map((type) => ({
  type,
  items: { matrix: matrixWarmup, series: seriesWarmup, rotation: rotationWarmup, folding: foldingWarmup }[type] || verbalWarmup[lang][type],
}));
