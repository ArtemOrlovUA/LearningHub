import type { Metadata } from 'next';
import { getDict } from '@/app/i18n/server';
import PricingView from './PricingView';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDict();
  return { title: t.nav.pricing, description: t.meta.pricing };
}

export default function PricingPage() {
  return <PricingView />;
}
