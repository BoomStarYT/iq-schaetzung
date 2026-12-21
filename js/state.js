// Everything lives in sessionStorage of this tab: it survives a reload and is gone when
// the tab is closed. Nothing is sent anywhere unless the person asks for an e-mail.
const KEY = 'iq-run', DONE = 'iq-done';
const fresh = () => ({ person: { age: '', sex: '', country: '', native: '', again: '' }, mode: 'full', run: null, result: null, mods: {}, queue: [] });
export const S = fresh();
const read = (st, k) => { try { return st.getItem(k); } catch { return null; } };
export function load() { try { const v = JSON.parse(read(sessionStorage, KEY)); if (v && v.person) Object.assign(S, v); } catch { /* start fresh */ } }
export function save() { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage blocked */ } }
export function reset() { Object.assign(S, fresh()); try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } }
// parts chosen before the test come one after the other, then the result
// (a part stays in the list until it is finished or skipped, so browser back loses nothing)
export const nextPart = (cur) => { S.queue = S.queue.filter((x) => x !== cur); save(); return S.queue[0] || 'result'; };
export const doneBefore = () => read(localStorage, DONE) === '1';
export const markDone = () => { try { localStorage.setItem(DONE, '1'); } catch { /* storage blocked */ } };
export const getPref = () => read(localStorage, 'iq-lang');
export const setPref = (l) => { try { localStorage.setItem('iq-lang', l); } catch { /* storage blocked */ } };
