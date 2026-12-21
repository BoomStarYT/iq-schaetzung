import { estimate, checks, pomp, likertMean, normCdf } from './scoring.js';
import { DOMAINS, BRS, USES, spanZ } from './norms.js';
import { modules } from './items/profiles.js';
import { WORDS, TEXTS } from './items/extra.js';

export function evaluate(S) {
  const age = Number(S.person.age), native = S.person.native === 'y', a = S.run.answers;
  const est = estimate(a, { age, mode: S.mode, use: native ? DOMAINS : ['fluid', 'spatial'] });
  const types = {};
  for (const r of a) { const x = (types[r.type] ??= { n: 0, ok: 0, sec: 0, marks: '' }); x.n++; x.sec += r.sec; if (r.ok) x.ok++; x.marks += r.ok ? 'r' : r.skipped || r.timeout ? 'o' : 'w'; }
  const c = checks(a), notes = ['general'];
  if (c.invalid) notes.unshift('invalid'); else if (c.rapid) notes.push('rapid');
  if (c.many) notes.push('many');
  if (S.person.again === 'y') notes.push('again');
  if (!native) notes.push('native');
  if (age < 16) notes.push('young'); if (age >= 75) notes.push('old');
  return { ...est, types, notes, mode: S.mode, lang: S.person.testLang };
}

export function ideaList(list, object) {
  const seen = new Set(), skip = object.toLowerCase();
  return list.map((x) => x.trim().replace(/\s+/g, ' ')).filter((x) => { const k = x.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ''); if (k.replace(/ /g, '').length < 3 || k === skip || seen.has(k)) return false; seen.add(k); return true; });
}
const fold = (s) => s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[^a-z]/g, '');
export const triadRight = (it, lang, text) => it.accept[lang].some((w) => fold(w) === fold(text || ''));

// words written down later: forgives case, umlauts and one typing mistake in longer words
const near = (a, b) => { if (a === b) return true; if (b.length < 5 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; } return x - i < 1 && y - i < 1; };
export function wordsRight(list, lang) {
  const said = [...new Set(list.flatMap((x) => { const k = x.toLowerCase(); return [fold(k), fold(k.replace(/([aou])e/g, '$1'))]; }))];
  return WORDS[lang].filter((w) => said.some((x) => near(x, fold(w)))).length;
}
export const wordCount = (i, lang) => TEXTS[i][lang].body.join(' ').split(/\s+/).length;

function memoryResult(res, lang, age) {
  const facets = ['forward', 'backward', 'corsi'].map((id) => ({ id, n: res[id] || 0, v: Math.max(1, Math.min(99, Math.round(100 * normCdf(spanZ(id, res[id] || 0, age))))) }));
  const total = Math.round(facets.reduce((s, f) => s + f.v, 0) / 3), n = wordsRight(res.recall || [], lang);
  return { facets: [...facets, { id: 'recall', n, of: WORDS[lang].length, v: Math.round((100 * n) / WORDS[lang].length) }], total };
}
function readingResult(res, lang) {
  const facets = modules.read.parts.map((p) => { const n = p.items.filter((it) => it.points[res[it.id]]).length; return { id: p.id, n, of: p.items.length, v: Math.round((100 * n) / p.items.length) }; });
  const right = facets.reduce((s, f) => s + f.n, 0), all = facets.reduce((s, f) => s + f.of, 0);
  const sec = [0, 1, 2].reduce((s, i) => s + (res[`X${i + 1}`] || 0), 0), wpm = Math.round((60 * [0, 1, 2].reduce((s, i) => s + wordCount(i, lang), 0)) / sec);
  return { facets, total: Math.round((100 * right) / all), wpm: wpm >= 60 && wpm <= 600 ? wpm : null };   // outside: text not really read
}

// facets 0..100; "total" is their plain mean
export function moduleResult(m, res, lang, age = 30) {
  if (m === 'mem') return memoryResult(res, lang, age);
  if (m === 'read') return readingResult(res, lang);
  const facets = modules[m].parts.map((p) => {
    const k = p.items[0].kind;
    if (k === 'likert') return { id: p.id, v: pomp(p.items, res) };
    if (k === 'mc') return { id: p.id, v: (100 * p.items.reduce((s, it) => s + (it.points[res[it.id]] ?? 0), 0)) / p.items.length };
    if (k === 'triad') return { id: p.id, v: (100 * p.items.filter((it) => triadRight(it, lang, res[it.id])).length) / p.items.length };
    const n = ideaList(res.U01 || [], p.items[0].object[lang]).length;
    return { id: p.id, v: 100 * normCdf((n - USES.mean) / USES.sd), n };
  }).map((f) => ({ ...f, v: Math.round(f.v) }));
  const out = { facets, total: Math.round(facets.reduce((s, f) => s + f.v, 0) / facets.length) };
  if (m === 'moral') out.total = null;   // values are described, never added up
  if (m === 'aq') out.pct = Math.max(1, Math.min(99, Math.round(100 * normCdf((likertMean(modules.aq.parts[0].items, res) - BRS.mean) / BRS.sd))));
  return out;
}
