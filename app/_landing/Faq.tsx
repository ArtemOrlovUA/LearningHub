'use client';

import { useState } from 'react';
import { useI18n } from '@/app/i18n/provider';
import css from './landing.module.css';
import { landing } from './text';

const STAVES = 12;
const LOOK = [
  { background: '#3a3a3e', color: '#f2f0ec' },
  { background: '#232326', color: '#b9b6b0' },
  { background: '#19191b', color: '#8e8b86' },
  { background: '#141415', color: '#8e8b86' },
];

const Arrow = ({ up }: { up?: boolean }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    aria-hidden="true">
    <path d={up ? 'M9 16V2M3 8l6-6 6 6' : 'M9 2v14M3 10l6 6 6-6'} />
  </svg>
);

/** Questions sit on a drum. Every question is on it twice, so that it turns without an end. */
export default function Faq() {
  const { lang } = useI18n();
  const t = landing[lang];
  const [turn, setTurn] = useState(0);
  const count = t.faq.length;

  return (
    <section className={`${css.wrap} pt-[60px]`}>
      <h2 className={css.heading}>{t.faqT}</h2>
      <div className="mt-6 grid items-center gap-6 min-[1180px]:grid-cols-[minmax(0,1fr)_400px] min-[1180px]:gap-14">
        <div className={css.drum}>
          <div
            className="solid"
            style={{ transform: `translateZ(-212px) rotateX(${turn * 30}deg)` }}>
            {Array.from({ length: STAVES }, (_, i) => {
              let away = (((i - turn) % STAVES) + STAVES) % STAVES;
              if (away > STAVES / 2) away -= STAVES;
              const far = Math.abs(away);
              return (
                <button
                  key={i}
                  type="button"
                  aria-expanded={!far}
                  aria-hidden={far > 2}
                  tabIndex={far > 2 ? -1 : 0}
                  onClick={() => setTurn(turn + away)}
                  style={{
                    ...LOOK[Math.min(3, far)],
                    transform: `rotateX(${-i * 30}deg) translateZ(212px)`,
                  }}>
                  {t.faq[i % count][0]}
                </button>
              );
            })}
          </div>
        </div>
        <div
          aria-live="polite"
          className="flex flex-col justify-between gap-8 rounded-[20px] bg-amber p-8 text-amber-ink min-[1180px]:min-h-[340px]">
          <p className="text-[21px] leading-[1.4] font-normal md:text-[24px]">
            {t.faq[((turn % count) + count) % count][1]}
          </p>
          <div className="flex gap-2">
            {[-1, 1].map((step) => (
              <button
                key={step}
                type="button"
                aria-label={step < 0 ? t.prev : t.next}
                onClick={() => setTurn(turn + step)}
                className="grid size-14 place-items-center rounded-xl bg-amber-ink text-amber transition-transform active:scale-[.94]">
                <Arrow up={step < 0} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
