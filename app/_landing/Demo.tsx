'use client';

import { useState } from 'react';
import { useI18n } from '@/app/i18n/provider';
import css from './landing.module.css';
import { landing } from './text';

/** Material on the left, the cards made from it on the right. An open card shows its place in the text. */
export default function Demo() {
  const { t: common, lang } = useI18n();
  const t = landing[lang];
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(0);
  const sample = t.samples[at];

  return (
    <section id="features" className={`${css.wrap} scroll-mt-0 pt-[72px] md:pt-[120px]`}>
      <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-5">
        <h2 className="max-w-[720px] text-[clamp(32px,3.9vw,54px)] leading-[1.1] font-normal tracking-[-0.025em] text-balance">
          {t.demoT}
        </h2>
        <p className="max-w-[380px] text-soft">{t.demoP}</p>
      </div>
      <div role="group" aria-label={t.demoT} className="mt-12 grid gap-2 sm:grid-cols-3">
        {t.samples.map((item, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === at}
            onClick={() => {
              setAt(i);
              setOpen(0);
            }}
            className="rounded-xl bg-[#19191b] px-5 py-4 text-left transition-colors hover:bg-[#29292b] aria-pressed:bg-active">
            <span className="block font-normal">{item.name}</span>
            <span className="mt-0.5 block text-[14px] text-dim">{item.kind}</span>
          </button>
        ))}
      </div>
      <div className="mt-2 grid gap-2 min-[900px]:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="rounded-xl bg-paper p-6 text-[#3b382f] sm:p-8 min-[900px]:min-h-[456px]">
          <p className="text-[21px] font-medium text-ink">{sample.name}</p>
          {sample.text ? (
            <p className="mt-4 leading-[1.7]">
              {sample.text.split(/\[([^\]]+)\]/).map((part, i) => {
                if (i % 2 === 0) return part;
                const k = part.lastIndexOf(':'),
                  on = Number(part.slice(k + 1)) === open;
                return (
                  <mark
                    key={i}
                    className={`rounded-[4px] px-1 py-0.5 whitespace-nowrap text-amber-ink transition-colors ${on ? 'bg-amber' : 'bg-[#e3ded3]'}`}>
                    {part.slice(0, k)}
                  </mark>
                );
              })}
            </p>
          ) : (
            <p className="mt-4 max-w-[300px] leading-[1.6] text-ink-soft">{t.bare}</p>
          )}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {sample.qa.map(([question, answer], i) => (
            <button
              key={question}
              type="button"
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? -1 : i)}
              className={`flex flex-col justify-between gap-5 rounded-xl p-6 text-left transition-colors hover:bg-[#29292b] sm:min-h-56 ${open === i ? 'bg-[#29292b]' : 'bg-[#19191b]'}`}>
              <span className="text-[19px] leading-[1.4]">{question}</span>
              {open === i ? (
                <span className="leading-[1.45] font-normal text-amber-light">{answer}</span>
              ) : (
                <span className="block w-full text-[15px] text-dim">
                  {common.common.show}
                  <span
                    aria-hidden="true"
                    className={css.hidden}
                    style={{ width: `${Math.min(96, 34 + answer.length * 1.1)}%` }}
                  />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
