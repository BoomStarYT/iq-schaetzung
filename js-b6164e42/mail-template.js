// The designed mail. One template for both ways: the browser copies it into the person's own
// mail service, the server (server/) sends it. Mail programs know no web fonts, no SVG and no
// style sheets, so every graphic is a table of coloured cells with the styles written inline.
import { LANGS } from './i18n.js';
import { normCdf, rank } from './scoring.js';

export const SITE = 'https://boomstaryt.github.io/iq-schaetzung/';
const TEXT = {
  de: { subject: 'Dein Ergebnis der IQ-Schätzung', thanks: 'Danke fürs Mitmachen!',
    intro: 'Danke, dass du unsere Website genutzt und dir die Zeit für den Test genommen hast. Hier ist dein Ergebnis auf einen Blick.',
    curve: 'So verteilen sich rechnerisch 200 Gleichaltrige. Weiss: tieferer Wert. Gelb: dein Wert. Die gelbe Linie zeigt den 90-%-Bereich.',
    high: 'oder höher', low: 'oder tiefer', areas: 'Deine Bereiche', areasHint: 'Schwarzer Strich: dein Wert. Gelb: 90-%-Bereich. Die Mitte der Leiste ist der Durchschnitt von 100.', off: 'zählt nicht zum Gesamtwert',
    tasks: 'Gelöste Aufgaben', extra: 'Deine Zusatzteile', extraHint: 'Skala von 0 bis 100, nicht mit dem IQ vergleichbar.',
    playT: 'Bitte mit einem Augenzwinkern lesen', play: 'Das hier ist ein spielerisches Schätzen und kein offizieller IQ-Test. Nicht alles daran stimmt zu 100 %.',
    points: ['Die Schwierigkeit der Aufgaben ist begründet geschätzt, aber noch nicht an vielen Menschen gemessen.', 'Schlaf, Ablenkung und Übung verändern das Ergebnis. Der Bereich sagt darum mehr aus als die einzelne Zahl.', 'Das Ergebnis ist keine Diagnose und sagt nichts über deinen Wert als Mensch. Einen offiziellen IQ-Wert bekommst du nur in einer Testung bei einer Fachperson.'],
    again: 'Zur Website', made: 'Erstellt mit der IQ-Schätzung', why: 'Du bekommst diese E-Mail, weil deine Adresse auf der Ergebnisseite eingegeben wurde. Warst du das nicht, kannst du sie löschen. Es folgen keine weiteren Nachrichten.' },
  en: { subject: 'Your IQ estimate result', thanks: 'Thank you for taking part!',
    intro: 'Thank you for using our website and for taking the time to do the test. Here is your result at a glance.',
    curve: 'This is how 200 people of your age are expected to spread. White: lower value. Yellow: your value. The yellow line shows the 90% range.',
    high: 'or higher', low: 'or lower', areas: 'Your areas', areasHint: 'Black mark: your value. Yellow: 90% range. The middle of the bar is the average of 100.', off: 'does not count towards the total',
    tasks: 'Tasks solved', extra: 'Your extra parts', extraHint: 'Scale from 0 to 100, not comparable with the IQ.',
    playT: 'Please take this with a pinch of salt', play: 'This is a playful estimate and not an official IQ test. Not everything about it is 100% accurate.',
    points: ['The difficulty of the tasks is a reasoned estimate that has not yet been measured with many people.', 'Sleep, distractions and practice change the result. That is why the range tells you more than the single number.', 'The result is not a diagnosis and says nothing about your worth as a person. For an official IQ score you need to be tested by a qualified professional.'],
    again: 'Go to the website', made: 'Made with IQ Estimate', why: 'You receive this e-mail because your address was entered on the result page. If that was not you, you can delete it. No further messages will follow.' },
};
export const mailText = (lang) => TEXT[lang];

const INK = '#0a0a0a', SOFT = '#5c5f66', TRACK = '#e6e6e8', SIGNAL = '#ffd400', DIM = '#45454c';
const FONT = 'font-family:Helvetica,Arial,sans-serif';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
const table = (inner, attr = '', style = '') => `<table role="presentation" border="0" cellpadding="0" cellspacing="0" ${attr} style="border-collapse:separate;${style}">${inner}</table>`;
const p = (text, size, color, style = '') => `<p style="margin:0;${FONT};font-size:${size}px;line-height:${Math.round(size * 1.5)}px;color:${color};${style}">${text}</p>`;
const h2 = (text) => `<h2 style="margin:0 0 6px;${FONT};font-size:20px;line-height:28px;font-weight:bold;color:${INK}">${text}</h2>`;

// a picture of round dots: rows of colours, empty = no dot
const dots = (rows, size, gap) => table(rows.map((r) => `<tr>${r.map((c) => (c ? `<td width="${size}" height="${size}" bgcolor="${c}" style="border-radius:${size}px"></td>` : `<td width="${size}" height="${size}"></td>`)).join('')}</tr>`).join(''), '', `border-spacing:${gap}px;font-size:0;line-height:0`).replace('cellspacing="0"', `cellspacing="${gap}"`);

