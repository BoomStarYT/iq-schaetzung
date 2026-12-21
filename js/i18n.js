import de from './i18n/de.js';
import en from './i18n/en.js';
export const LANGS = { de, en };
let lang = 'de';
export const getLang = () => lang;
export function setLang(l) { lang = LANGS[l] ? l : 'en'; document.documentElement.lang = lang === 'de' ? 'de-CH' : 'en'; }
export function t(path, vars) {
  let v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), LANGS[lang]);
  if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return v ?? path;
}

// one line for a single value of an extra part
export function facetText(f) {
  if (f.id === 'ideas') return `${f.v} / 100 (${t('mod.ideas', { n: f.n })})`;
  if (['forward', 'backward', 'corsi'].includes(f.id)) return `${t('res.span', { n: f.n })}, ${t('res.rank', { p: f.v })}`;
  return f.of ? `${f.n} / ${f.of}` : `${f.v} / 100`;
}
export const partName = (m) => { const s = t(`modules.${m}.short`); return s ? `${s}, ${t(`modules.${m}.name`)}` : t(`modules.${m}.name`); };
