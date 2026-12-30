import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { getQuizByPackId } from '@/app/actions/quizActions';
import Notice from '@/app/_components/Notice';
import RefreshButton from '@/app/_components/RefreshButton';
import { getDict } from '@/app/i18n/server';
import StoreProvider from '@/app/utils/StoreProvider';
import QuizPlayer from './QuizPlayer';

type Props = { params: Promise<{ pack_id: string }> };

const getQuiz = cache(getQuizByPackId);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quiz = await getQuiz((await params).pack_id);
  return { title: quiz.ok ? quiz.name : (await getDict()).learn.quiz, robots: { index: false } };
}

export default async function QuizPage({ params }: Props) {
  const { pack_id } = await params;
  const quiz = await getQuiz(pack_id);

  if (!quiz.ok) {
    if (quiz.error === 'auth') redirect(`/login?next=/quiz/${encodeURIComponent(pack_id)}`);
    const t = await getDict();
    const gone = quiz.error === 'missing' || quiz.error === 'input';
    return (
      <main className="grid min-h-dvh place-items-center p-4">
        <Notice
          title={gone ? t.quiz.missing : t.quiz.failed}
          text={gone ? t.quiz.missingText : t.cards.failedText}>
          {!gone && <RefreshButton />}
          <Link href="/my-quizzes" className="btn btn-low btn-raised">
            {t.quiz.exit}
          </Link>
        </Notice>
      </main>
    );
  }

  return (
    <StoreProvider>
      <QuizPlayer name={quiz.name} questions={quiz.questions} />
    </StoreProvider>
  );
}
