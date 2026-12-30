import { NextResponse } from 'next/server';
import { generate } from '@/app/lib/ai';
import { AppError } from '@/app/lib/errors';
import { parseCards } from '@/app/lib/parse';
import { MAX_CARDS } from '@/app/lib/plans';
import { CARD_SCHEMA, CARD_SYSTEM, cardPrompt } from '@/app/lib/prompts';
import { errorResponse, readPrompt } from '@/app/lib/request';
import { requireUser } from '@/app/lib/session';
import { addUsage, getUsage } from '@/app/lib/usage';

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireUser();
    const input = await readPrompt(request);
    const { fc_limit, fc_current } = await getUsage(supabase, user.id);
    const max = Math.min(MAX_CARDS, fc_limit - fc_current);
    if (max <= 0) throw new AppError('limit');

    const raw = await generate({
      system: CARD_SYSTEM,
      prompt: cardPrompt(input, max),
      schema: CARD_SCHEMA,
    });
    const cards = parseCards(raw, max);

    const pack_id = `pack-${crypto.randomUUID()}`;
    const now = Date.now();
    const { error } = await supabase.from('flashcards').insert(
      cards.map((card, i) => ({
        ...card,
        user_id: user.id,
        pack_id,
        // newest first in the list: a millisecond apart keeps the order of the pack
        created_at: new Date(now - i).toISOString(),
      })),
    );
    if (error) throw error;

    const usage = await addUsage(supabase, user.id, 'fc_current', cards.length);
    return NextResponse.json({
      cards: cards.map(({ question, answer }) => ({ question, answer })),
      usage,
    });
  } catch (error) {
    return errorResponse('api/gemini', error);
  }
}
