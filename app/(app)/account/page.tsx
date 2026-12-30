import type { Metadata } from 'next';
import { getDict } from '@/app/i18n/server';
import AccountView from './AccountView';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getDict()).nav.account,
});

export default function AccountPage() {
  return <AccountView />;
}
