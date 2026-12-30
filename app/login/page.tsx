import type { Metadata } from 'next';
import { getDict } from '@/app/i18n/server';
import { safePath } from '@/app/lib/safe-path';
import LoginForm from './LoginForm';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getDict()).nav.login,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string }>;
}) {
  const { next, error } = await searchParams;
  return <LoginForm next={safePath(typeof next === 'string' ? next : null)} failed={!!error} />;
}
