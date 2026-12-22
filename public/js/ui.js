// Tiny DOM helper. Text always goes through textContent; "svg" is only ever given
// strings that this site builds itself from constants.
export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'svg') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  add(e, kids);
  return e;
}
function add(e, kids) { for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k instanceof Node ? k : String(k)); }
export const btn = (label, onclick, cls = '', more = {}) => h('button', { type: 'button', class: `btn ${cls}`, onclick, ...more }, label);
export const link = (label, href, cls) => h('a', { href, class: cls, ...(href.startsWith('http') ? { rel: 'noopener noreferrer', target: '_blank' } : {}) }, label);
export const say = (text) => { document.getElementById('live').textContent = text; };
export function progress(share, cls = '') { const i = h('i'); i.style.width = `${100 * share}%`; return h('div', { class: `progress ${cls}` }, i); }
// one dot per task: done, current, still to come
export function dots(done, total) {
  return h('div', { class: 'dots', role: 'img', 'aria-label': `${Math.min(done + 1, total)} / ${total}` }, Array.from({ length: total }, (_, i) => h('i', { class: i < done ? 'd' : i === done ? 'n' : '' })));
}
// redraws a chart in real pixels whenever its box changes size
export function fit(draw, cls = 'chart') {
  const box = h('div', { class: cls });
  let last = 0;
  new ResizeObserver(() => { const w = Math.round(box.clientWidth); if (w && w !== last) { last = w; box.innerHTML = draw(w); } }).observe(box);
  return box;
}
export function ask(text, yes, no) {
  return new Promise((res) => {
    const d = h('dialog', { onclose: () => { res(d.returnValue === 'y'); d.remove(); } }, h('p', {}, text),
      h('div', { class: 'row' }, btn(no, () => d.close('n'), 'primary'), btn(yes, () => d.close('y'))));
    document.body.append(d); d.showModal();
  });
}
