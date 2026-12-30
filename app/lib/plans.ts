/** Characters accepted in one request, text and PDF files together. */
export const MAX_PROMPT = 250_000;
export const MAX_CARDS = 15;
export const QUIZ_SIZE = 15;
export const PAGE_SIZE = 10;
export const MAX_QUIZ_NAME = 75;

/** What each plan gives a month. Counted in `users/{uid}`, see `Account`. */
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

/** The document `users/{uid}`. A new user has none until the first generation. */
export interface Account {
  /** `pro` is set by hand in the Firebase console, there is no payment yet. */
  plan?: 'free' | 'pro';
  /** The month the counters belong to: in another month they start from zero. */
  month?: string;
  cards?: number;
  quizzes?: number;
}

export const monthOf = (date: Date) => date.toISOString().slice(0, 7);

export function toUsage(account: Account = {}, month = monthOf(new Date())): Usage {
  const plan = PLANS[account.plan === 'pro' ? 'pro' : 'free'];
  const counted = account.month === month ? account : {};
  return {
    fc_limit: plan.cards,
    fc_current: counted.cards ?? 0,
    q_limit: plan.quizzes,
    q_current: counted.quizzes ?? 0,
  };
}
