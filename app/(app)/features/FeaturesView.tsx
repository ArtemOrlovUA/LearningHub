'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { tilt } from '@/app/_components/tilt';
import { useI18n } from '@/app/i18n/provider';
import css from './features.module.css';

const turn = (rx: number, ry: number, rz = 0) =>
  ({ '--rx': `${rx}deg`, '--ry': `${ry}deg`, '--rz': `${rz}deg` }) as CSSProperties;

const UNDER = Array.from({ length: 12 }, (_, i) => {
  const depth = 12 - i,
    shade = Math.max(0.5, 1 - depth * 0.045);
  const [r, g, b] = [236, 231, 221].map((c) => Math.round(c * shade));
  return { background: `rgb(${r} ${g} ${b})`, transform: `translate3d(0, 0, ${-depth * 9}px)` };
});

export default function FeaturesView() {
  const { t } = useI18n();
  const x = t.features;

  const question = (
    <>
      <b>4</b>
      {x.question}
    </>
  );
  const options = x.options.map((option) => <span key={option}>{option}</span>);

  return (
    <div className="page-body">
      <header className="px-1 pt-2 pb-7 md:px-0 md:pt-3 md:pb-11">
        <h1 className="title">{x.title}</h1>
      </header>
      <div className={css.grid}>
        <section {...tilt} className={`panel ${css.wide} min-[760px]:min-h-[640px]`}>
          <div>
            <h2>{x.t1}</h2>
            <p className="text-soft">{x.d1}</p>
          </div>
          <div aria-hidden="true" className={`lamp ${css.notesStage}`}>
            <div className={`solid absolute inset-0 ${css.turn}`} style={turn(12, -14)}>
              <p className={css.notes}>
                {x.page.map((part, i) =>
                  i % 2 ? (
                    <span key={i} className={css.mark}>
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                )}
              </p>
              <div className={css.made}>
                {x.qa.map(([q, a]) => (
                  <div key={q}>
                    <p className="text-[15px] leading-[1.35] text-soft">{q}</p>
                    <p className="mt-2 text-[16px] leading-[1.4] font-normal">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section {...tilt} className={`${css.half} ${css.light}`}>
          <h2>{x.t2}</h2>
          <p className="max-w-[320px]">{x.d2}</p>
          <div aria-hidden="true" className={css.pdfs}>
            <div className={`solid ${css.turn}`} style={turn(18, 16, -4)}>
              <div
                className="sheet"
                style={{
                  background: '#d9d3c7',
                  transform: 'translate3d(22px, 12px, -44px) rotateZ(5deg)',
                }}
              />
              <div
                className="sheet"
                style={{
                  background: '#eae5dc',
                  transform: 'translate3d(10px, 6px, -22px) rotateZ(2deg)',
                }}
              />
              <div className={`sheet ${css.page}`}>
                <p className="mb-3.5 text-[27px] leading-[1.1] font-medium tracking-[-0.03em] text-ink">
                  {x.docTitle}
                </p>
                {x.doc}
              </div>
            </div>
          </div>
        </section>

        <section {...tilt} className={`panel ${css.half} ${css.test}`}>
          <h2>{x.t3}</h2>
          <p className="max-w-[400px] text-soft">{x.d3}</p>
          <div aria-hidden="true" className={`lamp ${css.ask}`}>
            <div className={`solid ${css.turn}`} style={turn(9, -18)}>
              {UNDER.map((style, i) => (
                <div
                  key={i}
                  className="sheet shadow-[inset_0_0_0_1px_rgb(60_48_30/0.16)]"
                  style={style}
                />
              ))}
              <div className={`sheet ${css.question}`}>{question}</div>
            </div>
            <div className={css.options}>{options}</div>
          </div>
        </section>

        <section {...tilt} className={`panel ${css.wide} min-[760px]:min-h-[540px]`}>
          <div>
            <h2>{x.t4}</h2>
            <p className="text-soft">{x.d4}</p>
          </div>
          <div aria-hidden="true" className={`lamp ${css.screens}`}>
            <div className={`solid absolute inset-0 ${css.turn}`} style={turn(8, -16)}>
              <div className={css.laptop}>
                <div className="leading-[2.3] text-[#8c8983]">
                  <p className="mb-5 font-medium text-text">LearningHub</p>
                  <p>{t.nav.learn}</p>
                  <p className="text-text">{t.nav.cards}</p>
                  <p>{t.nav.quizzes}</p>
                  <p>{t.nav.pricing}</p>
                </div>
                <div>
                  <p className="mb-[18px] text-[27px] leading-[1.1] font-normal tracking-[-0.035em]">
                    {t.nav.cards}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {[x.qa[0][0], x.qa[1][1], x.qa[1][0], x.qa[2][0]].map((text, i) => (
                      <p
                        key={text}
                        className={`h-[118px] rounded-[9px] px-[15px] py-3.5 text-[13px] leading-[1.3] ${i === 1 ? 'bg-paper font-normal text-ink' : 'bg-[#1f1f21]'}`}>
                        {text}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
              <div className={css.phone}>
                <div className={css.question}>{question}</div>
                {options}
              </div>
            </div>
          </div>
        </section>
      </div>
      <div className="mt-10 flex flex-wrap gap-2">
        <Link href="/learn" className="btn btn-main h-[60px]! max-sm:w-full">
          {t.pricing.start}
        </Link>
        <Link href="/pricing" className="btn btn-quiet h-[60px]! max-sm:w-full">
          {x.pricing}
        </Link>
      </div>
    </div>
  );
}
