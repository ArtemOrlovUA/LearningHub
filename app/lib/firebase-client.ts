import { getApps, initializeApp } from 'firebase/app';
import {
  browserPopupRedirectResolver,
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  inMemoryPersistence,
  initializeAuth,
  signInWithPopup,
} from 'firebase/auth';

/** Call it before the first click: browsers block a pop-up that opens after a wait. */
export function clientAuth() {
  const [app] = getApps();
  if (app) return getAuth(app);

  const auth = initializeAuth(
    initializeApp({
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    }),
    // the session lives in a cookie of the server, so nothing is kept in the browser
    { persistence: inMemoryPersistence, popupRedirectResolver: browserPopupRedirectResolver },
  );
  const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR;
  if (emulator) connectAuthEmulator(auth, emulator, { disableWarnings: true });
  return auth;
}

/** Opens Google and gives the ID token that the server turns into a session. */
export async function googleIdToken(): Promise<string> {
  const { user } = await signInWithPopup(clientAuth(), new GoogleAuthProvider());
  return user.getIdToken();
}
