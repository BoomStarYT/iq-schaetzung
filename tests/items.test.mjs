import test from 'node:test';
import assert from 'node:assert/strict';
import { sections, warmup, makeForm, seenKey, bank, ORDER } from '../public/js/battery.js';
import { modules, moduleSet, setCount, MODULES, MOD_MIN, partsMin, range } from '../public/js/items/profiles.js';
import data from '../public/js/items/rotation-data.js';
import { estimate, p3, rank, showIq } from '../public/js/scoring.js';
import { PILES } from '../public/js/charts.js';
import { ideaList, triadRight, moduleResult, wordsRight } from '../public/js/evaluate.js';
import { TEXTS, WORDS } from '../public/js/items/extra.js';
import { series } from '../public/js/items/series.js';
import { folding } from '../public/js/items/folding.js';
import { spanZ } from '../public/js/norms.js';
import { population, stats } from './distribution.mjs';
import de from '../public/js/i18n/de.js';
import en from '../public/js/i18n/en.js';

test('every item has one valid key and distinct options', () => {
  for (const lang of ['de', 'en']) for (const set of [sections('full', lang), sections('short', lang), warmup(lang), Object.entries(bank(lang)).map(([type, items]) => ({ type, items }))]) for (const { type, items } of set) {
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
  const sets = MODULES.flatMap((m) => Array.from({ length: setCount(m) }, (_, k) => moduleSet(m, k)));
  for (const m of sets) for (const p of m.parts) for (const it of p.items) if (it.kind === 'mc') assert.equal(it.points.filter((x) => x === 1).length, 1, it.id);
  const ids = Object.values(modules).flatMap((m) => m.parts.map((p) => p.id)); assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ideaList(['Haus bauen', 'haus  bauen!', 'x', 'Ziegelstein', 'Regal'], 'Ziegelstein'), ['Haus bauen', 'Regal']);
  assert.ok(triadRight(modules.crea.parts[1].items[0], 'de', ' SCHIRM '));
});
test('both languages have the same text keys', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [p + k]));
  assert.deepEqual(keys(de).sort(), keys(en).sort());
});
test('scores of a population follow the usual IQ curve (mean 100, SD 15)', () => {
  const [m, sd] = stats(population('short', ['fluid', 'spatial', 'verbal', 'crystal'], 25, 900).total);
  assert.ok(Math.abs(m - 100) < 2, `mean ${m}`); assert.ok(Math.abs(sd - 15) < 1.2, `sd ${sd}`);
});

