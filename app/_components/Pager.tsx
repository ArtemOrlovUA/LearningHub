'use client';

import Link from 'next/link';
import { useI18n } from '@/app/i18n/provider';
import { PAGE_SIZE } from '@/app/lib/plans';

const look = 'flex h-12 items-center rounded-xl bg-surface px-5';

export default function Pager({ page, total }: { page: number; total: number }) {
  const { t } = useI18n();
  const pages = Math.ceil(total / PAGE_SIZE);
  if (pages < 2) return null;

  const step = (to: number, name: string) =>
    to < 1 || to > pages ? (
      <span aria-disabled="true" className={`${look} opacity-40`}>
        {name}
      </span>
    ) : (
      <Link href={`?page=${to}`} className={`${look} transition-colors hover:bg-active`}>
        {name}
      </Link>
    );

  return (
    <nav className="mt-10 flex flex-wrap items-center gap-2">
      {step(page - 1, t.common.prev)}
      {step(page + 1, t.common.next)}
      <span className="px-4 text-dim tabular-nums">{t.common.page(page, pages)}</span>
    </nav>
  );
}
