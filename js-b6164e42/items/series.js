// Number series with typed answers (no guessing from options). Four versions per task with
// the same kind of rule. The rule is documented for review; it is never shown during the test.
import { TAG } from './draw.js';
const T = (de, en) => ({ de, en });
const DEF = [
  ['N01', -2.6, T('Achte auf den Abstand von einer Zahl zur nächsten.', 'Look at the step from one number to the next.'),
    [[3, 6, 9, 12, 15], 18, '+3'], [[4, 8, 12, 16, 20], 24, '+4'], [[5, 9, 13, 17, 21], 25, '+4'], [[20, 17, 14, 11, 8], 5, '-3']],
  ['N02', -1.5, T('Der Abstand zwischen den Zahlen ändert sich selbst nach einer Regel.', 'The step between the numbers changes by a rule of its own.'),
    [[1, 2, 4, 7, 11, 16], 22, '+1 +2 +3'], [[3, 4, 6, 9, 13, 18], 24, '+1 +2 +3'], [[30, 29, 27, 24, 20, 15], 9, '-1 -2 -3'], [[5, 6, 8, 11, 15, 20], 26, '+1 +2 +3']],
  ['N03', -1.1, T('Zwei Schritte wechseln sich ab.', 'Two steps alternate.'),
    [[2, 5, 4, 7, 6, 9], 8, '+3 -1'], [[3, 7, 6, 10, 9, 13], 12, '+4 -1'], [[1, 6, 4, 9, 7, 12], 10, '+5 -2'], [[10, 8, 13, 11, 16, 14], 19, '-2 +5']],
  ['N04', -0.4, T('Jede Zahl hängt von den beiden Zahlen davor ab.', 'Each number depends on the two numbers before it.'),
    [[3, 4, 7, 11, 18, 29], 47, 'a+b'], [[2, 5, 7, 12, 19, 31], 50, 'a+b'], [[1, 4, 5, 9, 14, 23], 37, 'a+b'], [[2, 6, 8, 14, 22, 36], 58, 'a+b']],
  ['N05', 0.0, T('Jeder Schritt besteht aus zwei Rechnungen: malnehmen, dann noch etwas dazu oder weg.', 'Each step has two parts: multiply, then add or take away a little.'),
    [[2, 6, 14, 30, 62], 126, '*2+2'], [[4, 9, 19, 39, 79], 159, '*2+1'], [[3, 5, 9, 17, 33], 65, '*2-1'], [[1, 5, 13, 29, 61], 125, '*2+3']],
  ['N06', 0.2, T('Hier laufen zwei Reihen ineinander. Schau nur jede zweite Zahl an.', 'Two series run through each other. Look at every second number only.'),
    [[5, 21, 8, 19, 11, 17, 14], 15, 'zip +3 -2'], [[3, 30, 7, 27, 11, 24, 15], 21, 'zip +4 -3'], [[6, 40, 8, 35, 10, 30, 12], 25, 'zip +2 -5'], [[22, 3, 20, 8, 18, 13, 16], 18, 'zip -2 +5']],
  ['N07', 0.5, T('Zwei verschiedene Rechenarten wechseln sich ab.', 'Two different kinds of calculation alternate.'),
    [[80, 40, 44, 22, 26, 13], 17, '/2 +4'], [[5, 10, 7, 14, 11, 22], 19, '*2 -3'], [[100, 50, 56, 28, 34, 17], 23, '/2 +6'], [[8, 16, 11, 22, 17, 34], 29, '*2 -5']],
  ['N08', 0.8, T('Schreib die Abstände auf. Diese Zahlen haben etwas gemeinsam.', 'Write down the steps. These numbers have something in common.'),
    [[1, 2, 6, 15, 31], 56, '+1 +4 +9 +16'], [[3, 4, 8, 17, 33], 58, '+1 +4 +9 +16'], [[10, 11, 15, 24, 40], 65, '+1 +4 +9 +16'], [[60, 59, 55, 46, 30], 5, '-1 -4 -9 -16']],
  ['N09', 1.2, T('Jede Zahl entsteht aus den beiden davor, aber nicht durch Zusammenzählen.', 'Each number comes from the two before it, but not by adding.'),
    [[2, 2, 4, 8, 32], 256, 'a*b'], [[3, 2, 6, 12, 72], 864, 'a*b'], [[2, 3, 6, 18, 108], 1944, 'a*b'], [[5, 2, 10, 20, 200], 4000, 'a*b']],
  ['N10', 1.7, T('Jede Zahl entsteht fast ganz aus den beiden davor. Schau, was noch fehlt oder zu viel ist.', 'Each number comes almost entirely from the two before it. See what is missing or too much.'),
    [[3, 5, 9, 15, 25, 41], 67, 'a+b+1'], [[2, 4, 7, 12, 20, 33], 54, 'a+b+1'], [[4, 6, 9, 14, 22, 35], 56, 'a+b-1'], [[1, 3, 6, 11, 19, 32], 53, 'a+b+2']],
];
export const series = DEF.flatMap(([slot, b, hint, ...vs]) => vs.map(([seq, key, rule], v) => ({ id: slot + TAG[v], slot, v, b, hint, seq, key, rule, type: 'series', a: 1.3, c: 0 })));

export const seriesWarmup = [
  { id: 'NW1', seq: [2, 4, 6, 8], key: 10 },
  { id: 'NW2', seq: [1, 2, 4, 8, 16], key: 32 },
].map((s) => ({ ...s, type: 'series' }));
