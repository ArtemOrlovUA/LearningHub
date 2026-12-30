import type { User } from '@supabase/supabase-js';

/** Only what the pages show: the full user object never goes to the browser. */
export function toPerson(user: User) {
  const email = user.email ?? '';
  const { full_name, name } = user.user_metadata as { full_name?: string; name?: string };
  return { name: full_name || name || email.split('@')[0] || 'LearningHub', email };
}
