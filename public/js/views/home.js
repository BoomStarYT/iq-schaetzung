import { h, btn, link } from '../ui.js';
import { t, getLang } from '../i18n.js';
import { S } from '../state.js';
import { MODULES, MOD_MIN, partsMin, range } from '../items/profiles.js';
import { sections } from '../battery.js';
import { DOMAINS, TYPES, ACCURACY } from '../norms.js';
import { matrices, matrixWarmup } from '../items/matrices.js';
import { drawCubes } from '../items/cubes.js';
import { svg, shape, line } from '../items/draw.js';
import { crowd } from '../charts.js';
import { normCdf } from '../scoring.js';

export const count = (mode) => sections(mode, getLang()).reduce((n, s) => n + s.items.length, 0);

const word = (a, b) => svg(line(20, 50, 80, 50, 2) + shape('circle', { x: 20, y: 50, r: 13, fill: a }) + shape('circle', { x: 80, y: 50, r: 13, fill: b }));
const ICON = {
  fluid: () => matrices.find((m) => m.id === 'M08').cells[6],
  spatial: () => drawCubes([[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 1, 1]], [28, 38, 0]),
  verbal: () => word(2, 0),
  crystal: () => svg([20, 36, 52, 68].map((y, i) => line(18, y + 6, 82 - i * 12, y + 6, 5)).join('')),
};

// first screen: a small playable puzzle, taken from the warm-up and not from the test
function demo() {
  let i = 0;
  const box = h('div', { class: 'demo' });
  const show = () => {
    const it = matrixWarmup[i % matrixWarmup.length], keep = [it.key, ...[...it.options.keys()].filter((k) => k !== it.key)].slice(0, 4).sort((a, b) => a - b);
    const gap = h('div', { class: 'gap' }, '?'), msg = h('p', { class: 'small mute', 'aria-live': 'polite' }, t('home.demo'));
    const opts = keep.map((k, n) => h('button', { type: 'button', class: 'pic', svg: it.options[k], 'aria-label': t('run.option', { n: n + 1 }), onclick: (e) => {
      if (k !== it.key) { e.currentTarget.classList.add('no'); msg.textContent = t('home.demoNo'); return; }
      gap.className = 'gap filled'; gap.innerHTML = it.options[k]; opts.forEach((o) => { o.disabled = true; });
      msg.textContent = t('home.demoOk'); i++; setTimeout(() => box.isConnected && show(), 1700);
    } }));
    box.replaceChildren(msg, h('div', { class: 'grid3' }, it.cells.map((c) => h('div', { svg: c })), gap), h('div', { class: 'opts' }, opts));
  };
  show();
  return box;
}

// 100 dots for 100 people; the slider shows what an IQ value means
function reading() {
  const text = h('p', { class: 'say', role: 'status' }), box = h('div', { class: 'chart' });
  const input = h('input', { type: 'range', class: 'slide', id: 'iq-slide', min: '70', max: '135', value: '110', 'aria-label': t('home.slide'), oninput: () => draw() });
  const draw = () => {
    const iq = Number(input.value), below = Math.round(100 * normCdf((iq - 100) / 15)), w = Math.round(box.clientWidth);
    text.replaceChildren(h('b', {}, `IQ ${iq}`), ` ${t('home.slideText', { n: below })}`); if (w) box.innerHTML = crowd({ iq, below, label: `IQ ${iq}` })(w);
  };
  let last = 0; new ResizeObserver(() => { const w = Math.round(box.clientWidth); if (w && w !== last) { last = w; draw(); } }).observe(box);
  draw();
  return h('section', {}, h('div', { class: 'reading' }, h('div', { class: 'stack' }, h('h2', {}, t('home.readT')), h('p', { class: 'lead' }, t('home.readD')), text, input), box));
}
export function home(go) {
  const resume = S.run && !S.result;
  return h('div', {},
    h('div', { class: 'wrap' }, h('div', { class: 'hero' },
      h('div', {}, h('h1', { tabindex: '-1' }, t('home.title')), h('p', { class: 'lead' }, t('home.lead', { n: count('full') })),
        h('div', { class: 'row' }, resume ? btn(t('home.resume'), () => go('test'), 'primary') : btn(t('home.start'), () => go('setup'), 'primary'), btn(t('home.warm'), () => go('warmup'))),
        h('dl', { class: 'facts' }, ['short', 'full'].map((m) => h('div', {}, h('dt', {}, t(`home.${m}T`)), h('dd', {}, t('home.minutes', { m: range(m) })), h('dd', {}, t('home.sure', { n: ACCURACY[m] })), m === 'full' && h('dd', { class: 'gain' }, t('home.gain', { p: ACCURACY.gain })))),
          h('div', {}, h('dt', {}, t('home.partsT')), h('dd', {}, t('home.partsMin', { m: partsMin(MODULES) })), h('dd', {}, t('home.partsD')), !resume && h('dd', {}, link(t('home.partsLink'), '#setup'))))),
      demo())),
    h('div', { class: 'wrap' }, reading(),
      h('section', {}, h('h2', {}, t('home.areas')), h('ul', { class: 'list' }, DOMAINS.map((d) => h('li', {}, h('div', { svg: ICON[d]() }), h('div', {}, h('h3', {}, t(`domains.${d}`)), h('p', { class: 'tag' }, TYPES[d].map((x) => t(`types.${x}`)).join(', '))), h('p', {}, t(`domainText.${d}`)))))),
      h('section', {}, h('h2', {}, t('home.lengths')), h('div', { class: 'two' }, ['short', 'full'].map((m) => h('div', { class: 'card' }, h('h3', {}, t(`home.${m}T`)), h('p', { class: 'mute' }, t(`home.${m}D`)), h('p', { class: 'big' }, t('home.minutes', { m: range(m) })), h('p', {}, t('home.items', { n: count(m) })), h('p', {}, t('home.sure', { n: ACCURACY[m] })), m === 'full' && h('p', { class: 'gain' }, t('home.gain', { p: ACCURACY.gain }))))), h('p', { class: 'small mute' }, t('home.lengthNote', { m: partsMin(MODULES) }))),
      h('section', {}, h('div', { class: 'head' }, h('h2', {}, t('home.extra')), h('p', { class: 'lead' }, t('home.extraLead', { m: partsMin(MODULES) }))), h('ul', { class: 'list parts' }, MODULES.map((m) => h('li', {}, h('h3', {}, t(`modules.${m}.name`), t(`modules.${m}.short`) && h('span', { class: 'mute' }, ` ${t(`modules.${m}.short`)}`)), h('p', {}, t(`modules.${m}.text`)), h('p', { class: 'mute' }, t('res.minutes', { m: MOD_MIN[m] })))))),
      h('section', {}, h('h2', {}, t('home.limits')), h('ul', { class: 'bullets' }, t('home.limitList').map((x) => h('li', {}, x))), h('p', {}, link(t('home.methodLink'), '#method')))));
}
