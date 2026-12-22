import { h, btn, fit, link } from '../ui.js';
import { t, getLang, facetText, partName } from '../i18n.js';
import { MODULES, MOD_MIN } from '../items/profiles.js';
import { S, save, reset } from '../state.js';
import { DOMAINS, TYPES, SEX, sexMean } from '../norms.js';
import { showIq, showBand, rank } from '../scoring.js';
import { ORDER } from '../battery.js';
import { bell, range, ages } from '../charts.js';
import { makePdf, mailBody } from '../report.js';
import { saveFile } from '../save-file.js';
import { mailForm } from '../mail.js';
import { evaluate } from '../evaluate.js';

const meter = (label, v, right) => { const i = h('i'); i.style.width = `${v}%`; return h('div', { class: 'meter' }, h('div', {}, h('span', {}, label), h('span', {}, right ?? `${v}`)), h('div', { class: 'track' }, i)); };

export function resultView(go) {
  // results saved by an older version of the page are calculated again
  if (S.result && S.run && (S.result.total.max === undefined || Object.values(S.result.types).some((x) => x.marks === undefined))) { S.result = evaluate(S); save(); }
  const r = S.result;
  if (!r) return h('div', { class: 'wrap' }, h('section', { class: 'stack' }, h('h1', { class: 'small', tabindex: '-1' }, t('res.title')), h('p', {}, t('res.none')), h('div', { class: 'row' }, btn(t('home.start'), () => go('setup'), 'primary'))));
  const p = S.person, age = Number(p.age), T = r.total, dom = DOMAINS.filter((d) => r.domains[d]);
  const sorted = dom.filter((d) => r.counted.includes(d)).sort((a, b) => r.domains[b].iq - r.domains[a].iq), hi = sorted[0], lo = sorted.at(-1);
  // only name a strength when the gap is larger than the measurement error of the difference
  const gap = r.domains[hi].iq - r.domains[lo].iq, peak = gap > 1.645 * Math.hypot(r.domains[hi].sem, r.domains[lo].sem);
  // whole percent only: the estimate is not exact enough for decimals
  const whole = (iq) => Math.max(1, Math.min(99, Math.round(rank(iq).below))), pct = whole(T.iq), side = T.iq >= 100 ? 100 - pct : pct;
  const sexed = p.sex === 'm' || p.sex === 'f';
  const main = T.capped ? h('p', { class: 'lead' }, t(T.capped === 'high' ? 'res.capHigh' : 'res.capLow', { v: showIq(T), a: T.lo, b: T.hi }))
    : [h('p', { class: 'lead' }, t('res.main', { a: T.lo, b: T.hi })), h('p', {}, t('res.pct', { p: pct, a: whole(T.lo), b: whole(T.hi) }))];
  const pts = (d, s) => Math.round(100 + 15 * d * s);
  const again = async () => { const q = { ...S.person }; reset(); S.person = { ...q, again: 'y' }; save(); go('setup'); };

  return h('div', { class: 'wrap' },
    h('section', {}, h('h1', { class: 'small', tabindex: '-1' }, t('res.title')),
      r.notes[0] === 'invalid' && h('p', { class: 'lead err' }, t('res.note.invalid')),
      h('div', { class: 'iqhead' }, h('div', { class: 'stack' }, h('p', { class: 'mute' }, t('res.iq')), h('p', { class: `iqnum${r.notes[0] === 'invalid' ? ' weak' : ''}` }, T.capped ? (T.capped === 'high' ? `${T.max}+` : `<${T.min}`) : T.iq), h('p', { class: 'big top' }, t(T.iq >= 100 ? 'home.top' : 'home.bottom', { p: side })), !T.capped && h('p', { class: 'big' }, `${T.lo}–${T.hi}`), !T.capped && h('p', { class: 'mute' }, t('res.band'))),
        h('div', { class: 'stack' }, fit(bell(T)), main, h('p', { class: 'small mute' }, t('res.crowd'))))),
    h('section', {}, h('div', { class: 'head' }, h('h2', {}, t('res.areas')), h('p', { class: 'lead' }, peak ? t('res.profile.peak', { a: t(`domains.${hi}`), b: t(`domains.${lo}`) }) : t('res.profile.flat'))),
      h('div', { class: 'stack' }, h('p', { class: 'legend' }, h('span', {}, h('i'), `${t('res.you')}, ${t('res.band')}`), h('span', {}, h('i', { class: 'a' }), sexed ? `${t(p.sex === 'm' ? 'res.grpM' : 'res.grpF')}, ${t('res.grpAge').replace(/^Ø |^Avg\. of /, '')}` : t('res.grpAge'))),
        h('div', { class: 'dom' }, dom.map((d) => h('div', {}, h('div', {}, h('h3', {}, t(`domains.${d}`)), h('p', { class: 'small mute' }, r.counted.includes(d) ? t(`domainText.${d}`) : t('res.notCounted'))), fit(range(r.domains[d], sexMean(d, p.sex))), h('p', { class: 'v' }, showIq(r.domains[d]), h('small', {}, r.domains[d].capped ? '' : showBand(r.domains[d])))))))),
    allValues(r, dom),
    h('section', {}, h('div', { class: 'head' }, h('h2', {}, t('res.compare')), h('p', { class: 'lead' }, t('res.compareLead'))),
      h('div', { class: 'stack' }, h('p', { class: 'legend' }, h('span', {}, h('i', { class: 'l1' }), t('domains.fluid')), h('span', {}, h('i', { class: 'l2' }), t('domains.crystal'))), h('p', { class: 'small mute' }, t('res.lvl')), fit(ages(age, r.domains)))),
    h('section', {}, h('div', { class: 'head' }, h('h2', {}, t('res.sexT')), h('p', { class: 'lead' }, t('res.sexLead'))),
      h('div', { class: 'stack' }, h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, t('res.sexCols').map((c, i) => h('th', { class: i ? 'n' : '' , scope: 'col' }, c)))),
        h('tbody', {}, Object.entries(SEX).map(([k, { d }]) => { const D = DOMAINS.find((x) => TYPES[x].includes(k)); return h('tr', {}, h('td', {}, t(`types.${k}`)), h('td', { class: 'n' }, pts(d, -0.5)), h('td', { class: 'n' }, pts(d, 0.5)), h('td', { class: 'n' }, r.domains[D] ? showIq(r.domains[D]) : '')); })))), h('p', { class: 'small mute' }, t('res.sexNote'), ' ', link(t('home.methodLink'), '#method')))),
    h('section', {}, h('div', { class: 'head' }, h('h2', {}, t('res.extra')), h('p', { class: 'lead' }, t('res.extraLead'))),
      h('div', { class: 'mods' }, MODULES.map((m) => { const v = S.mods[m], short = t(`modules.${m}.short`); return h('div', { class: 'card' },
        (short || (v && v.total !== null)) && h('div', { class: 'row' }, short && h('span', { class: 'big' }, short), v && v.total !== null && h('span', { class: `big${short ? ' mute' : ''}` }, `${v.total}`)),
        h('div', {}, h('h3', {}, t(`modules.${m}.name`)), h('p', { class: 'mute' }, t(`modules.${m}.text`))),
        v && v.facets.map((f) => meter(t(`parts.${f.id}`), f.v, m === 'mem' || m === 'read' ? facetText(f) : undefined)),
        v && ['mem', 'read', 'moral'].includes(m) && h('p', { class: 'small' }, t(`res.${m}Note`), v.wpm ? ` ${t('res.wpm', { n: v.wpm })}` : ''),
        v && m === 'crea' && h('p', { class: 'small' }, t('res.uses', { n: v.facets[0].n })),
        h('div', { class: 'row' }, btn(v ? t('res.redo') : t('res.startMod'), () => { S.queue = []; save(); go(m); }), h('span', { class: 'mute small' }, t('res.minutes', { m: MOD_MIN[m] })))); }))),
    h('section', { id: 'save' }, h('div', { class: 'head' }, h('h2', {}, t('res.save')), h('p', { class: 'lead' }, t('res.saveLead'))), saveBox()),
    h('section', {}, h('h2', {}, t('res.notes')), h('ul', { class: 'bullets' }, r.notes.map((n) => h('li', {}, t(`res.note.${n}`)))), h('div', { class: 'row' }, btn(t('res.again'), again), btn(t('res.del'), () => { reset(); save(); go('home'); }, 'quiet'))));
}

