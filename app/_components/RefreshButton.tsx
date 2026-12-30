'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useI18n } from '@/app/i18n/provider';

export default function RefreshButton() {
  const { t } = useI18n();
  const router = useRouter();
  const [busy, start] = useTransition();
  return (
    <button
      type="button"
      className="btn btn-low btn-raised"
      disabled={busy}
      onClick={() => start(() => router.refresh())}>
      {busy ? t.common.loading : t.common.refresh}
    </button>
  );
}
