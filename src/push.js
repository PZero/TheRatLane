// Admin-only web push: this device subscribes through Firebase Cloud Messaging and its token
// is stored in adminPush/ (readable/writable only by the admin). A Google Apps Script owned by
// the admin sends the notifications. Nobody else ever subscribes.
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getMessaging, getToken, deleteToken, isSupported } from 'firebase/messaging';
import { app, db } from './firebase';

const KEY = 'pushToken';

export async function pushSupport() {
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return 'unsupported';
  if (!(await isSupported().catch(() => false))) return 'unsupported';
  return Notification.permission; // 'default' | 'granted' | 'denied'
}

export const pushOnHere = () => !!localStorage.getItem(KEY) && Notification.permission === 'granted';

// Must be called from a tap (iOS requires a user gesture for the permission prompt).
export async function enablePush({ silent = false } = {}) {
  if (!silent && (await Notification.requestPermission()) !== 'granted') throw new Error('denied');
  const reg = await navigator.serviceWorker.ready;
  const token = await getToken(getMessaging(app), { serviceWorkerRegistration: reg });
  if (!token) throw new Error('no-token');
  const old = localStorage.getItem(KEY);
  if (old && old !== token) await deleteDoc(doc(db, 'adminPush', old)).catch(() => {});
  await setDoc(doc(db, 'adminPush', token), { token, ua: navigator.userAgent.slice(0, 200), updatedAt: serverTimestamp() });
  localStorage.setItem(KEY, token);
  return token;
}

export async function disablePush() {
  const token = localStorage.getItem(KEY);
  localStorage.removeItem(KEY);
  if (token) await deleteDoc(doc(db, 'adminPush', token)).catch(() => {});
  await deleteToken(getMessaging(app)).catch(() => {});
}

// Tokens rotate: refresh quietly on each admin visit.
export async function refreshPush() {
  if (pushOnHere() && (await pushSupport()) === 'granted') await enablePush({ silent: true }).catch(() => {});
}
