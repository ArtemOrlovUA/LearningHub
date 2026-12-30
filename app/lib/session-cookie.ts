/** Apart from session.ts, because middleware cannot load the Firebase Admin SDK. */
export const SESSION_COOKIE = '__session';
/** The longest time Firebase allows. */
export const SESSION_SECONDS = 14 * 24 * 60 * 60;
