import data from './rotation-data.js';
import { drawCubes } from './cubes.js';
const all = data.map((d) => ({
  id: d.id, type: 'rotation', a: 1.2, b: d.b, c: 1 / 6,
  target: drawCubes(d.target.v, d.target.a),
  options: d.options.map((o) => drawCubes(o.v, o.a)), key: d.key,
}));
export const rotation = all.filter((i) => !i.id.startsWith('RW'));
export const rotationWarmup = all.filter((i) => i.id.startsWith('RW'));
