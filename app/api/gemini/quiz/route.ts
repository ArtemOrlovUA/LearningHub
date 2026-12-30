import { NextResponse } from 'next/server';
import { generate } from '@/app/lib/ai';
import { AppError } from '@/app/lib/errors';
import { parseQuiz, questionToRow, shuffle } from '@/app/lib/parse';
import { QUIZ_SCHEMA, QUIZ_SYSTEM, quizPrompt } from '@/app/lib/prompts';
import { errorResponse, readPrompt } from '@/app/lib/request';
import { requireUser } from '@/app/lib/session';
import { addUsage, getUsage } from '@/app/lib/usage';

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireUser();
    const input = await readPrompt(request);
    const { q_limit, q_current } = await getUsage(supabase, user.id);
    if (q_current >= q_limit) throw new AppError('limit');

    const raw = await generate({
      system: QUIZ_SYSTEM,
      prompt: quizPrompt(input),
      schema: QUIZ_SCHEMA,
    });
    const { name, questions } = parseQuiz(raw);

    const pack_id = crypto.randomUUID();
    const now = Date.now();
    const { error } = await supabase.from('quizzes').insert(
      questions.map((question, i) => ({
        ...questionToRow(shuffle(question)),
        user_id: user.id,
        pack_id,
        quiz_name: name,
        // a millisecond apart, so that the questions keep their order
        created_at: new Date(now + i).toISOString(),
      })),
    );
    if (error) throw error;

    const usage = await addUsage(supabase, user.id, 'q_current', 1);
    return NextResponse.json({ name, count: questions.length, packId: pack_id, usage });
  } catch (error) {
    return errorResponse('api/gemini/quiz', error);
  }
}
