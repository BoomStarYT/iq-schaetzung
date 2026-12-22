import { h, btn, link } from '../ui.js';
import { t, getLang, percent } from '../i18n.js';
import { S } from '../state.js';
import { MODULES, MOD_MIN, partsMin, range } from '../items/profiles.js';
import { sections } from '../battery.js';
import { DOMAINS, TYPES, ACCURACY } from '../norms.js';
import { matrices, matrixWarmup } from '../items/matrices.js';
import { drawCubes } from '../items/cubes.js';
import { svg, shape, line } from '../items/draw.js';
import { crowd, iqAt } from '../charts.js';
import { rank } from '../scoring.js';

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

// 1000 dots for 1000 people; the slider or a pull across the chart shows what an IQ value means
const SLIDE = [55, 145];
let slideAt = 110;   // kept when the language changes
// the full stop of the dot font looks like a plus sign, so it is set in the text font
const dotted = (el, s) => el.replaceChildren(...s.split('.').flatMap((x, i) => (i ? [h('span', { class: 'pt' }, '.'), x] : [x])));
function reading() {
  const num = h('b', {}), top = h('b', { class: 'top' }), text = h('p', {}), box = h('div', { class: 'chart pull' });
  const input = h('input', { type: 'range', class: 'slide', id: 'iq-slide', min: `${SLIDE[0]}`, max: `${SLIDE[1]}`, value: `${slideAt}`, 'aria-label': t('home.slide'), oninput: () => draw() });
  const draw = () => {
    const iq = (slideAt = Number(input.value)), r = rank(iq), w = Math.round(box.clientWidth);
    num.textContent = `IQ ${iq}`; dotted(top, t(r.up ? 'home.top' : 'home.bottom', { p: percent(r.side) }));
    text.textContent = t(r.up ? 'home.slideUp' : 'home.slideDown', { p: percent(r.below), n: r.one });
    input.setAttribute('aria-valuetext', `${num.textContent}, ${top.textContent}`);
    if (w) box.innerHTML = crowd({ iq, label: `IQ ${iq}` })(w);
  };
  const pull = (e) => { const b = box.getBoundingClientRect(); input.value = String(iqAt(e.clientX - b.left, b.width)); draw(); };
  box.addEventListener('pointerdown', (e) => { if (e.button) return; box.setPointerCapture(e.pointerId); pull(e); });
  box.addEventListener('pointermove', (e) => { if (box.hasPointerCapture(e.pointerId)) pull(e); });
  let last = 0; new ResizeObserver(() => { const w = Math.round(box.clientWidth); if (w && w !== last) { last = w; draw(); } }).observe(box);
  draw();
  return h('section', {}, h('div', { class: 'reading' }, h('div', { class: 'stack' }, h('h2', {}, t('home.readT')), h('p', { class: 'lead' }, t('home.readD')), h('div', { class: 'say' }, h('p', { class: 'two-up' }, num, top), text), h('div', { class: 'slidebox' }, input, h('p', { class: 'small mute ends', 'aria-hidden': 'true' }, h('span', {}, SLIDE[0]), h('span', {}, SLIDE[1])))),
    h('div', { class: 'stack' }, box, h('p', { class: 'small mute' }, t('home.readNote')))));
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
