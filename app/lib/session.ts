import { cache } from 'react';
import { cookies } from 'next/headers';
import { createClient } from '@/app/utils/server';
import { AppError } from './errors';

/** One check of the session per request, however many components ask. */
export const getSession = cache(async () => {
  const supabase = await createClient(cookies());
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
});

export async function requireUser() {
  const { supabase, user } = await getSession();
  if (!user) throw new AppError('auth');
  return { supabase, user };
}