// digits as five columns times seven rows
const GLYPH = {
  0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100', '+': '00000 00100 00100 11111 00100 00100 00000', '<': '00010 00100 01000 10000 01000 00100 00010',
};
const number = (text) => dots(Array.from({ length: 7 }, (_, y) => [...text].flatMap((c, i) => [...(i ? [''] : []), ...[...GLYPH[c].split(' ')[y]].map((b) => (b === '1' ? '#ffffff' : ''))])), 7, 2);

// 200 people on the normal curve, one column for three IQ points from 55 to 145
const COLS = 31, colOf = (iq) => Math.max(0, Math.min(COLS - 1, Math.round((iq - 55) / 3)));
const inverse = (q) => { let a = -4, b = 4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (normCdf(m) < q) a = m; else b = m; } return (a + b) / 2; };
const PILES = Array(COLS).fill(0);
for (let i = 0; i < 200; i++) PILES[colOf(100 + 15 * inverse((i + 0.5) / 200))]++;
function curve(r) {
  const you = colOf(r.iq), top = Math.max(...PILES), from = colOf(r.lo), to = colOf(r.hi);
  const rows = Array.from({ length: top }, (_, y) => PILES.map((n, c) => (n >= top - y || (c === you && y === top - 1) ? (c < you ? '#ffffff' : c > you ? DIM : SIGNAL) : '')));
  const cell = (w, inner = '', bg = '') => `<td width="${w}" height="3"${bg ? ` bgcolor="${bg}"` : ''} style="font-size:0;line-height:3px">${inner}</td>`;
  const line = table(`<tr>${from ? cell(from * 9 + 2) : cell(2)}${cell((to - from) * 9 + 7, '', SIGNAL)}${cell((COLS - 1 - to) * 9 + 2)}</tr>`, 'width="281"', 'margin-top:5px');
  const label = (v) => `<td width="45" align="center" style="${FONT};font-size:12px;line-height:20px;color:#a9a9b0">${v}</td>`;
  return `${dots(rows, 7, 2)}${line}${table(`<tr><td width="28"></td>${[70, 85, 100, 115, 130].map(label).join('')}<td width="28"></td></tr>`, 'width="281"', 'margin-top:4px')}`;
}
const LOGO = dots([['#ffffff', '#ffffff', '#ffffff'], ['#ffffff', '#ffffff', '#ffffff'], ['#ffffff', '#ffffff', SIGNAL]], 5, 2);

const at = (iq) => Math.max(0, Math.min(100, (100 * (iq - 55)) / 90));
const seg = (w, bg, extra = '') => (w > 0 ? `<td width="${w.toFixed(1)}%" height="10" bgcolor="${bg}" style="font-size:0;line-height:10px${extra}">&nbsp;</td>` : '');
function areaBar(r) {
  const a = at(r.lo), b = at(r.cap === 'low' ? Math.max(r.hi, r.iq) : r.hi), v = Math.max(a, Math.min(b, at(r.iq)));
  return table(`<tr>${seg(a, TRACK)}${seg(v - a, SIGNAL)}<td width="4" height="10" bgcolor="${INK}" style="font-size:0;line-height:10px">&nbsp;</td>${seg(b - v, SIGNAL)}${seg(100 - b, TRACK)}</tr>`, 'width="100%"', 'table-layout:fixed');
}
const solved = (x) => table(`<tr>${Array.from({ length: x.n }, (_, i) => `${i ? '<td width="5"></td>' : ''}<td width="9" height="9" bgcolor="${i < x.ok ? INK : '#d3d3d8'}" style="border-radius:9px"></td>`).join('')}</tr>`, '', 'font-size:0;line-height:0');
const partBar = (v) => table(`<tr>${seg(v, INK)}${seg(100 - v, TRACK)}</tr>`, 'width="100%"', 'table-layout:fixed');
const pair = (a, b, below = '') => table(`<tr><td style="${FONT};font-size:16px;line-height:24px;color:${INK}">${a}</td><td align="right" style="${FONT};font-size:16px;line-height:24px;color:${INK};white-space:nowrap;padding-left:12px">${b}</td></tr>${below ? `<tr><td colspan="2" style="padding:6px 0 0">${below}</td></tr>` : ''}`, 'width="100%"', 'margin:0 0 16px');

