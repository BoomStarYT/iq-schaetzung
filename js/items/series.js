// Number series with typed answers (no guessing from options).
// The rule is documented for review; it is never shown during the test.
export const series = [
  { id: 'N01', b: -2.6, seq: [3, 6, 9, 12, 15], key: 18, rule: '+3' },
  { id: 'N02', b: -1.5, seq: [1, 2, 4, 7, 11, 16], key: 22, rule: '+1 +2 +3 …' },
  { id: 'N03', b: -1.1, seq: [2, 5, 4, 7, 6, 9], key: 8, rule: '+3 −1' },
  { id: 'N04', b: -0.4, seq: [3, 4, 7, 11, 18, 29], key: 47, rule: 'a+b' },
  { id: 'N05', b: 0.0, seq: [2, 6, 14, 30, 62], key: 126, rule: '×2 +2' },
  { id: 'N06', b: 0.2, seq: [5, 21, 8, 19, 11, 17, 14], key: 15, rule: 'interleaved +3 / −2' },
  { id: 'N07', b: 0.5, seq: [80, 40, 44, 22, 26, 13], key: 17, rule: '÷2 +4' },
  { id: 'N08', b: 0.8, seq: [1, 2, 6, 15, 31], key: 56, rule: '+1² +2² +3² …' },
  { id: 'N09', b: 1.2, seq: [2, 2, 4, 8, 32], key: 256, rule: 'a×b' },
  { id: 'N10', b: 1.7, seq: [3, 5, 9, 15, 25, 41], key: 67, rule: 'a+b+1' },
].map((s) => ({ ...s, type: 'series', a: 1.3, c: 0 }));

export const seriesWarmup = [
  { id: 'NW1', seq: [2, 4, 6, 8], key: 10 },
  { id: 'NW2', seq: [1, 2, 4, 8, 16], key: 32 },
].map((s) => ({ ...s, type: 'series' }));
