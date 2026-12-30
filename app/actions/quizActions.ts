'use server';

import { revalidatePath } from 'next/cache';
import { AppError, toCode, type Result } from '@/app/lib/errors';
import { rowToQuestion, type Question, type QuizRow } from '@/app/lib/parse';
import { MAX_QUIZ_NAME, PAGE_SIZE } from '@/app/lib/plans';
import { requireUser } from '@/app/lib/session';

export interface QuizName {
  quiz_name: string;
  pack_id: string;
}

function checkPack(value: unknown): string {
  if (typeof value !== 'string' || !value || value.length > 100) throw new AppError('input');
  return value;
}

export async function renameQuiz(input: { pack_id: string; new_name: string }): Promise<Result> {
  try {
    const { supabase, user } = await requireUser();
    const pack_id = checkPack(input?.pack_id);
    const name = typeof input.new_name === 'string' ? input.new_name.trim() : '';
    if (!name || name.length > MAX_QUIZ_NAME) throw new AppError('input');
    const { error, count } = await supabase
      .from('quizzes')
      .update({ quiz_name: name }, { count: 'exact' })
      .eq('pack_id', pack_id)
      .eq('user_id', user.id);
    if (error) throw error;
    if (count === 0) throw new AppError('missing');
    revalidatePath('/my-quizzes');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toCode('renameQuiz', error) };
  }
}

export async function deleteQuiz(input: { pack_id: string }): Promise<Result> {
  try {
    const { supabase, user } = await requireUser();
    const { error, count } = await supabase
      .from('quizzes')
      .delete({ count: 'exact' })
      .eq('pack_id', checkPack(input?.pack_id))
      .eq('user_id', user.id);
    if (error) throw error;
    if (count === 0) throw new AppError('missing');
    revalidatePath('/my-quizzes');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toCode('deleteQuiz', error) };
  }
}

export async function getPaginatedQuizNames(
  page: number,
): Promise<Result<{ quizzes: QuizName[]; total: number }>> {
  try {
    const { supabase, user } = await requireUser();
    const [list, count] = await Promise.all([
      supabase.rpc('get_paginated_unique_quizzes', {
        user_id_param: user.id,
        limit_param: PAGE_SIZE,
        offset_param: (page - 1) * PAGE_SIZE,
      }),
      supabase.rpc('get_unique_quiz_count', { user_id_param: user.id }),
    ]);
    if (list.error || count.error) throw list.error ?? count.error;
    const quizzes = ((list.data ?? []) as QuizName[]).map(({ quiz_name, pack_id }) => ({
      quiz_name,
      pack_id,
    }));
    return { ok: true, quizzes, total: Number(count.data ?? 0) };
  } catch (error) {
    return { ok: false, error: toCode('getPaginatedQuizNames', error) };
  }
}

export async function getQuizByPackId(
  pack_id: string,
): Promise<Result<{ name: string; questions: Question[] }>> {
  try {
    const { supabase, user } = await requireUser();
    const { data, error } = await supabase
      .from('quizzes')
      .select('question, answer, quiz_name')
      .eq('pack_id', checkPack(pack_id))
      .eq('user_id', user.id)
      .order('created_at')
      .order('id');
    if (error) throw error;
    const rows = (data ?? []) as (QuizRow & { quiz_name: string })[];
    const questions = rows.map(rowToQuestion).filter((question) => question !== null);
    if (!questions.length) throw new AppError('missing');
    return { ok: true, name: rows[0].quiz_name, questions };
  } catch (error) {
    return { ok: false, error: toCode('getQuizByPackId', error) };
  }
}
