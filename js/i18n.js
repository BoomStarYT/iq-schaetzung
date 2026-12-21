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