test('reading: one best answer, distinct options, both languages', () => {
  for (let k = 0; k < setCount('read'); k++) {
  const qs = moduleSet('read', k).items.filter((x) => x.kind === 'readq'), xs = moduleSet('read', k).items.filter((x) => x.kind === 'read').map((x) => x.id); assert.equal(qs.length, 12);
  for (const it of qs) { assert.equal(it.points.filter((x) => x === 1).length, 1, it.id); for (const l of ['de', 'en']) assert.equal(new Set(it.options.map((o) => o[l])).size, 4, it.id); }
  const best = Object.fromEntries(qs.map((it) => [it.id, it.points.indexOf(1)])); assert.ok(new Set(Object.values(best)).size === 4, 'best answer sits in all four places');
  const at = (n) => Object.fromEntries(xs.map((x) => [x, n])), r = moduleResult('read', { ...best, ...at(45) }, 'de', 30, k); assert.equal(r.total, 100); assert.ok(r.wpm > 100 && r.wpm < 400, r.wpm);
  assert.equal(moduleResult('read', { ...best, ...at(1) }, 'de', 30, k).wpm, null);
  }
  assert.equal(TEXTS.length, 6);
});
test('memory: spans are compared by age, words forgive small slips', () => {
  assert.ok(Math.abs(spanZ('forward', 6.47, 20)) < 1e-9); assert.ok(spanZ('corsi', 6, 85) > spanZ('corsi', 6, 25)); assert.ok(Number.isFinite(spanZ('backward', 4, 90)));
  assert.equal(wordsRight(['LAMPE', 'bruecke', 'Loffel', 'Gitare', 'Haus', 'lampe', 'Fluß'], 'de'), 5); assert.equal(wordsRight(['lamb', 'bridge', 'volcanoe'], 'en'), 2);
  const r = moduleResult('mem', { forward: 7, backward: 5, corsi: 6, recall: ['Lampe'] }, 'de', 25); assert.equal(r.facets.length, 4); assert.ok(r.total > 40 && r.total < 70, r.total);
  for (const l of ['de', 'en']) assert.equal(new Set(WORDS.flatMap((w) => w[l])).size, 48);
  assert.equal(moduleResult('mem', { recall: ['Kerze', 'Igel'] }, 'de', 25, 1).facets[3].n, 2);
});
test('moral values: no total, six areas, never in the mail', () => {
  assert.equal(modules.moral.items.length, 24); assert.equal(new Set(modules.moral.items.map((x) => x.id)).size, 24);
  const r = moduleResult('moral', Object.fromEntries(modules.moral.items.map((x) => [x.id, 5])), 'de'); assert.equal(r.total, null); assert.equal(r.facets.length, 6); assert.equal(r.facets.find((f) => f.id === 'fair').v, 50);
});
test('durations add up', () => {
  assert.equal(partsMin(MODULES), Object.values(MOD_MIN).reduce((a, b) => a + b, 0)); assert.deepEqual(Object.keys(modules).sort(), [...MODULES].sort());
  assert.equal(range('short'), '20–30'); assert.equal(range('full', ['mem', 'moral']), `${40 + MOD_MIN.mem + 3}–${60 + MOD_MIN.mem + 3}`);
});
test('every task has four versions with the same difficulty and an explanation', () => {
  for (const lang of ['de', 'en']) for (const [type, items] of Object.entries(bank(lang))) {
    const by = Map.groupBy(items, (i) => i.slot);
    for (const [slot, l] of by) { assert.deepEqual(l.map((i) => i.v).sort(), [0, 1, 2, 3], slot); assert.equal(new Set(l.map((i) => i.b)).size, 1, slot); for (const i of l) assert.ok(typeof i.hint === 'string' ? i.hint.length > 10 : i.hint.de && i.hint.en, i.id); }
    const looks = items.map((i) => JSON.stringify([i.cells, i.target, i.steps, i.seq, i.text, i.stem])); assert.equal(new Set(looks).size, looks.length, type);
  }
});
test('four tests in a row share no task, and the order changes', () => {
  for (const mode of ['short', 'full']) {
    let seen = [], orders = new Set(), last = [];
    for (let n = 1; n <= 7; n++) {
      const f = makeForm(mode, 'de', seen), secs = sections(mode, 'de', JSON.parse(JSON.stringify(f))), items = secs.flatMap((s) => s.items), keys = items.map((i) => seenKey(i, 'de'));
      assert.equal(items.length, mode === 'full' ? 94 : 44); assert.equal(new Set(items.map((i) => i.slot)).size, items.length); assert.deepEqual(secs.map((s) => s.type).sort(), [...ORDER].sort());
      if (n <= 4) assert.ok(!keys.some((k) => seen.includes(k)), `test ${n}`);
      assert.ok(!keys.some((k) => last.includes(k)), 'never the task from last time'); last = keys;
      for (const i of items) if (i.options) { const src = bank('de')[i.type].find((x) => x.id === i.id); assert.equal(i.options[i.key], src.options[src.key], i.id); if (i.last) assert.equal(i.options.at(-1), src.options.at(-1)); }
      orders.add(items.map((i) => i.slot).join()); seen = [...seen.filter((k) => !keys.includes(k)), ...keys];
    }
    assert.equal(orders.size, 7);
  }
  assert.deepEqual(sections('full', 'de', makeForm('full', 'de', [], () => 0.3)).map((s) => s.items.map((i) => i.id)), sections('full', 'de', makeForm('full', 'de', [], () => 0.3)).map((s) => s.items.map((i) => i.id)));
});
test('an explained task counts less when solved and never helps by itself', () => {
  const items = sections('short', 'de').flatMap((s) => s.items), iq = (f) => estimate(items.map(f), { age: 25, mode: 'short' }).total;
  for (const cut of [-1, 0, 1]) for (const it of items.filter((_, i) => i % 5 === 0)) {
    const at = (ok, help) => iq((x) => ({ ...x, ok: x.id === it.id ? ok : x.b < cut, ...(x.id === it.id && help ? { help: true } : {}) }));
    const plain = at(true, false).raw, helped = at(true, true).raw, wrong = at(false, false).raw, wrongHelped = at(false, true).raw;
    assert.ok(plain >= helped && helped >= wrong && wrong === wrongHelped, `${it.id}: ${plain} ${helped} ${wrong} ${wrongHelped}`);
  }
  const all = (help) => iq((x) => ({ ...x, ok: x.b < 0.5, ...(help ? { help: true } : {}) })); assert.ok(all(true).iq < all(false).iq - 3); assert.ok(all(true).sem > all(false).sem);
});
test('number series follow their documented rule, folding keeps the number of holes', () => {
  const two = { 'a+b': (a, b) => a + b, 'a+b+1': (a, b) => a + b + 1, 'a+b-1': (a, b) => a + b - 1, 'a+b+2': (a, b) => a + b + 2, 'a*b': (a, b) => a * b };
  for (const s of series.filter((x) => two[x.rule])) { const q = [...s.seq, s.key]; for (let i = 2; i < q.length; i++) assert.equal(q[i], two[s.rule](q[i - 2], q[i - 1]), s.id); }
  for (const s of series.filter((x) => /^\*2/.test(x.rule) && !x.rule.includes(' '))) { const q = [...s.seq, s.key], d = Number(s.rule.slice(2)); for (let i = 1; i < q.length; i++) assert.equal(q[i], 2 * q[i - 1] + d, s.id); }
  for (const [slot, l] of Map.groupBy(folding, (i) => i.slot)) assert.equal(new Set(l.map((i) => i.holes.length)).size, 1, slot);
});

