import { h, link } from './ui.js';
import { t, getLang, setLang, LANGS } from './i18n.js';
import { MODULES } from './items/profiles.js';
import { S, load, getPref, setPref } from './state.js';
import { mark } from './item-view.js';
import { home } from './views/home.js';
import { setup, ready } from './views/setup.js';
import { warmupView, testView, leave } from './views/run.js';
import { moduleView, leaveModule } from './views/module.js';
import { resultView } from './views/result.js';
import { methodView, privacyView } from './views/pages.js';
import { count } from './count.js';

const go = (name) => { if (location.hash.slice(1) === name) render(); else location.hash = name; };
const VIEWS = {
  home: () => home(go), setup: () => setup(go), ready: () => (S.person.age ? ready(go) : setup(go)), warmup: () => warmupView(go), test: () => testView(go), result: () => resultView(go),
  ...Object.fromEntries(MODULES.map((m) => [m, () => (S.result ? moduleView(m, go) : resultView(go))])),
  method: methodView, privacy: privacyView,
};
const FOCUS = ['test', 'warmup', ...MODULES];

function chrome(view) {
  const langs = h('div', { class: 'lang', role: 'group', 'aria-label': 'Sprache / Language' }, Object.keys(LANGS).map((l) => h('button', { type: 'button', 'aria-pressed': String(l === getLang()), lang: l, 'aria-label': { de: 'Deutsch', en: 'English' }[l] || l, onclick: () => { setLang(l); setPref(l); render(); } }, l.toUpperCase())));
  document.getElementById('top').replaceChildren(h('a', { class: 'skiplink', href: '#', onclick: (e) => { e.preventDefault(); document.getElementById('app').focus(); } }, t('nav.skip')),
    h('header', { class: 'nav' }, h('div', { class: 'wrap' }, h('a', { class: 'brand', href: '#home' }, h('span', { svg: mark }), t('name')), link(t('nav.method'), '#method'), link(t('nav.privacy'), '#privacy'), langs)));
  document.getElementById('bottom').replaceChildren(h('footer', {}, h('div', { class: 'wrap' }, h('p', { class: 'mute' }, t('footer')), link(t('nav.method'), '#method'), link(t('nav.privacy'), '#privacy'))));
  document.body.classList.toggle('testing', FOCUS.includes(view));
}
let first = true;
function render() {
  leave(); leaveModule();
  const hash = location.hash.slice(1), name = Object.hasOwn(VIEWS, hash) ? hash : 'home';
  chrome(name); document.title = name === 'home' ? t('name') : `${t({ method: 'method.title', privacy: 'privacy.title', result: 'res.title' }[name] || 'name')}, ${t('name')}`.replace(/^(.+), \1$/, '$1');
  const el = VIEWS[name]();
  document.getElementById('app').replaceChildren(el);
  window.scrollTo(0, 0);
  if (!first) el.querySelector('h1')?.focus({ preventScroll: true });
  first = false;
}
load();
setLang(getPref() || (navigator.language || 'de').slice(0, 2));
addEventListener('hashchange', render);
render();
count('/');
