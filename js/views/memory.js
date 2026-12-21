// The four memory tasks. Each one draws into "box" and calls done(value) at the end.
// clean(fn) registers what has to stop when the person leaves the page.
import { h, btn } from '../ui.js';
import { t } from '../i18n.js';
import { WORDS } from '../items/extra.js';

const rnd = (n) => Math.floor(Math.random() * n);
const digits = (n) => { const a = []; while (a.length < n) { const d = rnd(10); if (d !== a.at(-1) && d !== a.at(-2)) a.push(d); } return a; };
const blocks = (n) => { const a = [...Array(9).keys()]; for (let i = 8; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
// irregular board of nine squares, positions in percent
const BOARD = [[10, 8], [46, 2], [80, 14], [28, 32], [62, 36], [4, 58], [42, 62], [84, 60], [20, 82]];

export function memoryTask(it, lang, box, done, clean) {
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  clean(() => { timers.forEach(clearTimeout); timers = []; });
  const intro = (k, begin) => box.replaceChildren(h('p', { class: 'ask' }, t(`mem.${k}.ask`)), h('p', { class: 'premise' }, t(`mem.${k}.how`)), h('div', {}, btn(t('run.begin'), begin, 'primary')));

  if (it.kind === 'wordshow') {
    intro('words', () => {
      const big = h('p', { class: 'flash', 'aria-live': 'assertive' }); box.replaceChildren(big);
      WORDS[lang].forEach((w, i) => { later(() => { big.textContent = w; }, 600 + i * 2000); later(() => { big.textContent = ''; }, 600 + i * 2000 + 1700); });
      later(() => done(1), 600 + WORDS[lang].length * 2000);
    });
    return;
  }
  if (it.kind === 'wordrecall') {
    intro('recall', () => {
      const list = [], ul = h('ul', { class: 'ideas' }), time = h('span', { class: 'time mono' }), end = Date.now() + it.seconds * 1000;
      const inp = h('input', { class: 'input', id: 'recall', type: 'text', maxlength: '30', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', placeholder: t('mem.word'), 'aria-label': t('mem.word'), onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); put(); } } });
      const put = () => { for (const w of inp.value.split(/[\s,;]+/).filter(Boolean)) if (list.length < 30) { list.push(w); ul.append(h('li', {}, w)); } inp.value = ''; inp.focus(); };
      const finish = () => { put(); clearInterval(id); done(list); };
      const tick = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) finish(); };
      const id = setInterval(tick, 250); clean(() => clearInterval(id));
      box.replaceChildren(h('div', { class: 'row' }, time), h('p', { class: 'ask' }, t('mem.recall.ask')), h('div', { class: 'row' }, inp, btn(t('mod.add'), put)), ul, h('div', {}, btn(t('mod.done'), finish, 'primary')));
      tick(); inp.focus();
    });
    return;
  }

  // ---- span tasks: practice first, then two trials per length, stop after two misses
  const isDigits = it.kind === 'digits';
  let len = it.from, trial = 0, hits = 0, span = 0, practice = true;
  const status = (x) => h('p', { class: 'mute' }, x);
  const after = (ok) => {
    if (practice) {
      practice = false;
      box.replaceChildren(h('p', { class: 'ask' }, t(ok ? 'mem.practiceOk' : 'mem.practiceNo')), !ok && h('p', { class: 'premise' }, t(`mem.${it.id}.how`)), h('div', {}, btn(t('mem.real'), run, 'primary')));
      box.querySelector('button').focus(); return;
    }
    if (ok) { hits++; span = len; }
    if (++trial === 2) { if (!hits || len === it.to) { done(span); return; } len++; trial = 0; hits = 0; }
    run();
  };
  function run() {
    const n = practice ? 2 : len, seq = isDigits ? digits(n) : blocks(n), want = it.back ? seq.slice().reverse() : seq;
    if (isDigits) {
      const big = h('p', { class: 'flash', 'aria-live': 'assertive' }); box.replaceChildren(status(t('mem.watch', { n })), big);
      seq.forEach((d, i) => { later(() => { big.textContent = d; }, 700 + i * 1000); later(() => { big.textContent = ''; }, 700 + i * 1000 + 800); });
      later(() => {
        const inp = h('input', { class: 'input num wide', id: 'span', type: 'text', inputmode: 'numeric', maxlength: String(3 * n), autocomplete: 'off', 'aria-label': t(it.back ? 'mem.typeBack' : 'mem.type'), onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } } });
        let sent = false; const check = () => { const v = inp.value.replace(/\D/g, ''); if (!v || sent) return; sent = true; after(v === want.join('')); };
        box.replaceChildren(h('p', { class: 'ask' }, t(it.back ? 'mem.typeBack' : 'mem.type')), h('div', { class: 'row' }, inp, btn(t('run.next'), check, 'primary'), btn(t('mem.unknown'), () => { if (!sent) { sent = true; after(false); } }, 'quiet')));
        inp.focus();
      }, 700 + n * 1000);
      return;
    }
    const got = [], cells = BOARD.map(([x, y], i) => { const b = h('button', { type: 'button', class: 'blk', disabled: true, 'aria-label': t('mem.block', { n: i + 1 }), onclick: () => press(i) }); b.style.left = `${x}%`; b.style.top = `${y}%`; return b; });
    const msg = status(t('mem.watchBlocks', { n })), flash = (i, ms) => { cells[i].classList.add('on'); later(() => cells[i].classList.remove('on'), ms); };
    const press = (i) => { if (got.length >= n || got.includes(i)) return; got.push(i); flash(i, 180); if (got.length === n) { cells.forEach((c) => { c.disabled = true; }); later(() => after(got.join() === want.join()), 350); } };
    box.replaceChildren(msg, h('div', { class: 'board' }, cells));
    seq.forEach((b, i) => later(() => flash(b, 700), 900 + i * 1000));
    later(() => { msg.textContent = t('mem.repeat'); cells.forEach((c) => { c.disabled = false; }); }, 900 + n * 1000);
  }
  intro(it.id, run);
}
