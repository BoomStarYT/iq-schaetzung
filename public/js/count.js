// Counts visits without cookies and without foreign code: a tiny picture is requested from
// GoatCounter. Sent are only the names below, the site the visitor came from (for example https://l.instagram.com/, never the full address) and the
// screen size. Never answers, results or details about the person.
// Only active where tools/build-pages.sh has set the code of the counter.
const CODE = document.querySelector('meta[name="iq-count"]')?.content || '';
const LOCAL = /^(localhost|127\.|\[::1\])/;
export const counting = /^[a-z0-9-]+$/.test(CODE);
// page: '/' for a visit, otherwise the name of an event such as 'test-fertig-kurz'
export const address = (code, name, from = '', size = '') => {
  const q = new URLSearchParams({ p: name, ...(name === '/' ? { t: 'Website', ...(from ? { r: from } : {}) } : { e: '1' }), ...(size ? { s: size } : {}), rnd: Math.random().toString(36).slice(2, 8) });
  return `https://${code}.goatcounter.com/count?${q}`;
};
const origin = () => { try { const u = new URL(document.referrer); return u.host === location.host ? '' : `${u.protocol}//${u.host}/`; } catch { return ''; } };
export function count(name) {
  if (!counting || LOCAL.test(location.hostname) || navigator.webdriver) return;
  try { new Image().src = address(CODE, name, origin(), `${screen.width},${screen.height},${devicePixelRatio || 1}`); } catch { /* counting must never disturb the test */ }
}
