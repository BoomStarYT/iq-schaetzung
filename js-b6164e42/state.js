// Everything lives in sessionStorage of this tab: it survives a reload and is gone when
// the tab is closed. None of it is sent anywhere unless the person asks for an e-mail.
const KEY = 'iq-run', DONE = 'iq-done';
const fresh = () => ({ person: { age: '', sex: '', country: '', native: '', again: '' }, mode: 'full', run: null, result: null, mods: {}, queue: [], form: null, sets: {} });
export const S = fresh();
// the storage is looked up inside the try: some browsers throw as soon as it is touched
const read = (name, k) => { try { return window[name].getItem(k); } catch { return null; } };
const OLD = { aq: 'cope', cq: 'crea' };   // names before December 2026
export function load() { try { const v = JSON.parse(read('sessionStorage', KEY)); if (v && v.person) { Object.assign(S, v); S.queue = (Array.isArray(S.queue) ? S.queue : []).map((m) => OLD[m] || m); } } catch { /* start fresh */ } }
export function save() { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage blocked */ } }
export function reset() { Object.assign(S, fresh()); try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } }
// parts chosen before the test come one after the other, then the result
// (a part stays in the list until it is finished or skipped, so browser back loses nothing)
export const nextPart = (cur) => { S.queue = S.queue.filter((x) => x !== cur); save(); return S.queue[0] || 'result'; };
export const doneBefore = () => read('localStorage', DONE) === '1';
export const markDone = () => { try { localStorage.setItem(DONE, '1'); } catch { /* storage blocked */ } };
// Only the numbers of tasks seen so far, so that the next test can bring new ones. The one
// seen last stands at the end of the list.
const list = (k) => { try { const v = JSON.parse(read('localStorage', k)); return v && typeof v === 'object' ? v : null; } catch { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
export const seenTasks = () => { const v = list('iq-seen'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; };
export const markSeen = (key) => { const v = seenTasks(); if (v.at(-1) !== key) put('iq-seen', [...v.filter((x) => x !== key), key]); };
export const nextSet = (m, n) => { const k = list('iq-sets')?.[m]; return Number.isInteger(k) ? (k + 1) % n : 0; };
export const usedSet = (m, k) => put('iq-sets', { ...(list('iq-sets') || {}), [m]: k });
export const getPref = () => read('localStorage', 'iq-lang');
export const setPref = (l) => { try { localStorage.setItem('iq-lang', l); } catch { /* storage blocked */ } };