// data: { lang, total, domains: [{ id, on, iq, lo, hi, cap }], types: [{ id, ok, n }], mods: [{ id, v }] }
export function renderMail({ lang, total, domains, types = [], mods }, { site = SITE, auto = false } = {}) {
  const T = TEXT[lang], L = LANGS[lang], val = (s) => (s.cap ? `${s.iq} ${T[s.cap]}` : String(s.iq)), band = (s) => `${s.lo}–${s.hi}`;
  const below = Math.max(1, Math.min(99, Math.round(rank(total.iq).below))), up = total.iq >= 100;
  const place = fill(up ? L.home.top : L.home.bottom, { p: up ? 100 - below : below });
  const range = total.cap ? fill(total.cap === 'high' ? L.res.capHigh : L.res.capLow, { v: val(total), a: total.lo, b: total.hi }) : fill(L.res.main, { a: total.lo, b: total.hi });
  const part = (m) => (L.modules[m].short ? `${L.modules[m].short}, ${L.modules[m].name}` : L.modules[m].name);
  const small = (s) => `<span style="font-size:14px;color:${SOFT}">${s}</span>`;
  const block = (inner, bg = '#ffffff', pad = '28px 20px 12px') => `<tr><td bgcolor="${bg}" style="padding:${pad}">${inner}</td></tr>`;
  const half = (inner, w) => `<div style="display:inline-block;vertical-align:bottom;width:${w}px;max-width:100%;margin:0 0 20px">${inner}</div>`;
  const big = total.cap === 'high' ? `${total.iq}+` : total.cap === 'low' ? `<${total.iq}` : String(total.iq);

  const body = table([
    block(table(`<tr><td style="padding-right:10px">${LOGO}</td><td style="${FONT};font-size:16px;line-height:24px;color:#ffffff">${esc(L.name)}</td></tr>`), INK, '22px 20px 0'),
    block(`<h1 style="margin:0 0 10px;${FONT};font-size:30px;line-height:38px;font-weight:bold;color:#ffffff">${esc(T.thanks)}</h1>${p(esc(T.intro), 16, '#d4d4d8')}`, INK, '30px 20px 26px'),
    block(`${half(`${number(big)}${p(`${esc(L.res.iq)}: ${esc(val(total))}`, 14, '#ffffff', 'padding:12px 0 0 2px')}${p(`<b style="color:${SIGNAL}">${esc(place)}</b>`, 20, SIGNAL, 'padding:2px 0 0 2px')}`, 260)}${half(curve(total), 281)}${p(esc(range), 16, '#ffffff', 'padding:0 0 8px')}${p(esc(T.curve), 13, '#a9a9b0')}`, INK, '0 19px 28px 20px'),
    block(`${h2(esc(T.areas))}${p(esc(T.areasHint), 14, SOFT, 'padding:0 0 18px')}${domains.map((d) => pair(`${esc(L.domains[d.id])}${d.on ? '' : `<br>${small(esc(T.off))}`}`, `<b>${esc(val(d))}</b>${d.cap ? '' : ` ${small(band(d))}`}`, areaBar(d))).join('')}`),
    types.length ? block(`${h2(esc(T.tasks))}<div style="height:8px;font-size:0;line-height:8px">&nbsp;</div>${types.map((x) => pair(esc(L.types[x.id]), `${x.ok} / ${x.n}`, solved(x))).join('')}`) : '',
    mods.length ? block(`${h2(esc(T.extra))}${p(esc(T.extraHint), 14, SOFT, 'padding:0 0 18px')}${mods.map((m) => pair(esc(part(m.id)), `<b>${m.v}</b>`, partBar(m.v))).join('')}`) : '',
    block(table(`<tr><td width="6" bgcolor="${SIGNAL}" style="font-size:0">&nbsp;</td><td bgcolor="#f5f5f6" style="padding:20px">${h2(esc(T.playT))}${p(esc(T.play), 16, INK, 'padding:0 0 8px')}${T.points.map((x) => p(esc(x), 14, '#3d3f45', 'padding:6px 0 0')).join('')}</td></tr>`, 'width="100%"'), '#ffffff', '16px 20px 24px'),
    block(table(`<tr><td bgcolor="${INK}" style="border-radius:24px;padding:12px 26px"><a href="${esc(site)}" style="${FONT};font-size:16px;line-height:24px;color:#ffffff;text-decoration:none">${esc(T.again)}</a></td></tr>`), '#ffffff', '0 20px 28px'),
    block(p(`${esc(auto ? T.why : T.made)}${auto ? '' : `, <a href="${esc(site)}" style="color:${SOFT}">${esc(site.replace(/^https:\/\/|\/$/g, ''))}</a>`}`, 13, SOFT), '#ffffff', '16px 20px 24px'),
  ].join(''), 'width="100%" align="center"', 'max-width:600px;margin:0 auto');
  const html = auto ? `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(T.subject)}</title></head><body style="margin:0;padding:0;background:#ffffff"><!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->${body}<!--[if mso]></td></tr></table><![endif]--></body></html>` : body;

  const text = [T.thanks, '', T.intro, '', `${L.res.iq}: ${val(total)} (${place})`, range, '', `${T.areas}:`, ...domains.map((d) => `${L.domains[d.id]}: ${val(d)}${d.cap ? '' : ` (${L.res.band}: ${band(d)})`}${d.on ? '' : `, ${T.off}`}`),
    ...(types.length ? ['', `${T.tasks}:`, ...types.map((x) => `${L.types[x.id]}: ${x.ok} / ${x.n}`)] : []), ...(mods.length ? ['', `${T.extra} (0–100):`, ...mods.map((m) => `${part(m.id)}: ${m.v}`)] : []),
    '', `${T.playT}:`, T.play, ...T.points.map((x) => `- ${x}`), '', `${T.again}: ${site}`, ...(auto ? ['', T.why] : [])].join('\n');
  return { subject: T.subject, html, text };
}
