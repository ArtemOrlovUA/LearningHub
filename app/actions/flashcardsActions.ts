'use server';

import { revalidatePath } from 'next/cache';
import { generate } from '@/app/lib/ai';
import { AppError, toCode, type Result } from '@/app/lib/errors';
import { PAGE_SIZE, type Usage } from '@/app/lib/plans';
import { ANSWER_SYSTEM, answerPrompt } from '@/app/lib/prompts';
import { requireUser } from '@/app/lib/session';
import { addUsage, getUsage } from '@/app/lib/usage';

const MAX_QUESTION = 2_000;
const MAX_ANSWER = 10_000;

export interface Flashcard {
  id: number;
  question: string;
  answer: string;
}

// Server actions are public endpoints: the types above do not protect them, so every argument is checked.
function checkText(value: unknown, max: number): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > max) throw new AppError('input');
  return text;
}

function checkId(id: unknown) {
  if (typeof id !== 'number' && typeof id !== 'string') throw new AppError('input');
  return id;
}

export async function deleteFlashcardAction(id: number): Promise<Result> {
  try {
    const { supabase, user } = await requireUser();
    const { error, count } = await supabase
      .from('flashcards')
      .delete({ count: 'exact' })
      .eq('id', checkId(id))
      .eq('user_id', user.id);
    if (error) throw error;
    if (count === 0) throw new AppError('missing');
    revalidatePath('/my-flashcards');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toCode('deleteFlashcard', error) };
  }
}

export async function updateFlashcardAction(
  id: number,
  question: string,
  answer: string,
): Promise<Result> {
  try {
    const { supabase, user } = await requireUser();
    const { error, count } = await supabase
      .from('flashcards')
      .update(
        { question: checkText(question, MAX_QUESTION), answer: checkText(answer, MAX_ANSWER) },
        { count: 'exact' },
      )
      .eq('id', checkId(id))
      .eq('user_id', user.id);
    if (error) throw error;
    if (count === 0) throw new AppError('missing');
    revalidatePath('/my-flashcards');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toCode('updateFlashcard', error) };
  }
}

/** Writes an answer for the card being edited. It is saved only when the person saves the card. */
export async function generateFlashcardAnswerAction(
  question: string,
): Promise<Result<{ answer: string; usage: Usage }>> {
  try {
    const { supabase, user } = await requireUser();
    const asked = checkText(question, MAX_QUESTION);
    const { fc_limit, fc_current } = await getUsage(supabase, user.id);
    if (fc_current >= fc_limit) throw new AppError('limit');
    const answer = await generate({ system: ANSWER_SYSTEM, prompt: answerPrompt(asked) });
    const usage = await addUsage(supabase, user.id, 'fc_current', 1);
    return { ok: true, answer: answer.replace(/\s+/g, ' '), usage };
  } catch (error) {
    return { ok: false, error: toCode('generateFlashcardAnswer', error) };
  }
}

export async function getPaginatedFlashcards(
  page: number,
): Promise<Result<{ cards: Flashcard[]; total: number }>> {
  try {
    const { supabase, user } = await requireUser();
    const [list, count] = await Promise.all([
      supabase.rpc('get_paginated_flashcards', {
        user_id_param: user.id,
        limit_param: PAGE_SIZE,
        offset_param: (page - 1) * PAGE_SIZE,
      }),
      supabase.rpc('get_flashcards_count', { user_id_param: user.id }),
    ]);
    if (list.error || count.error) throw list.error ?? count.error;
    const cards = ((list.data ?? []) as Flashcard[]).map(({ id, question, answer }) => ({
      id,
      question,
      answer,
    }));
    return { ok: true, cards, total: Number(count.data ?? 0) };
  } catch (error) {
    return { ok: false, error: toCode('getPaginatedFlashcards', error) };
  }
}
