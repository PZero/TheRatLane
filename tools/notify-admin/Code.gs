/**
 * The Rat Lane: notify the admin when someone asks to join.
 *
 * Runs in Google Apps Script under the admin's own Google account, every minute.
 * It reads the Firestore "users" collection with the admin's own permissions (the
 * admin owns the Firebase project) and sends ONE app notification per new pending user
 * to every device where the admin turned notifications on (Admin tab in the app).
 * If no device is registered, or none can be reached, it falls back to an email.
 *
 * Setup: run setup() once from the editor and accept the permissions.
 */
const PROJECT = 'the-rat-lane';
const APP_URL = 'https://the-rat-lane.web.app';
const EVERY_MINUTES = 1;

function setup() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('checkPending').timeBased().everyMinutes(EVERY_MINUTES).create();
  // First run: remember who is already pending without notifying about them.
  const pending = fetchPending_();
  const props = PropertiesService.getScriptProperties();
  pending.forEach((u) => props.setProperty(key_(u), '1'));
  Logger.log('Trigger set. Already pending (not notified): ' + pending.length);
}

function checkPending() {
  const props = PropertiesService.getScriptProperties();
  const pending = fetchPending_();
  // Forget people who are no longer pending, so a deleted-and-returning user notifies again.
  const ids = new Set(pending.map(key_));
  props.getKeys().filter((k) => k.startsWith('seen_') && !ids.has(k)).forEach((k) => props.deleteProperty(k));
  const fresh = pending.filter((u) => !props.getProperty(key_(u)));
  Logger.log('Pending: ' + pending.length + ', new: ' + fresh.length);
  if (!fresh.length) return;
  const sent = fresh.reduce((n, u) => n + push_(
    '🐀 ' + (u.name || u.email || 'Someone') + ' wants to join',
    (u.email || '') + ' · tap to approve or reject', 'join-' + u.uid), 0);
  if (!sent) email_(fresh);
  fresh.forEach((u) => props.setProperty(key_(u), '1'));
  Logger.log('Notified about ' + fresh.length + ' request(s): ' + (sent ? sent + ' push' : 'email'));
}

// Sends to every registered admin device; returns how many got it. Dead devices are removed.
function push_(title, body, tag) {
  const base = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/adminPush';
  const res = UrlFetchApp.fetch(base + '?pageSize=50', { headers: auth_(), muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) { Logger.log('adminPush ' + res.getResponseCode()); return 0; }
  const docs = JSON.parse(res.getContentText()).documents || [];
  let ok = 0;
  docs.forEach((d) => {
    const token = d.fields.token.stringValue;
    const r = UrlFetchApp.fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', {
      method: 'post', contentType: 'application/json', headers: auth_(), muteHttpExceptions: true,
      payload: JSON.stringify({ message: { token: token,
        data: { title: title, body: body, tag: tag, url: '/?tab=admin' },
        webpush: { headers: { Urgency: 'high', TTL: '86400' } } } }),
    });
    const code = r.getResponseCode();
    if (code === 200) ok++;
    else {
      Logger.log('FCM ' + code + ': ' + r.getContentText().slice(0, 200));
      if (code === 404 || code === 400) UrlFetchApp.fetch(base + '/' + encodeURIComponent(token), { method: 'delete', headers: auth_(), muteHttpExceptions: true });
    }
  });
  return ok;
}

function auth_() { return { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJECT }; }

// Run this from the editor to check that notifications reach your phone.
function testPush() { Logger.log('Delivered to ' + push_('🐀 Rat Lane test', 'Notifications work!', 'test') + ' device(s)'); }

function email_(fresh) {
  const me = Session.getEffectiveUser().getEmail();
  const lines = fresh.map((u) => '• ' + (u.name || u.nickname || '(no name)') + ' — ' + (u.email || '?'));
  MailApp.sendEmail({
    to: me,
    subject: '🐀 Rat Lane: ' + fresh.length + (fresh.length === 1 ? ' new request' : ' new requests') + ' to join',
    body: 'New access request' + (fresh.length > 1 ? 's' : '') + ':\n\n' + lines.join('\n') +
      '\n\nApprove or reject them in the app → Admin tab:\n' + APP_URL,
    name: 'The Rat Lane',
  });
}

// One key per request: a user deleted and signing up again is a new document, so a new key.
function key_(u) { return 'seen_' + u.uid + '_' + u.created; }

function fetchPending_() {
  const url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents:runQuery';
  const query = { structuredQuery: {
    from: [{ collectionId: 'users' }],
    where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'pending' } } },
  } };
  const res = UrlFetchApp.fetch(url, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(query), muteHttpExceptions: true,
    headers: auth_(),
  });
  if (res.getResponseCode() !== 200) throw new Error('Firestore ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 300));
  return JSON.parse(res.getContentText()).filter((r) => r.document).map((r) => {
    const f = r.document.fields || {};
    return { uid: r.document.name.split('/').pop(), created: r.document.createTime, email: f.email && f.email.stringValue, nickname: f.nickname && f.nickname.stringValue, name: f.displayName && f.displayName.stringValue };
  });
}
