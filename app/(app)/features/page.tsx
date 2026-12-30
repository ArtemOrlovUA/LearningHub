import type { Metadata } from 'next';
import { getDict } from '@/app/i18n/server';
import FeaturesView from './FeaturesView';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDict();
  return { title: t.nav.features, description: t.meta.features };
}

export default function FeaturesPage() {
  return <FeaturesView />;
}
