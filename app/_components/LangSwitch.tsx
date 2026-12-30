'use client';

import { useI18n } from '@/app/i18n/provider';
import type { Lang } from '@/app/i18n';

const LANGS: [Lang, string][] = [
  ['uk', 'Укр'],
  ['en', 'Eng'],
];

export default function LangSwitch() {
  const { lang, t, setLang } = useI18n();
  return (
    <div
      role="group"
      aria-label={t.nav.lang}
      className="flex gap-0.5 rounded-xl bg-surface p-[3px] text-[14px]">
      {LANGS.map(([code, name]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className="h-[38px] min-w-[42px] rounded-[9px] text-dim aria-pressed:bg-active aria-pressed:text-text">
          {name}
        </button>
      ))}
    </div>
  );
}
