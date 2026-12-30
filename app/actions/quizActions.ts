'use server';

import { revalidatePath } from 'next/cache';
import { checkId, checkText } from '@/app/lib/check';
import { AppError, orMissing, toCode, type Result } from '@/app/lib/errors';
import { quizzesOf } from '@/app/lib/firebase-admin';
import type { Question } from '@/app/lib/parse';
import { MAX_QUIZ_NAME, PAGE_SIZE } from '@/app/lib/plans';
import { requireUser } from '@/app/lib/session';

export interface QuizName {
  id: string;
  name: string;
}

export async function renameQuiz(id: string, name: string): Promise<Result> {
  try {
    const { uid } = await requireUser();
    const ref = quizzesOf(uid).doc(checkId(id));
    await orMissing(ref.update({ name: checkText(name, MAX_QUIZ_NAME) }));
    revalidatePath('/my-quizzes');
    return { ok: true };
  } catch (error) {
    return { ok: false, error: toCode('renameQuiz', error) };
  }
}

export async function deleteQuiz(id: string): Promise<Result> {
  try {
    const { uid } = await requireUser();
    await orMissing(quizzesOf(uid).doc(checkId(id)).delete({ exists: true }));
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
    const { uid } = await requireUser();
    const [list, count] = await Promise.all([
      quizzesOf(uid)
        .orderBy('created_at', 'desc')
        .offset((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .select('name')
        .get(),
      quizzesOf(uid).count().get(),
    ]);
    const quizzes = list.docs.map((doc) => ({ id: doc.id, name: doc.get('name') as string }));
    return { ok: true, quizzes, total: count.data().count };
  } catch (error) {
    return { ok: false, error: toCode('getPaginatedQuizNames', error) };
  }
}

export async function getQuiz(
  id: string,
): Promise<Result<{ name: string; questions: Question[] }>> {
  try {
    const { uid } = await requireUser();
    const data = (await quizzesOf(uid).doc(checkId(id)).get()).data();
    if (!data) throw new AppError('missing');
    return { ok: true, name: data.name, questions: data.questions };
  } catch (error) {
    return { ok: false, error: toCode('getQuiz', error) };
  }
}
