import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { safePath } from '@/app/lib/safe-path';
import { createClient } from '@/app/utils/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = await createClient(cookies());
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safePath(searchParams.get('next'))}`);
    console.error('[auth/callback]', error.message);
  }

  return NextResponse.redirect(`${origin}/login?error=OAuthCallbackFailed`);
}
