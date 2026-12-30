import { NextResponse } from 'next/server';
import { AppError, HTTP_STATUS, toCode } from './errors';
import { MAX_PROMPT } from './plans';

export async function readPrompt(request: Request): Promise<string> {
  const body = await request.json().catch(() => null);
  const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) throw new AppError('empty');
  if (prompt.length > MAX_PROMPT) throw new AppError('long');
  return prompt;
}

export function errorResponse(where: string, error: unknown) {
  const code = toCode(where, error);
  return NextResponse.json({ error: code }, { status: HTTP_STATUS[code] });
}
