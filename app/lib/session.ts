import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AppError } from './errors';
import { adminAuth } from './firebase-admin';
import { SESSION_COOKIE } from './session-cookie';

/** Only what the pages show. */
export interface SessionUser {
  uid: string;
  name: string;
  email: string;
}

/** One check of the session per request, however many components ask. */
export const getUser = cache(async (): Promise<SessionUser | null> => {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
  try {
    const { uid, name, email = '' } = await adminAuth().verifySessionCookie(cookie);
    return { uid, name: name || email.split('@')[0] || 'LearningHub', email };
  } catch (error) {
    console.warn('[session]', error instanceof Error ? error.message : error);
    return null;
  }
});

export async function requireUser() {
  const user = await getUser();
  if (!user) throw new AppError('auth');
  return user;
}

/** For pages: middleware sees only that there is a cookie, not whether it is valid. */
export async function requirePage(path: string) {
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent(path)}`);
}