test('percentile, 1000 people and the upper limit', () => {
  // standard normal table: z = 1, 2, 3
  for (const [iq, side] of [[115, 15.87], [130, 2.275], [145, 0.135], [85, 15.87]]) assert.ok(Math.abs(rank(iq).side - side) < 0.01, `${iq}`);
  assert.equal(rank(130).one, 44); assert.equal(rank(145).one, 741); assert.equal(rank(85).up, false);
  assert.equal(PILES.length, 101); assert.equal(PILES.reduce((a, b) => a + b, 0), 1000);
  assert.ok(PILES.slice(0, 50).every((n, i, a) => i < 21 || n >= a[i - 1]), 'smooth outline');
  for (const [mode, use, max] of [['full', undefined, 145], ['short', undefined, 140], ['full', ['fluid', 'spatial'], 140], ['short', ['fluid', 'spatial'], 135]]) {
    const r = estimate(sections(mode, 'de').flatMap((s) => s.items).map((i) => ({ ...i, ok: true })), { age: 25, mode, ...(use ? { use } : {}) });
    assert.equal(r.total.max, max); assert.equal(r.total.capped, 'high'); assert.equal(showIq(r.total), `≥ ${max}`); assert.equal(r.domains.fluid.max, 135);
  }
});

test('visitor counter sends only the agreed values', async () => {
  globalThis.document ??= { querySelector: () => null, referrer: '' };
  const { address, counting, count } = await import('../public/js/count.js');
  assert.equal(counting, false); assert.equal(count('/'), undefined);   // no code set: nothing happens
  const visit = new URL(address('abc', '/', 'https://l.instagram.com/', '390,844,3')), done = new URL(address('abc', 'test-fertig-kurz'));
  assert.equal(visit.origin + visit.pathname, 'https://abc.goatcounter.com/count');
  assert.deepEqual([...visit.searchParams.keys()], ['p', 't', 'r', 's', 'rnd']); assert.deepEqual([...done.searchParams.keys()], ['p', 'e', 'rnd']);
});
