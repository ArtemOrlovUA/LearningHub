import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PRIVATE = ['/learn', '/my-flashcards', '/my-quizzes', '/quiz', '/account'];

const inside = (pathname: string, root: string) =>
  pathname === root || pathname.startsWith(`${root}/`);

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // refreshes an expired session as well, so it has to run before any check
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { pathname, search } = request.nextUrl;

  // a redirect has to carry the refreshed cookies, otherwise the person is signed out
  const redirect = (path: string, next?: string) => {
    const url = new URL(path, request.url);
    if (next) url.searchParams.set('next', next);
    const target = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
    return target;
  };

  if (!user && PRIVATE.some((root) => inside(pathname, root))) {
    return redirect('/login', pathname + search);
  }
  if (user && inside(pathname, '/login')) return redirect('/learn');

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|api|.*\\.(?:ico|svg|png|jpg|jpeg|gif|webp|woff2|mjs|js|txt|xml|webmanifest)$).*)',
  ],
};
