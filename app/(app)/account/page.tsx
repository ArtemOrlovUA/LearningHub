import type { Metadata } from 'next';
import { getDict } from '@/app/i18n/server';
import { requirePage } from '@/app/lib/session';
import AccountView from './AccountView';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getDict()).nav.account,
});

export default async function AccountPage() {
  await requirePage('/account');
  return <AccountView />;
}
