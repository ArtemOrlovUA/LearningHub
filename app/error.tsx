'use client';

import { useEffect } from 'react';
import Dead from './_components/Dead';
import { useI18n } from './i18n/provider';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  useEffect(() => console.error(error), [error]);
  return (
    <Dead title={t.crash.title} text={t.crash.text}>
      <button type="button" onClick={reset} className="btn btn-main">
        {t.common.retry}
      </button>
    </Dead>
  );
}