// every number in tables: total, areas, single tasks, extra profiles
function allValues(r, dom) {
  const val = (v) => (v.capped ? `${showIq(v)} (${t('res.outside', { n: v.raw })})` : `${v.iq}`);
  const head = (cols) => h('thead', {}, h('tr', {}, cols.map((c, i) => h('th', { class: i ? 'n' : '', scope: 'col' }, c))));
  const line = (name, v) => h('tr', {}, h('td', {}, name), h('td', { class: 'n' }, val(v)), h('td', { class: 'n' }, `${v.lo}–${v.hi}`), h('td', { class: 'n' }, Math.max(1, Math.min(99, v.pct))), h('td', { class: 'n' }, t('res.sem', { n: v.sem.toFixed(1).replace('.', getLang() === 'de' ? ',' : '.') })));
  const table = (...k) => h('div', { class: 'scroll' }, h('table', {}, k));
  return h('section', {}, h('div', { class: 'head' }, h('h2', {}, t('res.all')), h('p', { class: 'lead' }, t('res.allLead'))),
    table(head(t('res.allCols')), h('tbody', {}, line(t('res.allTotal'), r.total), dom.map((d) => line(t(`domains.${d}`) + (r.counted.includes(d) ? '' : ` (${t('res.notCounted')})`), r.domains[d])))),
    h('h3', {}, t('res.each')), h('p', { class: 'mute after' }, t('res.eachLead')),
    h('p', { class: 'legend after' }, ['r', ...(r.help ? ['h'] : []), 'w', 'o'].map((m) => h('span', {}, h('i', { class: `mk ${m}` }), t(`res.marks.${m}`)))),
    table(head(t('res.eachCols')), h('tbody', {}, ORDER.filter((x) => r.types[x]).map((x) => { const y = r.types[x]; return h('tr', {}, h('td', {}, t(`types.${x}`)), h('td', { class: 'n' }, h('span', { class: 'mks', role: 'img', 'aria-label': t('res.solved', { a: y.ok, b: y.n }) }, [...y.marks].map((m) => h('i', { class: `mk ${m}` })))), h('td', { class: 'n' }, `${y.ok} / ${y.n}`), h('td', { class: 'n' }, `${Math.round((100 * y.ok) / y.n)} %`), h('td', { class: 'n' }, t('res.secs', { n: Math.round(y.sec / y.n) }))); }))),
    h('h3', {}, t('res.prof')),
    table(h('tbody', {}, MODULES.flatMap((m) => { const v = S.mods[m]; return [h('tr', { class: 'top' }, h('td', {}, partName(m)), h('td', { class: 'n' }, !v ? t('res.profNone') : v.total === null ? '' : `${v.total} / 100`)), ...(v ? v.facets.map((f) => h('tr', { class: 'sub' }, h('td', {}, t(`parts.${f.id}`)), h('td', { class: 'n' }, facetText(f)))) : [])]; }))));
}

function saveBox() {
  const err = h('p', { class: 'err', role: 'alert' });
  const pdf = btn(t('res.pdf'), async () => {
    err.textContent = ''; pdf.disabled = true; pdf.textContent = t('res.making');
    try { await saveFile(getLang() === 'de' ? 'IQ-Schaetzung.pdf' : 'IQ-Estimate.pdf', await makePdf(S)); } catch { err.textContent = t('res.pdfErr'); }
    pdf.disabled = false; pdf.textContent = t('res.pdf');
  }, 'primary');
  return h('div', { class: 'stack' }, h('div', { class: 'card stack' }, h('h3', {}, t('res.mail')), mailForm(S, () => mailBody(S))), h('div', { class: 'card stack' }, h('h3', {}, 'PDF'), h('div', {}, pdf), err));
}
