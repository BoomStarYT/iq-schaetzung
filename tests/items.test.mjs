import test from 'node:test';
import assert from 'node:assert/strict';
import { sections, warmup } from '../public/js/battery.js';
import { modules } from '../public/js/items/profiles.js';
import data from '../public/js/items/rotation-data.js';
import { estimate, p3 } from '../public/js/scoring.js';
import { ideaList, triadRight } from '../public/js/evaluate.js';
import { population, stats } from './distribution.mjs';
import de from '../public/js/i18n/de.js';
import en from '../public/js/i18n/en.js';

test('every item has one valid key and distinct options', () => {
  for (const lang of ['de', 'en']) for (const set of [sections('full', lang), sections('short', lang), warmup(lang)]) for (const { type, items } of set) {
    assert.ok(items.length > 0, type);
    for (const i of items) {
      if (i.type === 'series') { assert.equal(typeof i.key, 'number'); continue; }
      assert.ok(i.key >= 0 && i.key < i.options.length, i.id);
      assert.equal(new Set(i.options).size, i.options.length, i.id);
    }
  }
});
test('item counts', () => {
  const n = (m) => sections(m, 'de').reduce((s, x) => s + x.items.length, 0);
  assert.equal(n('full'), 94); assert.equal(n('short'), 44);
});
// independent check with all 24 cube rotations: exactly the keyed option equals the target
test('3D rotation: exactly one option is the same figure', () => {
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], rots = [];
  for (const p of perms) for (const s of [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]]) {
    const even = [[0, 1, 2], [1, 2, 0], [2, 0, 1]].some((q) => q.join() === p.join());
    if (s[0] * s[1] * s[2] * (even ? 1 : -1) === 1) rots.push((v) => p.map((k, i) => s[i] * v[k]));
  }
  assert.equal(rots.length, 24);
  const norm = (v) => { const m = [0, 1, 2].map((k) => Math.min(...v.map((q) => q[k]))); return v.map((q) => q.map((x, k) => x - m[k]).join()).sort().join('|'); };
  for (const d of data) { const same = d.options.map((o) => rots.some((r) => norm(o.v.map(r)) === norm(d.target.v))); assert.deepEqual(same.map((x, i) => (x ? i : -1)).filter((x) => x >= 0), [d.key], d.id); }
});
test('scoring rises with every additional correct answer and is centred', () => {
  const items = sections('full', 'de').flatMap((s) => s.items).sort((a, b) => a.b - b.b); let last = -1;
  for (let k = 0; k <= items.length; k += 6) { const v = estimate(items.map((it, i) => ({ ...it, ok: i < k })), { age: 25 }).total.iq; assert.ok(v >= last, `${k}`); last = v; }
  const mid = estimate(items.map((it) => ({ ...it, ok: p3(0, it) > 0.55 })), { age: 25 }).total.iq; assert.ok(Math.abs(mid - 100) <= 4, `${mid}`);
});
test('older people get a higher age-normed value for the same answers', () => {
  const a = sections('full', 'de').flatMap((s) => s.items).map((it) => ({ ...it, ok: it.b < 0.2 }));
  assert.ok(estimate(a, { age: 70 }).total.iq > estimate(a, { age: 25 }).total.iq);
});
test('profile modules', () => {
  for (const m of Object.values(modules)) for (const p of m.parts) for (const it of p.items) if (it.kind === 'mc') assert.equal(it.points.filter((x) => x === 1).length, 1, it.id);
  assert.deepEqual(ideaList(['Haus bauen', 'haus  bauen!', 'x', 'Ziegelstein', 'Regal'], 'Ziegelstein'), ['Haus bauen', 'Regal']);
  assert.ok(triadRight(modules.cq.parts[1].items[0], 'de', ' BUCH '));
});
test('both languages have the same text keys', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [p + k]));
  assert.deepEqual(keys(de).sort(), keys(en).sort());
});
test('scores of a population follow the usual IQ curve (mean 100, SD 15)', () => {
  const [m, sd] = stats(population('short', ['fluid', 'spatial', 'verbal', 'crystal'], 25, 900).total);
  assert.ok(Math.abs(m - 100) < 2, `mean ${m}`); assert.ok(Math.abs(sd - 15) < 1.2, `sd ${sd}`);
});
