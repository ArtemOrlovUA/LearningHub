import { NextResponse } from 'next/server';
import { generate } from '@/app/lib/ai';
import { AppError } from '@/app/lib/errors';
import { quizzesOf } from '@/app/lib/firebase-admin';
import { parseQuiz, shuffle } from '@/app/lib/parse';
import { QUIZ_SCHEMA, QUIZ_SYSTEM, quizPrompt } from '@/app/lib/prompts';
import { errorResponse, readPrompt } from '@/app/lib/request';
import { requireUser } from '@/app/lib/session';
import { getUsage, spend } from '@/app/lib/usage';

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { uid } = await requireUser();
    const input = await readPrompt(request);
    const { q_limit, q_current } = await getUsage(uid);
    if (q_current >= q_limit) throw new AppError('limit');

    const raw = await generate({
      system: QUIZ_SYSTEM,
      prompt: quizPrompt(input),
      schema: QUIZ_SCHEMA,
    });
    const { name, questions } = parseQuiz(raw);

    const ref = quizzesOf(uid).doc();
    const usage = await spend(uid, { quizzes: 1 }, (tx) =>
      tx.create(ref, {
        name,
        questions: questions.map((question) => shuffle(question)),
        created_at: new Date(),
      }),
    );
    return NextResponse.json({ name, count: questions.length, id: ref.id, usage });
  } catch (error) {
    return errorResponse('api/gemini/quiz', error);
  }
}
