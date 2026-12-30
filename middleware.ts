import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/app/lib/session-cookie';

/**
 * Sends guests to sign in before the page is built. This is only a shortcut: the cookie itself
 * is checked by the pages, the actions and the API.
 */
export function middleware(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  const url = new URL('/login', request.url);
  url.searchParams.set('next', pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    '/learn/:path*',
    '/my-flashcards/:path*',
    '/my-quizzes/:path*',
    '/quiz/:path*',
    '/account/:path*',
  ],
};
