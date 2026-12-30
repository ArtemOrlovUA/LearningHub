import { AppError } from './errors';

// Server actions are public endpoints: their types do not protect them, so every argument is checked.

export function checkText(value: unknown, max: number): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > max) throw new AppError('input');
  return text;
}

/** An id becomes a part of a Firestore path, so a slash or dots must never get there. */
export function checkId(value: unknown): string {
  if (typeof value !== 'string' || !/^[A-Za-z0-9-]{1,100}$/.test(value)) {
    throw new AppError('input');
  }
  return value;
}
