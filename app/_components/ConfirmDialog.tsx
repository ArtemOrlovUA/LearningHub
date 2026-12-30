'use client';

import { useEffect, useRef } from 'react';
import { useI18n } from '@/app/i18n/provider';

interface Props {
  title: string;
  text: string;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before deleting. The browser keeps focus inside, and Escape closes it. */
export default function ConfirmDialog({ title, text, busy, onConfirm, onClose }: Props) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-labelledby="confirm-title"
      className="dialog panel">
      <h2
        id="confirm-title"
        className="text-[25px] leading-[1.2] font-normal tracking-[-0.02em] [overflow-wrap:anywhere]">
        {title}
      </h2>
      <p className="mt-3 text-soft">{text}</p>
      <div className="mt-7 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-low btn-raised"
          onClick={() => ref.current?.close()}>
          {t.common.cancel}
        </button>
        <button type="button" className="btn btn-low btn-main" disabled={busy} onClick={onConfirm}>
          {t.common.del}
        </button>
      </div>
    </dialog>
  );
}
