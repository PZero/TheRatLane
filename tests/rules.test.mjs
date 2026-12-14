// Security rules test, run with: npm run test:rules (starts the Firestore emulator).
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, Timestamp, serverTimestamp } from 'firebase/firestore';

const env = await initializeTestEnvironment({ projectId: 'demo-rat-lane', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
const now = Date.now();
const day = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const midnight = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d; };

await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  await setDoc(doc(db, 'users/alice'), { uid: 'alice', email: 'alice@x.com', status: 'approved', nickname: 'A', avatarId: 'king' });
  await setDoc(doc(db, 'users/bob'), { uid: 'bob', email: 'bob@x.com', status: 'approved', nickname: 'B', avatarId: 'duck' });
  await setDoc(doc(db, 'users/mallory'), { uid: 'mallory', email: 'm@x.com', status: 'pending' });
  await setDoc(doc(db, 'races/r1'), { name: 'R', startDate: day(now - 5 * 864e5), endDate: day(now + 60 * 864e5), startAt: Timestamp.fromMillis(now - 5 * 864e5), endAt: Timestamp.fromMillis(now + 60 * 864e5) });
  await setDoc(doc(db, 'races/r1/entries/alice'), { uid: 'alice', goals: { poolPerWeek: 3 } });
  await setDoc(doc(db, 'races/r2'), { name: 'Future', startDate: day(now + 20 * 864e5), endDate: day(now + 110 * 864e5), startAt: Timestamp.fromMillis(now + 20 * 864e5), endAt: Timestamp.fromMillis(now + 110 * 864e5) });
  await setDoc(doc(db, 'races/r2/entries/alice'), { uid: 'alice', goals: { poolPerWeek: 3 } });
  await setDoc(doc(db, 'races/r1/private/bob'), { weightStart: 90, weightTarget: 80 });
});

const as = (uid, email, verified = true) => env.authenticatedContext(uid, { email, email_verified: verified }).firestore();
const alice = as('alice', 'alice@x.com'), mallory = as('mallory', 'm@x.com'), admin = as('boss', 'fnicora@gmail.com'), fakeAdmin = as('fake', 'fnicora@gmail.com', false);
const results = [];
const t = async (name, p) => { try { await p; results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name + ' → ' + e.message.split('\n')[0]]); } };
const today = day(now);

await t('pending user cannot read the race', assertFails(getDoc(doc(mallory, 'races/r1'))));
await t('pending user cannot self-approve', assertFails(updateDoc(doc(mallory, 'users/mallory'), { status: 'approved' })));
await t('new user cannot sign up as approved', assertFails(setDoc(doc(as('eve', 'eve@x.com'), 'users/eve'), { email: 'eve@x.com', status: 'approved' })));
await t('new user can sign up as pending', assertSucceeds(setDoc(doc(as('eve', 'eve@x.com'), 'users/eve'), { email: 'eve@x.com', status: 'pending' })));
await t('approved user can read the race', assertSucceeds(getDoc(doc(alice, 'races/r1'))));
await t('approved user cannot read someone else\'s weight', assertFails(getDoc(doc(alice, 'races/r1/private/bob'))));
await t('approved user can write own private weight', assertSucceeds(setDoc(doc(alice, 'races/r1/private/alice'), { weightStart: 70, weightTarget: 65 })));
await t('admin can read anyone\'s weight', assertSucceeds(getDoc(doc(admin, 'races/r1/private/bob'))));
await t('unverified "admin" email gets no admin powers', assertFails(updateDoc(doc(fakeAdmin, 'users/mallory'), { status: 'approved' })));
await t('admin can approve', assertSucceeds(updateDoc(doc(admin, 'users/mallory'), { status: 'approved' })));
await t('non-admin cannot create a race', assertFails(setDoc(doc(alice, 'races/r2'), { name: 'x' })));
await t('goals locked after the start gun', assertFails(setDoc(doc(alice, 'races/r1/entries/alice'), { uid: 'alice', goals: { poolPerWeek: 9 } })));
const log = { uid: 'alice', day: today, dayAt: Timestamp.fromDate(midnight(now)), pool: 1, meters: 2000, other: 0, createdAt: serverTimestamp() };
await t('approved entrant can check in today', assertSucceeds(setDoc(doc(alice, `races/r1/logs/alice_${today}`), log)));
await t('check-in cannot contain kilos', assertFails(setDoc(doc(alice, `races/r1/logs/alice_${day(now - 864e5)}`), { ...log, day: day(now - 864e5), dayAt: Timestamp.fromDate(midnight(now - 864e5)), weight: 80 })));
await t('cannot check in for someone else', assertFails(setDoc(doc(alice, `races/r1/logs/bob_${today}`), { ...log, uid: 'bob' })));
await t('cannot back-fill a week ago', assertFails(setDoc(doc(alice, `races/r1/logs/alice_${day(now - 7 * 864e5)}`), { ...log, day: day(now - 7 * 864e5), dayAt: Timestamp.fromDate(midnight(now - 7 * 864e5)) })));
await t('warm-up check-in allowed before the start', assertSucceeds(setDoc(doc(alice, `races/r2/logs/alice_${today}`), log)));
await t('warm-up still needs an entry', assertFails(setDoc(doc(as('bob', 'bob@x.com'), `races/r2/logs/bob_${today}`), { ...log, uid: 'bob' })));
await t('only admin can register a push device', assertFails(setDoc(doc(alice, 'adminPush/tok1'), { token: 'tok1' })));
await t('admin can register a push device', assertSucceeds(setDoc(doc(admin, 'adminPush/tok1'), { token: 'tok1' })));
await t('others cannot read push devices', assertFails(getDoc(doc(alice, 'adminPush/tok1'))));

console.table(results);
await env.cleanup();
process.exit(results.some((r) => r[0] === 'FAIL') ? 1 : 0);
