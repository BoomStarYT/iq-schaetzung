import { h, btn, progress, dots, ask, say } from '../ui.js';
import { t, getLang } from '../i18n.js';
import { S, save, reset, markDone, nextPart, seenTasks, markSeen } from '../state.js';
import { sections, warmup, secondsFor, SECONDS, makeForm, seenKey } from '../battery.js';
import { itemView } from '../item-view.js';
import { evaluate } from '../evaluate.js';
import { count } from '../count.js';

const LENGTH = { short: 'kurz', full: 'voll' };   // names in the visitor statistics
let stop = () => {};
export const leave = () => stop();
function keys(fn) { document.addEventListener('keydown', fn); const old = stop; stop = () => { document.removeEventListener('keydown', fn); old(); stop = () => {}; }; }
const digit = (e) => (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target instanceof HTMLInputElement) ? Number(e.key) - 1 : -1);
const isNext = (e) => e.key === 'Enter' && !(e.target instanceof HTMLButtonElement && !e.target.classList.contains('opt')) && !(e.target instanceof HTMLAnchorElement);

function introScreen({ over, type, info, begin, extra }) {
  return h('div', { class: 'wrap' }, h('div', { class: 'intro' }, h('p', { class: 'mono mute' }, over), h('h1', { class: 'small', tabindex: '-1' }, t(`types.${type}`)), h('p', { class: 'lead' }, t(`how.${type}.ask`)),
    h('ol', { class: 'how' }, t(`how.${type}.steps`).map((s) => h('li', {}, h('span', {}, s)))), info && h('p', { class: 'mute' }, info), h('div', { class: 'row' }, btn(t('run.begin'), begin, 'primary'), extra)));
}

// ---- warm-up: untimed, with solutions, never scored -----------------------
export function warmupView(go) {
  const secs = warmup(getLang()), root = h('div'); let s = 0, i = -1;
  const target = () => (S.person.age && S.person.native && !S.result ? 'test' : 'setup');
  const draw = () => {
    stop();
    if (s >= secs.length) { go(target()); return; }
    const { type, items } = secs[s];
    const over = `${t('run.warm')}, ${t('run.step', { a: s + 1, b: secs.length })}`;
    if (i < 0) {
      root.replaceChildren(introScreen({ over, type, begin: () => { i = 0; draw(); }, extra: btn(t('choose.direct'), () => go(target()), 'quiet') }));
    } else {
      const it = items[i]; let checked = false;
      const note = h('p', { class: 'feedback', role: 'status' });
      const next = btn(t('run.check'), () => step(), 'primary', { disabled: true });
      const v = itemView(it, (x) => { if (!checked) next.disabled = x === null; }, () => step());
      const step = () => {
        if (!checked) {
          if (v.value === null) return;
          checked = true; v.reveal(); next.textContent = t('run.next'); next.disabled = false;
          const right = v.isRight();
          note.replaceChildren(h('b', {}, right ? t('run.right') : it.type === 'series' ? t('run.wrongNum', { k: it.key }) : t('run.wrong', { k: it.key + 1 })), ` ${t(`why.${it.id}`)}`);
          next.focus();
        } else { i++; if (i >= items.length) { s++; i = -1; } draw(); }
      };
      root.replaceChildren(h('div', { class: 'bar' }, h('div', { class: 'wrap' }, h('span', {}, over), btn(t('choose.direct'), () => go(target()), 'quiet')), progress((s + i / items.length) / secs.length)),
        h('div', { class: 'wrap' }, v.el, h('div', { class: 'foot' }, note, next)));
      keys((e) => { const d = digit(e); if (d >= 0 && !checked) v.choose(d); else if (isNext(e)) { e.preventDefault(); step(); } });
      v.focus();
    }
    window.scrollTo(0, 0); root.querySelector('h1')?.focus({ preventScroll: true });
  };
  draw();
  return root;
}

