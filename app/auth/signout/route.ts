import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/app/utils/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient(cookies());
  const { error } = await supabase.auth.signOut();
  if (error) console.error('[auth/signout]', error.message);
  return NextResponse.redirect(new URL('/', request.url), 303);
}
