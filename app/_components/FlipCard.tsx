'use client';

import type { ReactNode } from 'react';
import { useI18n } from '@/app/i18n/provider';
import css from './FlipCard.module.css';

interface Props {
  question: string;
  answer: string;
  open: boolean;
  onFlip: () => void;
  /** buttons in the corner of both sides */
  children?: ReactNode;
}

const size = (answer: string) =>
  answer.length > 70
    ? 'text-[17px] leading-[1.4]'
    : answer.length > 26
      ? 'text-[24px]'
      : 'text-[30px]';

export default function FlipCard({ question, answer, open, onFlip, children }: Props) {
  const { t } = useI18n();
  return (
    <div className={`${css.card} solid ${open ? css.turned : ''}`}>
      <div className={`${css.face} panel ${open ? css.away : ''}`}>
        <p className="text-[23px] leading-[1.28] tracking-[-0.015em] [overflow-wrap:anywhere]">
          {question}
        </p>
        <div className="flex min-h-11 items-center text-dim">
          <button type="button" className={css.cover} aria-expanded={false} onClick={onFlip}>
            {t.common.show}
          </button>
          {children}
        </div>
      </div>
      <div className={`${css.face} ${css.back} paper ${open ? '' : css.away}`}>
        <div className="[overflow-wrap:anywhere]">
          <p className="text-[15px] leading-[1.4] text-ink-soft">{question}</p>
          <p className={`mt-3 leading-[1.22] font-normal tracking-[-0.015em] ${size(answer)}`}>
            {answer}
          </p>
        </div>
        <div className="flex min-h-11 items-center text-ink-soft">
          <button type="button" className={css.cover} aria-expanded onClick={onFlip}>
            {t.common.hide}
          </button>
          {children}
        </div>
      </div>
    </div>
  );
}
