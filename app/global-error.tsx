'use client';

import { useEffect, useState } from 'react';
import Dead from './_components/Dead';
import { dict, pickLang, type Lang } from './i18n';
import './globals.css';

/** Shown when the root layout itself fails, so nothing from it can be used here. */
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  const [lang, setLang] = useState<Lang>('en');
  useEffect(() => {
    console.error(error);
    setLang(pickLang(navigator.language));
  }, [error]);
  const t = dict[lang];
  return (
    <html lang={lang}>
      <body>
        <Dead title={t.crash.title} text={t.crash.text}>
          <button type="button" onClick={reset} className="btn btn-main">
            {t.common.retry}
          </button>
        </Dead>
      </body>
    </html>
  );
}
