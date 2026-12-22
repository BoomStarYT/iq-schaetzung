import { h, btn, dots } from '../ui.js';
import { t, getLang } from '../i18n.js';
import { S, save, nextPart, nextSet, usedSet } from '../state.js';
import { moduleSet, setCount, triadExample, MOD_MIN } from '../items/profiles.js';
import { TEXTS, WORDS } from '../items/extra.js';
import { shuffle } from '../items/draw.js';
import { memoryTask } from './memory.js';
import { moduleResult, ideaList } from '../evaluate.js';

let stop = () => {};
export const leaveModule = () => stop();

// new order every time: neighbours of the same kind are mixed, and so are the answers of a question
function mixed(items) {
  const out = [];
  for (let i = 0; i < items.length;) {
    let j = i; while (j < items.length && items[j].kind === items[i].kind) j++;
    const run = items.slice(i, j); out.push(...(['likert', 'mc', 'triad'].includes(items[i].kind) ? shuffle(run, Math.random) : run)); i = j;
  }
  return out.map((it) => (it.points ? { ...it, order: shuffle([...it.points.keys()], Math.random) } : it));
}
export function moduleView(m, go) {
  const lang = getLang(), k = S.mods[m] || S.sets[m] === undefined ? nextSet(m, setCount(m)) : S.sets[m], set = moduleSet(m, k);
  const all = mixed(set.items || set.parts.flatMap((p) => p.items)), res = {}, root = h('div'); let i = -1;
  const left = S.queue.filter((x) => x !== m).length, short = t(`modules.${m}.short`), label = short ? `${short}, ${t(`modules.${m}.name`)}` : t(`modules.${m}.name`);
  const top = () => { window.scrollTo(0, 0); root.querySelector('h1')?.focus({ preventScroll: true }); };
  const done = () => { stop(); S.mods[m] = moduleResult(m, res, lang, Number(S.person.age) || 30, k); save(); go(nextPart(m)); };
  const go1 = (d) => { stop(); i += d; if (i >= all.length) done(); else draw(); };
  const onKeys = (fn) => { document.addEventListener('keydown', fn); const old = stop; stop = () => { document.removeEventListener('keydown', fn); old(); stop = () => {}; }; };
  const draw = () => {
    if (i < 0) {
      root.replaceChildren(h('div', { class: 'wrap' }, h('div', { class: 'intro' }, h('p', { class: 'mono mute' }, left ? t('mod.more', { n: left }) : t('res.minutes', { m: MOD_MIN[m] })), h('h1', { class: 'small', tabindex: '-1' }, t(`modules.${m}.name`)), h('p', { class: 'lead' }, t(`modules.${m}.text`)), h('p', {}, t(m === 'mem' ? 'mod.memTip' : m === 'read' ? 'mod.readTip' : m === 'moral' ? 'mod.moralTip' : 'mod.honest')),
        h('div', { class: 'row' }, btn(t('mod.begin'), () => { S.sets[m] = k; usedSet(m, k); save(); go1(1); }, 'primary'), btn(t(left ? 'run.skip' : 'run.quit'), (e) => { if (e.detail < 2) go(nextPart(m)); }, 'quiet')))));
      top(); return;
    }
    const it = all[i];
    const bar = () => h('div', { class: 'bar' }, h('div', { class: 'wrap' }, h('span', {}, label), h('span', { class: 'mute' }, t('run.of', { a: i + 1, b: all.length }))), dots(i, all.length));
    const quit = () => btn(t('run.quit'), () => { S.queue = []; save(); go('result'); }, 'quiet');
    if (m === 'mem') {
      const box = h('div', { class: 'task mem' });
      root.replaceChildren(bar(), h('div', { class: 'wrap' }, box, h('div', { class: 'foot' }, quit())));
      memoryTask(it, WORDS[set.words ?? 0][lang], box, (v) => { res[it.id] = v; go1(1); }, (fn) => { const old = stop; stop = () => { fn(); old(); stop = () => {}; }; });
      window.scrollTo(0, 0); return;
    }
    const story = (n) => { const x = TEXTS[n][lang]; return h('article', { class: 'story' }, h('h2', {}, x.title), x.body.map((p) => h('p', {}, p))); };
    if (it.kind === 'read') {
      const from = Date.now();
      const read = btn(t('mod.readDone'), () => { res[it.id] = (Date.now() - from) / 1000; go1(1); }, 'primary');
      root.replaceChildren(bar(), h('div', { class: 'wrap' }, h('div', { class: 'task' }, h('p', { class: 'mute' }, t('mod.readHow')), story(it.text)), h('div', { class: 'foot' }, quit(), read)));
      window.scrollTo(0, 0); return;
    }
    const next = btn(i === all.length - 1 ? t('mod.done') : t('run.next'), () => go1(1), 'primary', { disabled: res[it.id] === undefined });
    let body, focus;
    const list = (labels, cls, optCls, value, auto) => {
      const bs = labels.map((l, k) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(res[it.id] === value(k)), class: `opt ${optCls}`, onclick: () => pick(k) }, h('span', { class: 'k', 'aria-hidden': 'true' }, k + 1), h('span', {}, l)));
      const pick = (k) => { if (!bs[k]) return; res[it.id] = value(k); bs.forEach((b, j) => b.setAttribute('aria-checked', String(j === k))); next.disabled = false; if (auto) { const at = i; setTimeout(() => i === at && root.isConnected && go1(1), 220); } };
      onKeys((e) => { if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) pick(Number(e.key) - 1); else if (e.key === 'Enter' && !next.disabled && (!(e.target instanceof HTMLButtonElement) || e.target.classList.contains('opt'))) { e.preventDefault(); go1(1); } });
      return h('div', { class: cls, role: 'radiogroup', 'aria-labelledby': 'q' }, bs);
    };
    if (it.kind === 'likert') body = [h('p', { class: 'ask' }, t('mod.likertAsk')), h('p', { class: 'stem', id: 'q' }, it.stem[lang]), list(t('mod.scale'), 'scale', '', (k) => k + 1, true)];
    else if (it.kind === 'mc') body = [h('p', { class: 'ask', id: 'q' }, it.stem[lang]), list(it.order.map((n) => it.options[n][lang]), 'texts', 'text', (k) => it.order[k], false)];
    else if (it.kind === 'readq') body = [h('div', { class: 'readsplit' }, story(it.text), h('div', { class: 'stack' }, h('p', { class: 'ask', id: 'q' }, it.stem[lang]), list(it.order.map((n) => it.options[n][lang]), 'texts', 'text', (k) => it.order[k], false)))];
    else if (it.kind === 'triad') {
      const ex = triadExample[lang];
      const inp = h('input', { class: 'input', id: 'word', type: 'text', maxlength: '30', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', 'aria-label': t('mod.answer'), placeholder: t('mod.answer'), oninput: () => { res[it.id] = inp.value; next.disabled = !inp.value.trim(); }, onkeydown: (e) => { if (e.key === 'Enter' && inp.value.trim()) { e.preventDefault(); go1(1); } } });
      inp.value = res[it.id] || ''; next.disabled = !inp.value; focus = inp;
      body = [h('p', { class: 'ask' }, t('mod.triadAsk')), h('p', { class: 'mute' }, t('mod.triadHow', { w: ex.words.join(', '), a: ex.answer })), h('p', { class: 'seq' }, it.words[lang].map((w) => h('span', {}, w))), inp];
    } else {
      const object = it.object[lang], ul = h('ul', { class: 'ideas' }), n = h('span', { class: 'mute' }), time = h('span', { class: 'time mono' });
      const ideas = (res[it.id] ??= []);
      const show = () => { ul.replaceChildren(...ideas.map((x) => h('li', {}, x))); n.textContent = t('mod.ideas', { n: ideaList(ideas, object).length }); };
      const put = () => { const v = inp.value.trim(); if (v && ideas.length < 80) { ideas.push(v.slice(0, 80)); show(); } inp.value = ''; inp.focus(); };
      const inp = h('input', { class: 'input', id: 'idea', type: 'text', maxlength: '80', autocomplete: 'off', 'aria-label': t('mod.idea'), placeholder: t('mod.idea'), onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); put(); } } });
      const end = Date.now() + it.seconds * 1000;
      const tick = () => { const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); time.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; if (!left) { put(); go1(1); } };
      const id = setInterval(tick, 250), old = stop; stop = () => { clearInterval(id); old(); stop = () => {}; };
      tick(); show(); next.disabled = false; focus = inp;
      body = [h('div', { class: 'row' }, time, n), h('p', { class: 'stem' }, t('mod.usesAsk', { o: it.phrase[lang] })), h('p', { class: 'mute' }, t('mod.usesHow')), h('div', { class: 'row' }, inp, btn(t('mod.add'), put)), ul];
    }
    root.replaceChildren(bar(),
      h('div', { class: 'wrap' }, h('div', { class: 'task' }, body), h('div', { class: 'foot' }, quit(), it.kind === 'triad' && btn(t('run.skip'), () => { res[it.id] = ''; go1(1); }), next)));
    window.scrollTo(0, 0); focus?.focus({ preventScroll: true });
  };
  draw();
  return root;
}
