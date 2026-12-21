// Cube figures in the tradition of Shepard & Metzler (1971): connected unit cubes,
// orthographic projection, flat shading. Pure geometry, no external data.
import { svg } from './draw.js';

export function matMul(A, B) { return A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])); }
export function rotMat(ax, deg) {
  const t = (deg * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
  if (ax === 'x') return [[1, 0, 0], [0, c, -s], [0, s, c]];
  if (ax === 'y') return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}
export const view = ([x, y, z]) => matMul(rotMat('x', x), matMul(rotMat('y', y), rotMat('z', z)));
const apply = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);

// camera looks along -z; larger z = closer
export function faces(vox, M) {
  const mid = [0, 1, 2].map((k) => (Math.min(...vox.map((v) => v[k])) + Math.max(...vox.map((v) => v[k]))) / 2);
  const has = new Set(vox.map((v) => v.join()));
  const cubes = vox.map((v, id) => ({ v, id, d: apply(M, [v[0] - mid[0], v[1] - mid[1], v[2] - mid[2]])[2] })).sort((a, b) => a.d - b.d);
  const out = [];
  for (const { v, id } of cubes) {
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
      const n = [0, 0, 0]; n[k] = s;
      const nn = apply(M, n);
      if (nn[2] <= 0.001) continue;
      const w = v.slice(); w[k] += s;
      if (has.has(w.join())) continue;
      const u = (k + 1) % 3, t = (k + 2) % 3;
      const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
        const p = [v[0] - mid[0], v[1] - mid[1], v[2] - mid[2]];
        p[k] += s / 2; p[u] += a / 2; p[t] += b / 2;
        const q = apply(M, p); return [q[0], -q[1]];
      });
      const light = nn[0] * -0.35 + nn[1] * 0.75 + nn[2] * 0.56;
      out.push({ pts, id, light });
    }
  }
  return out;
}
export function drawCubes(vox, angles) {
  const fs = faces(vox, view(angles));
  const xs = fs.flatMap((f) => f.pts.map((p) => p[0])), ys = fs.flatMap((f) => f.pts.map((p) => p[1]));
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const S = 17.5;
  return svg(fs.map((f) => {
    const g = Math.round(70 + 175 * Math.max(0, Math.min(1, f.light)));
    return `<polygon points="${f.pts.map((p) => `${(60 + (p[0] - cx) * S).toFixed(1)},${(60 + (p[1] - cy) * S).toFixed(1)}`).join(' ')}" fill="rgb(${g},${g},${g})" stroke="#0a0a0a" stroke-width="1.4" stroke-linejoin="round"/>`;
  }).join(''), '0 0 120 120', 'cell cubes');
}
