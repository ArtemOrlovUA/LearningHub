'use server';

import { revalidatePath } from 'next/cache';
import { generate } from '@/app/lib/ai';
import { checkId, checkText } from '@/app/lib/check';
import { AppError, orMissing, toCode, type Result } from '@/app/lib/errors';
import { cardsOf } from '@/app/lib/firebase-admin';
import { PAGE_SIZE, type Usage } from '@/app/lib/plans';
import { ANSWER_SYSTEM, answerPrompt } from '@/app/lib/prompts';
import { requireUser } from '@/app/lib/session';
import { getUsage, spend } from '@/app/lib/usage';

const MAX_QUESTION = 2_000;
const MAX_ANSWER = 10_000;

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export async function deleteFlashcardAction(id: string): Promise<Result> {
  try {
    const { uid } = await requireUser();
    await orMissing(cardsOf(uid).doc(checkId(id)).delete({ exists: true }));
    revalidatePath('/my-flashcards');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toCode('deleteFlashcard', error) };
  }
}

export async function updateFlashcardAction(
  id: string,
  question: string,
  answer: string,
): Promise<Result> {
  try {
    const { uid } = await requireUser();
    const card = {
      question: checkText(question, MAX_QUESTION),
      answer: checkText(answer, MAX_ANSWER),
    };
    await orMissing(cardsOf(uid).doc(checkId(id)).update(card));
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
    const { uid } = await requireUser();
    const asked = checkText(question, MAX_QUESTION);
    const { fc_limit, fc_current } = await getUsage(uid);
    if (fc_current >= fc_limit) throw new AppError('limit');
    const answer = await generate({ system: ANSWER_SYSTEM, prompt: answerPrompt(asked) });
    const usage = await spend(uid, { cards: 1 });
    return { ok: true, answer: answer.replace(/\s+/g, ' '), usage };
  } catch (error) {
    return { ok: false, error: toCode('generateFlashcardAnswer', error) };
  }
}

export async function getPaginatedFlashcards(
  page: number,
): Promise<Result<{ cards: Flashcard[]; total: number }>> {
  try {
    const { uid } = await requireUser();
    const [list, count] = await Promise.all([
      cardsOf(uid)
        .orderBy('created_at', 'desc')
        .offset((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .select('question', 'answer')
        .get(),
      cardsOf(uid).count().get(),
    ]);
    const cards = list.docs.map((doc) => ({
      id: doc.id,
      question: doc.get('question') as string,
      answer: doc.get('answer') as string,
    }));
    return { ok: true, cards, total: count.data().count };
  } catch (error) {
    return { ok: false, error: toCode('getPaginatedFlashcards', error) };
  }
}
