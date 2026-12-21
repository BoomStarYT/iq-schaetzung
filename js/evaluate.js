import { estimate, checks, pomp, likertMean, normCdf } from './scoring.js';
import { DOMAINS, BRS, USES } from './norms.js';
import { modules } from './items/profiles.js';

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
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
export const triadRight = (it, lang, text) => it.accept[lang].some((w) => fold(w) === fold(text || ''));

// facets 0..100; "total" is their plain mean
export function moduleResult(m, res, lang) {
  const facets = modules[m].parts.map((p) => {
    const k = p.items[0].kind;
    if (k === 'likert') return { id: p.id, v: pomp(p.items, res) };
    if (k === 'mc') return { id: p.id, v: (100 * p.items.reduce((s, it) => s + (it.points[res[it.id]] ?? 0), 0)) / p.items.length };
    if (k === 'triad') return { id: p.id, v: (100 * p.items.filter((it) => triadRight(it, lang, res[it.id])).length) / p.items.length };
    const n = ideaList(res.U01 || [], p.items[0].object[lang]).length;
    return { id: p.id, v: 100 * normCdf((n - USES.mean) / USES.sd), n };
  }).map((f) => ({ ...f, v: Math.round(f.v) }));
  const out = { facets, total: Math.round(facets.reduce((s, f) => s + f.v, 0) / facets.length) };
  if (m === 'aq') out.pct = Math.max(1, Math.min(99, Math.round(100 * normCdf((likertMean(modules.aq.parts[0].items, res) - BRS.mean) / BRS.sd))));
  return out;
}
