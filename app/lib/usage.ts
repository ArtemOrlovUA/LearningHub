import type { Transaction } from 'firebase-admin/firestore';
import { AppError } from './errors';
import { userRef } from './firebase-admin';
import { monthOf, toUsage, type Usage } from './plans';

export async function getUsage(uid: string): Promise<Usage> {
  return toUsage((await userRef(uid).get()).data());
}

/**
 * Counts what was generated and saves it in one step: either both happen or neither.
 * The limit is checked again here, because another generation could finish in the meantime.
 */
export function spend(
  uid: string,
  amount: { cards?: number; quizzes?: number },
  save?: (tx: Transaction) => void,
): Promise<Usage> {
  const ref = userRef(uid);
  return ref.firestore.runTransaction(async (tx) => {
    const month = monthOf(new Date());
    const usage = toUsage((await tx.get(ref)).data(), month);
    usage.fc_current += amount.cards ?? 0;
    usage.q_current += amount.quizzes ?? 0;
    if (usage.fc_current > usage.fc_limit || usage.q_current > usage.q_limit) {
      throw new AppError('limit');
    }
    tx.set(ref, { month, cards: usage.fc_current, quizzes: usage.q_current }, { merge: true });
    save?.(tx);
    return usage;
  });
}
