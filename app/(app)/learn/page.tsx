import type { Metadata } from 'next';
import { getDict } from '@/app/i18n/server';
import Generator from './Generator';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getDict()).nav.learn,
});

export default function LearnPage() {
  return <Generator />;
}
