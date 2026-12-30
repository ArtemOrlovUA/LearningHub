'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AppError, toCode, type Result } from '@/app/lib/errors';
import { adminAuth } from '@/app/lib/firebase-admin';
import { SESSION_COOKIE, SESSION_SECONDS } from '@/app/lib/session-cookie';

/** Turns a fresh ID token from the browser into a session cookie that scripts cannot read. */
export async function signInAction(idToken: string): Promise<Result> {
  try {
    if (typeof idToken !== 'string' || !idToken) throw new AppError('input');
    const auth = adminAuth();
    const { auth_time } = await auth.verifyIdToken(idToken);
    // a token that leaked earlier must not become a session of two weeks
    if (Date.now() / 1000 - auth_time > 5 * 60) throw new AppError('auth');
    const session = await auth.createSessionCookie(idToken, { expiresIn: SESSION_SECONDS * 1000 });
    (await cookies()).set(SESSION_COOKIE, session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_SECONDS,
      path: '/',
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toCode('signIn', error) };
  }
}

export async function signOutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/');
}
