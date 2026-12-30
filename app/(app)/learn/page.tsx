import type { Metadata } from 'next';
import { getDict } from '@/app/i18n/server';
import { requirePage } from '@/app/lib/session';
import Generator from './Generator';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getDict()).nav.learn,
});

export default async function LearnPage() {
  await requirePage('/learn');
  return <Generator />;
}
