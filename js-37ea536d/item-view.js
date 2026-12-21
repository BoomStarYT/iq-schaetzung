// Draws one task and reports the current answer. Used by warm-up, test and modules.
import { h } from './ui.js';
import { t } from './i18n.js';
import { svg } from './items/draw.js';

export function itemView(it, onchange, onsubmit) {
  let value = null;
  const set = (v) => { value = v; onchange?.(v); };
  const buttons = [];
  const choose = (i) => { if (i < 0 || i >= buttons.length || buttons[i].disabled) return; buttons.forEach((b, k) => b.setAttribute('aria-checked', String(k === i))); set(i); };
  const group = (cls, picture) => {
    const g = h('div', { class: cls, role: 'radiogroup', 'aria-label': t(`how.${it.type}.ask`) });
    it.options.forEach((o, i) => {
      const b = h('button', { type: 'button', role: 'radio', 'aria-checked': 'false', class: `opt ${picture ? 'picture' : 'text'}`, 'aria-label': picture ? t('run.option', { n: i + 1 }) : null, onclick: () => choose(i) }, h('span', { class: 'k', 'aria-hidden': 'true' }, i + 1));
      if (picture) b.insertAdjacentHTML('beforeend', o); else b.append(h('span', {}, o));
      buttons.push(b); g.append(b);
    });
    return g;
  };
  let body, input;
  if (it.type === 'matrix') {
    const g = h('div', { class: 'grid3', role: 'img', 'aria-label': t('types.matrix') }, it.cells.map((c) => h('div', { svg: c })), h('div', { class: 'gap' }, '?'));
    body = h('div', { class: 'split' }, g, group('opts8', true));
  } else if (it.type === 'rotation') {
    body = h('div', { class: 'split' }, h('div', { class: 'target', svg: it.target, role: 'img', 'aria-label': t('run.target') }), group('opts6', true));
  } else if (it.type === 'folding') {
    body = h('div', { class: 'stack' }, h('div', { class: 'steps' }, it.steps.map((s) => h('div', { svg: s }))), h('div', { class: 'opts5 foldopts' }));
    body.lastChild.replaceWith(group('opts5', true));
  } else if (it.type === 'series') {
    input = h('input', { class: 'input num', id: 'num', type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '9', 'aria-label': t('run.typeNum'), placeholder: t('run.typeNum'),
      oninput: () => { const v = input.value.trim().replace(/[\u2212\u2013]/g, '-'); set(/^-?\d{1,8}$/.test(v) ? Number(v) : null); },
      onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); onsubmit?.(); } } });
    body = h('div', { class: 'stack' }, h('p', { class: 'seq' }, it.seq.map((n) => h('span', {}, n)), h('span', { class: 'q' }, '?')), input);
  } else {
    body = h('div', { class: 'stack' }, it.text && h('p', { class: 'premise' }, it.text), h('p', { class: it.type === 'logic' ? 'ask' : 'stem' }, it.stem), group('texts', false));
  }
  return {
    el: h('div', { class: 'task' }, h('p', { class: it.type === 'logic' || it.type === 'knowledge' ? 'sr' : 'ask' }, t(`how.${it.type}.ask`)), body),
    get value() { return value; },
    choose, focus: () => input?.focus({ preventScroll: true }),
    isRight: () => value === it.key,
    reveal() { buttons.forEach((b, i) => { b.disabled = true; b.classList.add(i === it.key ? 'good' : 'bad'); }); if (input) input.disabled = true; },
  };
}
export const mark = svg('<g fill="currentColor"><rect x="8" y="8" width="22" height="22"/><rect x="39" y="8" width="22" height="22"/><rect x="70" y="8" width="22" height="22"/><rect x="8" y="39" width="22" height="22"/><rect x="39" y="39" width="22" height="22"/><rect x="70" y="39" width="22" height="22"/><rect x="8" y="70" width="22" height="22"/><rect x="39" y="70" width="22" height="22"/></g><rect x="70" y="70" width="22" height="22" fill="#ff7a17"/>');
