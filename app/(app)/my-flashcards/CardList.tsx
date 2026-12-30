'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import {
  deleteFlashcardAction,
  generateFlashcardAnswerAction,
  updateFlashcardAction,
  type Flashcard,
} from '@/app/actions/flashcardsActions';
import { useAccount } from '@/app/_components/account';
import ConfirmDialog from '@/app/_components/ConfirmDialog';
import FlipCard from '@/app/_components/FlipCard';
import { EditIcon, TrashIcon } from '@/app/_components/icons';
import ListHeader from '@/app/_components/ListHeader';
import Notice from '@/app/_components/Notice';
import Pager from '@/app/_components/Pager';
import RefreshButton from '@/app/_components/RefreshButton';
import { useToast } from '@/app/_components/useToast';
import { useI18n } from '@/app/i18n/provider';

interface EditorProps {
  card: Flashcard;
  onClose: () => void;
  say: (message: string) => void;
}

function CardEditor({ card, onClose, say }: EditorProps) {
  const { t } = useI18n();
  const { setUsage } = useAccount();
  const [question, setQuestion] = useState(card.question);
  const [answer, setAnswer] = useState(card.answer);
  const [writing, startWriting] = useTransition();
  const [saving, startSaving] = useTransition();
  const busy = writing || saving;

  const askAi = () =>
    startWriting(async () => {
      try {
        const result = await generateFlashcardAnswerAction(question);
        if (!result.ok) return say(t.errors[result.error]);
        setAnswer(result.answer);
        setUsage(result.usage);
      } catch {
        say(t.errors.server);
      }
    });

  const save = () =>
    startSaving(async () => {
      try {
        const result = await updateFlashcardAction(card.id, question, answer);
        if (!result.ok) return say(t.errors[result.error]);
        onClose();
      } catch {
        say(t.errors.server);
      }
    });

  return (
    <form
      className="paper flex min-w-0 flex-1 flex-col gap-3.5 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !busy) onClose();
      }}>
      <label className="text-[14px] text-ink-soft">
        {t.cards.q}
        <textarea
          autoFocus
          rows={2}
          maxLength={2000}
          value={question}
          disabled={saving}
          onChange={(e) => setQuestion(e.target.value)}
          className="field mt-1.5 resize-y"
        />
      </label>
      <label className="flex flex-1 flex-col text-[14px] text-ink-soft">
        {t.cards.a}
        <textarea
          rows={4}
          maxLength={10000}
          value={answer}
          disabled={busy}
          onChange={(e) => setAnswer(e.target.value)}
          className="field mt-1.5 flex-1 resize-y"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || !question.trim()}
          onClick={askAi}
          className="btn btn-main h-12! w-full px-[18px]! text-[16px]! sm:mr-auto sm:w-auto">
          {writing ? t.cards.writing : t.cards.ai}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={onClose}
          className="h-12 rounded-xl px-4 transition-colors hover:bg-black/5">
          {t.common.cancel}
        </button>
        <button
          type="submit"
          disabled={busy || !question.trim() || !answer.trim()}
          className="h-12 rounded-xl bg-ink px-5 font-medium text-paper transition-opacity disabled:opacity-50">
          {t.common.save}
        </button>
      </div>
    </form>
  );
}

interface Props {
  page: number;
  /** null when they did not load */
  cards: Flashcard[] | null;
  total?: number;
}

export default function CardList({ page, cards, total }: Props) {
  const { t } = useI18n();
  const [toast, say] = useToast();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [busy, startDeleting] = useTransition();

  const remove = () =>
    startDeleting(async () => {
      if (deleting === null) return;
      try {
        const result = await deleteFlashcardAction(deleting);
        if (!result.ok) say(t.errors[result.error]);
      } catch {
        say(t.errors.server);
      }
      setDeleting(null);
    });

  return (
    <div className="page-body">
      <ListHeader title={t.nav.cards} total={total} action={t.learn.genCards} href="/learn" />

      {!cards && (
        <Notice title={t.cards.failed} text={t.cards.failedText}>
          <RefreshButton />
        </Notice>
      )}
      {cards?.length === 0 && (
        <Notice paper title={t.cards.empty} text={t.cards.emptyText}>
          <Link href="/learn" className="btn btn-low btn-main">
            {t.learn.genCards}
          </Link>
        </Notice>
      )}
      {!!cards?.length && (
        <ul className="grid gap-3 md:grid-cols-2">
          {cards.map((card) => (
            <li key={card.id} className="flex min-h-[236px] min-w-0 [perspective:1600px]">
              {editing === card.id ? (
                <CardEditor card={card} say={say} onClose={() => setEditing(null)} />
              ) : (
                <FlipCard
                  question={card.question}
                  answer={card.answer}
                  open={!!open[card.id]}
                  onFlip={() => setOpen({ ...open, [card.id]: !open[card.id] })}>
                  <button
                    type="button"
                    className="icon"
                    aria-label={t.common.edit}
                    title={t.common.edit}
                    onClick={() => setEditing(card.id)}>
                    <EditIcon />
                  </button>
                  <button
                    type="button"
                    className="icon -mr-3"
                    aria-label={t.common.del}
                    title={t.common.del}
                    onClick={() => setDeleting(card.id)}>
                    <TrashIcon />
                  </button>
                </FlipCard>
              )}
            </li>
          ))}
        </ul>
      )}
      {total !== undefined && <Pager page={page} total={total} />}

      {deleting !== null && (
        <ConfirmDialog
          title={t.cards.delTitle}
          text={t.cards.delText}
          busy={busy}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
      {toast}
    </div>
  );
}
