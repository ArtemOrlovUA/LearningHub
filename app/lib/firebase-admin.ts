import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function start(): App {
  // local work without a real project, see README
  if (process.env.FIRESTORE_EMULATOR_HOST) return initializeApp({ projectId: 'demo-learninghub' });

  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!key) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set');
  let account;
  try {
    account = JSON.parse(key);
  } catch {
    // the original message quotes the value, and the value is a private key
    throw new Error('FIREBASE_SERVICE_ACCOUNT is not valid JSON. Paste the whole file.');
  }
  return initializeApp({ credential: cert(account) });
}

const app = () => getApps()[0] ?? start();

export const adminAuth = () => getAuth(app());
export const db = () => getFirestore(app());

/** Everything about a person is inside `users/{uid}`, and only the server can read it. */
export const userRef = (uid: string) => db().collection('users').doc(uid);
export const cardsOf = (uid: string) => userRef(uid).collection('cards');
export const quizzesOf = (uid: string) => userRef(uid).collection('quizzes');
