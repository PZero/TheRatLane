import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, signOut } from 'firebase/auth';
import {
  collection, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, setDoc, Timestamp,
} from 'firebase/firestore';
import { ADMIN_EMAIL, auth, db, googleProvider } from './firebase';
import { parseDay } from './dates';

export const isAdminUser = (u) => !!u && u.email === ADMIN_EMAIL && u.emailVerified;


// Popup everywhere (also in the installed app): redirects across domains are broken by
// browsers' third-party storage partitioning, popups are not.
export async function signIn() {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (e) {
    if (e?.code === 'auth/popup-blocked' || e?.code === 'auth/operation-not-supported-in-this-environment') {
      return signInWithRedirect(auth, googleProvider);
    }
    if (e?.code !== 'auth/popup-closed-by-user' && e?.code !== 'auth/cancelled-popup-request') throw e;
  }
}
export const logOut = () => signOut(auth);

/** Auth user + their /users doc (created as "pending" on first sign-in). */
export function useSession() {
  const [state, setState] = useState({ loading: true, user: null, profile: null });
  useEffect(() => {
    getRedirectResult(auth).catch(() => {});
    let unsubProfile = () => {};
    const unsub = onAuthStateChanged(auth, async (user) => {
      unsubProfile();
      if (!user) { setState({ loading: false, user: null, profile: null }); return; }
      const ref = doc(db, 'users', user.uid);
      try {
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || '',
            nickname: '',
            avatarId: '',
            status: isAdminUser(user) ? 'approved' : 'pending',
            createdAt: serverTimestamp(),
          });
        }
      } catch (e) { console.error(e); }
      unsubProfile = onSnapshot(ref, (s) => setState({ loading: false, user, profile: s.exists() ? { id: s.id, ...s.data() } : null }),
        () => setState({ loading: false, user, profile: null }));
    });
    return () => { unsub(); unsubProfile(); };
  }, []);
  return state;
}

/** Live collection snapshot helper. */
export function useCollection(path, enabled = true, ...constraints) {
  const [items, setItems] = useState(null);
  const key = Array.isArray(path) ? path.join('/') : path;
  useEffect(() => {
    if (!enabled || !key) { setItems(null); return; }
    const ref = collection(db, ...key.split('/'));
    const q = constraints.length ? query(ref, ...constraints) : ref;
    return onSnapshot(q, (s) => setItems(s.docs.map((d) => ({ id: d.id, ...d.data() }))), (e) => { console.error(key, e); setItems([]); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);
  return items;
}

export function useDoc(path, enabled = true) {
  const [data, setData] = useState(undefined);
  useEffect(() => {
    if (!enabled || !path) { setData(undefined); return; }
    return onSnapshot(doc(db, ...path.split('/')), (s) => setData(s.exists() ? s.data() : null), () => setData(null));
  }, [path, enabled]);
  return data;
}

export const useRaces = (enabled) => useCollection('races', enabled, orderBy('startDate', 'desc'));

/** Start of a local day as a Firestore Timestamp. */
export const dayTs = (day) => Timestamp.fromDate(parseDay(day));
export const endOfDayTs = (day) => { const d = parseDay(day); d.setHours(23, 59, 59); return Timestamp.fromDate(d); };
