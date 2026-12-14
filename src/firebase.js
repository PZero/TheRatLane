import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

export const ADMIN_EMAIL = 'fnicora@gmail.com';

// authDomain must match a redirect URI authorised on the Google OAuth client.
// Only https://the-rat-lane.firebaseapp.com/__/auth/handler is authorised, so always use it.

const firebaseConfig = {
  apiKey: 'AIzaSyDIg1Uhjru_mrMgaR5ni8fkGvONWd0jrkE',
  authDomain: 'the-rat-lane.firebaseapp.com',
  projectId: 'the-rat-lane',
  storageBucket: 'the-rat-lane.firebasestorage.app',
  messagingSenderId: '744820631825',
  appId: '1:744820631825:web:5f07b792c896335c0e04b0'
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});
