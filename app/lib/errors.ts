/**
 * The server answers with a code, never with a raw error text. The words a person sees
 * are in the dictionary, and the details stay in the server log.
 */
export const ERROR_CODES = [
  'auth', // not signed in
  'limit', // monthly limit reached
  'empty', // nothing to work with
  'long', // over MAX_PROMPT
  'input', // a field did not pass validation
  'busy', // the AI is overloaded or took too long
  'format', // the AI answered with something unusable
  'missing', // the card or quiz is not there
  'server', // everything else
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export const isErrorCode = (value: unknown): value is ErrorCode =>
  ERROR_CODES.includes(value as ErrorCode);

export class AppError extends Error {
  constructor(public readonly code: ErrorCode) {
    super(code);
  }
}

export const HTTP_STATUS: Record<ErrorCode, number> = {
  auth: 401,
  limit: 403,
  empty: 400,
  long: 400,
  input: 400,
  busy: 503,
  format: 502,
  missing: 404,
  server: 500,
};

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: ErrorCode };

/** Logs what is unexpected and turns any error into a code that is safe to show. */
export function toCode(where: string, error: unknown): ErrorCode {
  if (error instanceof AppError) return error.code;
  console.error(`[${where}]`, error);
  return 'server';
}

/** Changing or deleting a document that is not there. 5 is NOT_FOUND in Firestore. */
export function orMissing<T>(write: Promise<T>): Promise<T> {
  return write.catch((error) => {
    throw error?.code === 5 ? new AppError('missing') : error;
  });
}
