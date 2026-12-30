/** Characters accepted in one request, text and PDF files together. */
export const MAX_PROMPT = 250_000;
export const MAX_CARDS = 15;
export const QUIZ_SIZE = 15;
export const PAGE_SIZE = 10;
export const MAX_QUIZ_NAME = 75;

/** What each plan gives a month. The numbers a user really has live in `user_limits`. */
export const PLANS = {
  free: { cards: 120, quizzes: 15 },
  pro: { cards: 500, quizzes: 50 },
} as const;

export interface Usage {
  fc_limit: number;
  fc_current: number;
  q_limit: number;
  q_current: number;
}

export const isPro = (usage: Usage | null) => !!usage && usage.fc_limit >= PLANS.pro.cards;
