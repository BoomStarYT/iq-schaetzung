import data from './rotation-data.js';
import { drawCubes } from './cubes.js';
import { TAG } from './draw.js';
const HINT = [
  { de: 'Zähl die Würfel in jedem geraden Stück. Bei den falschen Figuren ist ein Stück länger oder kürzer.', en: 'Count the cubes in every straight part. In the wrong figures one part is longer or shorter.' },
  { de: 'Einige falsche Figuren sind Spiegelbilder. Wähl ein Ende der Figur und prüf, in welche Richtung es abknickt.', en: 'Some of the wrong figures are mirror images. Pick one end of the figure and check which way it bends.' },
];
const all = data.map((d) => ({
  id: d.id, slot: d.id.slice(0, 3), v: Math.max(0, TAG.indexOf(d.id.slice(3))), hint: HINT[d.b > -0.5 ? 1 : 0], type: 'rotation', a: 1.2, b: d.b, c: 1 / 6,
  target: drawCubes(d.target.v, d.target.a),
  options: d.options.map((o) => drawCubes(o.v, o.a)), key: d.key,
}));
export const rotation = all.filter((i) => !i.id.startsWith('RW'));
export const rotationWarmup = all.filter((i) => i.id.startsWith('RW'));
