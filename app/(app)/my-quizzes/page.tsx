import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getPaginatedQuizNames } from '@/app/actions/quizActions';
import { getDict } from '@/app/i18n/server';
import { pageNumber } from '@/app/lib/page-number';
import { PAGE_SIZE } from '@/app/lib/plans';
import QuizList from './QuizList';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getDict()).nav.quizzes,
});

export default async function MyQuizzesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = pageNumber((await searchParams).page);
  const result = await getPaginatedQuizNames(page);
  if (!result.ok && result.error === 'auth') redirect('/login?next=/my-quizzes');

  // the last quiz of the last page was deleted
  const last = result.ok ? Math.max(1, Math.ceil(result.total / PAGE_SIZE)) : page;
  if (page > last) redirect(`/my-quizzes?page=${last}`);

  return (
    <QuizList
      key={page}
      page={page}
      quizzes={result.ok ? result.quizzes : null}
      total={result.ok ? result.total : undefined}
    />
  );
}