// ---- the test itself -------------------------------------------------------
export function testView(go) {
  if (S.result) { go('result'); return h('div'); }
  if (!S.person.age || !S.person.native) { go('setup'); return h('div'); }
  const lang = S.person.testLang || getLang(), root = h('div');
  if (!S.run) { S.form = makeForm(S.mode, lang, seenTasks()); S.run = { s: 0, i: 0, open: false, left: null, help: false, answers: [] }; count(`test-start-${LENGTH[S.mode]}`); }
  const secs = sections(S.mode, lang, S.form);
  const R = S.run;
  let kept = null;
  // the clock stops while the question is open, and the task is hidden so that nobody gains time
  const quit = async () => {
    stop(); root.classList.add('covered');
    const yes = await ask(t('run.quitQ'), t('run.quitY'), t('run.quitN'));
    root.classList.remove('covered');
    if (!root.isConnected) return;
    if (yes) { const p = S.person; reset(); S.person = p; save(); go('home'); } else draw();
  };
  const draw = () => {
    stop();
    if (R.s >= secs.length) { S.result = evaluate(S); markDone(); save(); count(`test-fertig-${LENGTH[S.mode]}`); go(nextPart()); return; }
    const { type, items } = secs[R.s];
    if (!R.open) {
      root.replaceChildren(introScreen({ over: t('run.step', { a: R.s + 1, b: secs.length }), type, info: `${t('run.count', { n: items.length })}, ${t('run.perItem', { s: Math.max(SECONDS[type], ...items.map(secondsFor)) })}. ${t('run.pause')}`, begin: () => { R.open = true; R.left = null; save(); draw(); }, extra: btn(t('run.quit'), quit, 'quiet') }));
    } else {
      const it = items[R.i], total = secondsFor(it); let left = R.left ?? total, done = false;
      markSeen(seenKey(it, lang));
      const time = h('span', { class: 'time' }), clock = progress(left / total, 'clock');
      const next = btn(t('run.next'), () => finish(), 'primary', { disabled: true });
      const v = itemView(it, (x) => { next.disabled = x === null; }, () => finish());
      const finish = (how) => {
        if (done || (!how && v.value === null)) return;
        done = true;
        const answered = v.value !== null && how !== 'skipped';   // a chosen answer counts even if time ran out
        R.answers.push({ id: it.id, type, a: it.a, b: it.b, c: it.c, ok: answered && v.isRight(), sec: total - left, ...(R.help ? { help: true } : {}), ...(!answered && how ? { [how]: true } : {}) });
        R.i++; R.left = null; R.help = false; if (R.i >= items.length) { R.s++; R.i = 0; R.open = false; }
        save(); draw();
      };
      const show = () => { time.textContent = `${left}`; time.classList.toggle('low', left <= 10); clock.firstChild.style.width = `${(100 * left) / total}%`; if (left === 10) say(t('run.left', { s: 10 })); };
      show();
      const end = Date.now() + left * 1000;
      const timer = setInterval(() => { left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); R.left = left; save(); show(); if (left <= 0) finish('timeout'); }, 250);
      // explanation on request: the clock keeps running, and a solved task then counts half
      const text = typeof it.hint === 'string' ? it.hint : it.hint[lang], note = h('div', { class: 'explain', role: 'status', hidden: true });
      const explain = btn(t('run.explain'), () => open(), '', { 'aria-describedby': 'explain-cost' }), cost = h('span', { class: 'small mute', id: 'explain-cost' }, t('run.explainCost'));
      const open = () => { R.help = true; save(); note.hidden = false; note.replaceChildren(h('p', {}, it.type === 'vocabulary' ? `${t('run.example')} ${text}` : text), h('p', { class: 'small mute' }, t('run.explained'))); explain.remove(); cost.remove(); };
      v.el.append(note); if (R.help) open();
      const before = secs.slice(0, R.s).reduce((n, x) => n + x.items.length, 0), all = secs.reduce((n, x) => n + x.items.length, 0);
      root.replaceChildren(h('div', { class: 'bar' }, h('div', { class: 'wrap' }, h('span', {}, t(`types.${type}`)), h('span', { class: 'mute' }, t('run.of', { a: R.i + 1, b: items.length })), h('span', { class: 'sr' }, t('run.left', { s: total })), time), dots(before + R.i, all), clock),
        h('div', { class: 'wrap' }, v.el, h('div', { class: 'foot' }, btn(t('run.quit'), (e) => { if (e.detail > 1) return; kept = v.value; quit(); }, 'quiet'), R.help ? null : h('span', { class: 'explainbtn' }, cost, explain), btn(t('run.skip'), (e) => { if (e.detail < 2) finish('skipped'); }), next)));
      keys((e) => { if (document.querySelector('dialog[open]')) return; const d = digit(e); if (d >= 0) v.choose(d); else if (isNext(e)) { e.preventDefault(); finish(); } });
      const old = stop; stop = () => { clearInterval(timer); old(); };
      if (kept !== null && it.type !== 'series') v.choose(kept);
      kept = null;
      v.focus();
    }
    window.scrollTo(0, 0); root.querySelector('h1')?.focus({ preventScroll: true });
  };
  draw();
  return root;
}
