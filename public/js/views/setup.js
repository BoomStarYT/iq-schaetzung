import { h, btn } from '../ui.js';
import { t, getLang } from '../i18n.js';
import { S, save, doneBefore } from '../state.js';
import { AGE_MIN, AGE_MAX } from '../norms.js';
import { MODULES, MOD_MIN, partsMin, range } from '../items/profiles.js';
import { count } from './home.js';

const ISO = 'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR XK KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ');
export const countryName = (code) => { try { return new Intl.DisplayNames([getLang()], { type: 'region' }).of(code); } catch { return code; } };

export function setup(go) {
  const p = S.person, errs = {};
  if (!p.again && doneBefore()) p.again = 'y';
  const err = (k) => (errs[k] = h('p', { class: 'err', id: `err-${k}`, role: 'alert' }));
  const radios = (name, opts, cur, set) => h('fieldset', { class: 'field', 'aria-describedby': `err-${name}` }, h('legend', {}, t(`setup.${name}`)),
    h('div', { class: 'pills' }, opts.map(([v, label]) => h('label', {}, h('input', { type: 'radio', name, id: `${name}-${v}`, value: v, checked: cur === v, onchange: () => { set(v); errs[name].textContent = ''; save(); } }), h('span', {}, label)))), err(name));
  const yn = [['y', t('setup.yes')], ['n', t('setup.no')]];
  const age = h('input', { class: 'input num', id: 'age', type: 'text', inputmode: 'numeric', maxlength: '2', autocomplete: 'off', value: p.age, 'aria-describedby': 'age-hint err-age', oninput: () => { p.age = age.value.replace(/\D/g, ''); errs.age.textContent = ''; save(); } });
  const names = ISO.map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], getLang()));
  const country = h('select', { class: 'input', id: 'country', 'aria-describedby': 'country-hint', onchange: () => { p.country = country.value; save(); } }, h('option', { value: '' }, t('setup.countryNone')), names.map(([c, n]) => h('option', { value: c, selected: p.country === c }, n)));
  const native = radios('native', yn, p.native, (v) => { p.native = v; });
  native.append(h('p', { class: 'small mute' }, t('setup.nativeHint')));
  const again = radios('again', yn, p.again, (v) => { p.again = v; });
  again.append(h('p', { class: 'small mute' }, t('setup.againHint')));
  // optional parts that follow the IQ test in the same go
  const chosen = new Set(S.queue), sum = h('p', { class: 'sum', role: 'status' });
  const boxes = MODULES.map((m) => h('input', { type: 'checkbox', id: `part-${m}`, checked: chosen.has(m), onchange: (e) => { if (e.target.checked) chosen.add(m); else chosen.delete(m); keep(); } }));
  const keep = () => { S.queue = MODULES.filter((m) => chosen.has(m)); save(); sum.replaceChildren(h('b', {}, t('setup.total', { m: range(S.mode, S.queue) })), h('span', {}, S.queue.length ? t('setup.totalParts', { a: range(S.mode), n: S.queue.length, b: partsMin(S.queue) }) : t('setup.partsNone'))); };
  const every = (on) => { boxes.forEach((b, i) => { b.checked = on; if (on) chosen.add(MODULES[i]); else chosen.delete(MODULES[i]); }); keep(); };
  const parts = h('fieldset', { class: 'field' }, h('legend', {}, t('setup.parts')), h('p', { class: 'small mute' }, t('setup.partsHint')),
    h('div', { class: 'pills' }, boxes.map((b, i) => h('label', {}, b, h('span', {}, `${t(`modules.${MODULES[i]}.name`)}${t(`modules.${MODULES[i]}.short`) && ` (${t(`modules.${MODULES[i]}.short`)})`}, ${t('res.minutes', { m: MOD_MIN[MODULES[i]] })}`)))),
    h('div', { class: 'row' }, btn(t('setup.all'), () => every(true)), btn(t('setup.noneBtn'), () => every(false), 'quiet')));
  keep();
  const submit = (e) => {
    e.preventDefault();
    const a = Number(p.age), bad = [];
    if (!(a >= AGE_MIN && a <= AGE_MAX)) { errs.age.textContent = t('setup.ageErr', { a: AGE_MIN, b: AGE_MAX }); bad.push(age); }
    for (const k of ['sex', 'native', 'again']) if (!p[k]) { errs[k].textContent = t('setup.need'); bad.push(document.querySelector(`input[name="${k}"]`)); }
    if (bad.length) { bad[0].focus(); return; }
    p.testLang = getLang(); S.run = null; S.form = null; S.result = null; S.mods = {}; S.sets = {}; save(); go('ready');
  };
  return h('div', { class: 'wrap narrow' }, h('section', {}, h('div', { class: 'head' }, h('h1', { class: 'small', tabindex: '-1' }, t('setup.title')), h('p', { class: 'lead' }, t('setup.lead'))),
    window.innerWidth < 820 && h('p', { class: 'small mute' }, t('setup.small')),
    h('form', { class: 'form', novalidate: true, onsubmit: submit },
      radios('mode', ['short', 'full'].map((m) => [m, `${t(`home.${m}T`)}, ${t('home.items', { n: count(m) })}, ${t('home.minutes', { m: range(m) })}`]), S.mode, (v) => { S.mode = v; keep(); }),
      parts, sum,
      h('div', { class: 'head' }, h('h2', {}, t('setup.you')), h('p', {}, t('setup.youLead'))),
      h('div', { class: 'field' }, h('label', { for: 'age' }, t('setup.age')), age, h('p', { class: 'small mute', id: 'age-hint' }, t('setup.ageHint', { a: AGE_MIN, b: AGE_MAX })), err('age')),
      radios('sex', ['f', 'm', 'd', 'n'].map((v) => [v, t(`setup.sexO.${v}`)]), p.sex, (v) => { p.sex = v; }),
      h('div', { class: 'field' }, h('label', { for: 'country' }, t('setup.country')), country, h('p', { class: 'small mute', id: 'country-hint' }, t('setup.countryHint'))),
      native,
      again,
      h('div', {}, h('button', { class: 'btn primary', type: 'submit' }, t('setup.go'))))));
}

export function ready(go) {
  return h('div', { class: 'wrap narrow' }, h('section', { class: 'stack' }, h('h1', { class: 'small', tabindex: '-1' }, t('choose.title')), h('p', { class: 'lead' }, t('choose.lead')),
    h('p', { class: 'sum' }, h('b', {}, t('setup.total', { m: range(S.mode, S.queue) })), h('span', {}, [t(`home.${S.mode}T`), ...S.queue.map((m) => t(`modules.${m}.name`))].join(', '))),
    h('ul', { class: 'bullets' }, t('choose.rules').map((r) => h('li', {}, r))),
    h('div', { class: 'row' }, btn(t('choose.warm'), () => go('warmup'), 'primary'), btn(t('choose.direct'), () => go('test')))));
}
