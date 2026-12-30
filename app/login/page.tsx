import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getDict } from '@/app/i18n/server';
import { getUser } from '@/app/lib/session';
import { safePath } from '@/app/lib/safe-path';
import LoginForm from './LoginForm';

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getDict()).nav.login,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const path = safePath(typeof next === 'string' ? next : null);
  if (await getUser()) redirect(path);
  return <LoginForm next={path} />;
}
