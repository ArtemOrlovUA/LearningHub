import type { Metadata } from 'next';
import Link from 'next/link';
import Dead from './_components/Dead';
import { getDict } from './i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).crash.notFound };
}

export default async function NotFound() {
  const { crash, common } = await getDict();
  return (
    <Dead title={crash.notFound} text={crash.notFoundText}>
      <Link href="/" className="btn btn-main">
        {common.home}
      </Link>
    </Dead>
  );
}
