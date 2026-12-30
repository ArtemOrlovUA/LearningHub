'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import LangSwitch from '@/app/_components/LangSwitch';
import { tilt } from '@/app/_components/tilt';
import { useI18n } from '@/app/i18n/provider';
import type { Question } from '@/app/lib/parse';
import { answerQuestion, startQuiz } from '@/app/utils/quizSlice';
import { useAppDispatch, useAppSelector } from '@/app/utils/store';
import css from './quiz.module.css';

const LONG = 90;

/** Sheets lie one under another. The answered one flies away. */
function sheetStyle(depth: number, i: number): CSSProperties {
  if (depth < 0) {
    return {
      background: 'var(--paper)',
      opacity: 0,
      transform: 'translate3d(-90%, -26%, 160px) rotateZ(-15deg)',
    };
  }
  const shade = Math.max(0.52, 1 - depth * 0.05);
  const [r, g, b] = [236, 231, 221].map((c) => Math.round(c * shade));
  return {
    background: depth ? `rgb(${r} ${g} ${b})` : 'var(--paper)',
    transform: `translate3d(0, 0, ${-depth * 15}px) rotateZ(${depth ? (Math.sin(i * 7.3) * 1.1).toFixed(2) : 0}deg)`,
  };
}

export default function QuizPlayer({ name, questions }: { name: string; questions: Question[] }) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { currentQuestionIndex, isQuizOver, score, userAnswers } = useAppSelector((s) => s.quiz);
  const at = isQuizOver ? questions.length : currentQuestionIndex;

  const [picked, setPicked] = useState<number | null>(null);
  const [showing, setShowing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const review = useRef<HTMLOListElement>(null);

  const start = useCallback(() => {
    clearTimeout(timer.current);
    setPicked(null);
    setShowing(false);
    dispatch(
      startQuiz(
        questions.map(({ question, options, correct }) => ({
          question,
          answer: options[correct],
          quiz_name: name,
        })),
      ),
    );
    scrollTo(0, 0);
  }, [dispatch, name, questions]);

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
  }, [start]);

  const pick = useCallback(
    (i: number) => {
      const answer = questions[at]?.options[i];
      if (picked !== null || answer === undefined) return;
      setPicked(i);
      // the choice stays visible for a moment before the sheet flies away
      timer.current = setTimeout(() => {
        dispatch(answerQuestion({ answer }));
        setPicked(null);
      }, 300);
    },
    [at, dispatch, picked, questions],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (/^[1-4]$/.test(e.key)) pick(Number(e.key) - 1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [pick]);

  const jump = (i: number) => {
    flushSync(() => setShowing(true));
    review.current?.children[i]?.scrollIntoView({ behavior: 'smooth' });
  };

  const current = questions[at];

  return (
    <div className="mx-auto max-w-[1680px]">
      <header className={css.head}>
        <p className="min-w-0 truncate text-[19px] font-medium">{name}</p>
        <div className="flex flex-none items-center gap-5">
          <Link
            href="/my-quizzes"
            className="flex min-h-11 items-center text-dim transition-colors hover:text-text">
            {t.quiz.exit}
          </Link>
          <div className="max-sm:hidden">
            <LangSwitch />
          </div>
        </div>
      </header>

      {current ? (
        <main className={css.ask} {...tilt}>
          <h1 aria-live="polite" className="sr-only">
            {t.quiz.question(at + 1)}. {current.question}
          </h1>
          <div className={`lamp ${css.stage}`} aria-hidden="true">
            <div className={`solid ${css.stack}`}>
              {questions.map((item, i) => (
                <div key={i} className={`sheet ${css.sheet}`} style={sheetStyle(i - at, i)}>
                  <span className={css.number}>
                    {i + 1}
                    <span>{t.quiz.of(questions.length)}</span>
                  </span>
                  <span
                    className={`${css.question} ${item.question.length > LONG ? css.long : ''}`}>
                    {i - at < 2 && item.question}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="flex flex-col gap-2.5">
              {current.options.map((option, i) => (
                <button
                  key={`${at}-${i}`}
                  type="button"
                  onClick={() => pick(i)}
                  className={`${css.option} ${picked === i ? css.picked : ''}`}>
                  <span>{i + 1}</span>
                  {option}
                </button>
              ))}
            </div>
            <p className={css.keys}>{t.quiz.keys}</p>
          </div>
        </main>
      ) : (
        <main>
          <section {...tilt} className="overflow-hidden">
            <div className={`lamp ${css.fan}`}>
              <div className="solid">
                {userAnswers.map(({ isCorrect }, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => jump(i)}
                    aria-label={`${t.quiz.question(i + 1)}, ${isCorrect ? t.quiz.correct : t.quiz.wrong}`}
                    className={`${css.card} ${isCorrect ? css.right : ''}`}
                    style={
                      {
                        '--k': i - (questions.length - 1) / 2,
                        '--up': isCorrect ? 1 : 0,
                        animationDelay: `${i * 45}ms`,
                      } as CSSProperties
                    }>
                    <span>{i + 1}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className={css.summary}>
              <h1 className="text-[19px] text-soft">
                {t.quiz.done(name)}
                <span className={`${css.score} text-text`}>
                  {score}
                  <span>
                    {t.quiz.right(questions.length)}
                    <br />
                    {Math.round((score / questions.length) * 100)}%
                  </span>
                </span>
              </h1>
              <div className="flex w-full flex-wrap gap-2 md:w-auto">
                <button
                  type="button"
                  aria-expanded={showing}
                  onClick={() => setShowing(!showing)}
                  className="btn btn-main h-[60px]! w-full sm:w-auto">
                  {showing ? t.quiz.hide : t.quiz.show}
                </button>
                <button
                  type="button"
                  onClick={start}
                  className="btn btn-quiet h-[60px]! w-full sm:w-auto">
                  {t.quiz.again}
                </button>
              </div>
            </div>
          </section>
          {showing && (
            <ol ref={review} className={css.review}>
              {questions.map((item, i) => (
                <li key={i}>
                  <span className="text-[#85827c] tabular-nums">{i + 1}</span>
                  <p>{item.question}</p>
                  <div>
                    {item.options.map((option, o) => {
                      const right = o === item.correct,
                        mine = option === userAnswers[i]?.userAnswer;
                      return (
                        <p
                          key={o}
                          className={`flex items-baseline justify-between gap-4 rounded-xl px-[18px] py-[11px] text-[17px] leading-[1.4] [overflow-wrap:anywhere] ${right ? 'bg-paper font-normal text-ink' : mine ? 'bg-active' : 'text-dim'}`}>
                          {option}
                          <span className="flex-none text-[14px] font-light">
                            {mine ? t.quiz.yours : right ? t.quiz.rightOne : ''}
                          </span>
                        </p>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </main>
      )}
    </div>
  );
}
