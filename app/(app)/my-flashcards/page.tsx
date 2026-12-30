import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getPaginatedFlashcards } from '@/app/actions/flashcardsActions';
import { getDict } from '@/app/i18n/server';
import { pageNumber } from '@/app/lib/page-number';
import { PAGE_SIZE } from '@/app/lib/plans';
import CardList from './CardList';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getDict()).nav.cards,
});

export default async function MyFlashcardsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = pageNumber((await searchParams).page);
  const result = await getPaginatedFlashcards(page);
  if (!result.ok && result.error === 'auth') redirect('/login?next=/my-flashcards');

  // the last card of the last page was deleted
  const last = result.ok ? Math.max(1, Math.ceil(result.total / PAGE_SIZE)) : page;
  if (page > last) redirect(`/my-flashcards?page=${last}`);

  return (
    <CardList
      key={page}
      page={page}
      cards={result.ok ? result.cards : null}
      total={result.ok ? result.total : undefined}
    />
  );
}
