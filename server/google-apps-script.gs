/**
 * Mail sender. Lives in the Google account that should send the mails (use a separate
 * Gmail account, its address is visible to recipients).
 * 1. Run setup() once. It creates a random MAIL_SECRET and shows it in the log.
 * 2. Put the same value into the Worker secret MAIL_SECRET.
 * 3. Deploy as web app: execute as "Me", access "Anyone". The address of the web app is
 *    the Worker secret MAIL_URL. Never publish either of the two.
 */
var DAILY_MAX = 80;      // stays below Google's limit of 100 recipients per day
var PER_PERSON = 3;      // nobody can be sent more than this many mails per day

function setup() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('MAIL_SECRET')) p.setProperty('MAIL_SECRET', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  Logger.log('MAIL_SECRET: ' + p.getProperty('MAIL_SECRET'));
  Logger.log('Mails left today: ' + MailApp.getRemainingDailyQuota());
}

function doPost(e) {
  try {
    var secret = PropertiesService.getScriptProperties().getProperty('MAIL_SECRET');
    if (!secret || secret.length < 32 || !e || !e.postData || e.postData.length > 90000) return reply({ ok: false, error: 'other' });
    var d = JSON.parse(e.postData.contents);
    if (!same(String(d.secret || ''), secret)) return reply({ ok: false, error: 'other' });
    if (!/^[^\s@,;:<>()[\]\\"']{1,64}@[A-Za-z0-9.-]{1,250}\.[A-Za-z]{2,24}$/.test(String(d.to))) return reply({ ok: false, error: 'other' });
    if (!claim(String(d.to))) return reply({ ok: false, error: 'quota' });
    MailApp.sendEmail({ to: d.to, subject: String(d.subject).slice(0, 120), body: String(d.text), htmlBody: String(d.html), name: 'IQ-Schätzung / IQ Estimate' });
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: 'other' });
  }
}
// Counts mails per day and per recipient (as a short hash, never the address itself).
// The lock keeps parallel requests from slipping past the limits.
function claim(to) {
  var lock = LockService.getScriptLock(); lock.waitLock(8000);
  try {
    if (MailApp.getRemainingDailyQuota() < 5) return false;
    var p = PropertiesService.getScriptProperties(), day = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd');
    var today = p.getProperty('DAY') === day, n = today ? Number(p.getProperty('COUNT') || 0) : 0;
    var seen = today ? JSON.parse(p.getProperty('SEEN') || '{}') : {}, k = 'h' + hash(canonical(to)).slice(0, 12);
    if (n >= DAILY_MAX || (seen[k] || 0) >= PER_PERSON) return false;
    seen[k] = (seen[k] || 0) + 1;
    p.setProperties({ DAY: day, COUNT: String(n + 1), SEEN: JSON.stringify(seen) });
    return true;
  } finally { lock.releaseLock(); }
}
// compares hashes so that the answer time does not reveal how much of the secret matched
function same(a, b) { return hash(a) === hash(b); }
function hash(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
// a+tag@gmail.com and a.b@gmail.com reach the same inbox and count as one person
function canonical(to) {
  var x = to.toLowerCase().split('@'), name = x[0].split('+')[0];
  if (x[1] === 'gmail.com' || x[1] === 'googlemail.com') { name = name.replace(/\./g, ''); x[1] = 'gmail.com'; }
  return name + '@' + x[1];
}
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
