import type { SupabaseClient } from '@supabase/supabase-js';
import type { Usage } from './plans';

const FIELDS = 'fc_limit, fc_current, q_limit, q_current';

/** Reads the limits of a user. A new user has no row yet, so it is created with the defaults of the table. */
export async function getUsage(supabase: SupabaseClient, userId: string): Promise<Usage> {
  const read = () =>
    supabase.from('user_limits').select(FIELDS).eq('user_id', userId).maybeSingle<Usage>();

  const { data, error } = await read();
  if (error) throw error;
  if (data) return data;

  // 23505: another request has just created the same row
  const { error: insertError } = await supabase.from('user_limits').insert({ user_id: userId });
  if (insertError && insertError.code !== '23505') throw insertError;

  const created = await read();
  if (created.error || !created.data)
    throw created.error ?? new Error('user_limits row is missing');
  return created.data;
}

/**
 * Adds to a counter only if nobody changed it since it was read, and reads again if somebody did.
 * A plain "read, add, write" loses one of two generations that finish together.
 */
export async function addUsage(
  supabase: SupabaseClient,
  userId: string,
  field: 'fc_current' | 'q_current',
  amount: number,
): Promise<Usage> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const usage = await getUsage(supabase, userId);
    const { data, error } = await supabase
      .from('user_limits')
      .update({ [field]: usage[field] + amount })
      .eq('user_id', userId)
      .eq(field, usage[field])
      .select(FIELDS)
      .maybeSingle<Usage>();
    if (error) throw error;
    if (data) return data;
  }
  throw new Error(`Could not update ${field}`);
}
