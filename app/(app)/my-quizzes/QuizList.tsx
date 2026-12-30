'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { deleteQuiz, renameQuiz, type QuizName } from '@/app/actions/quizActions';
import ConfirmDialog from '@/app/_components/ConfirmDialog';
import { EditIcon, TrashIcon } from '@/app/_components/icons';
import ListHeader from '@/app/_components/ListHeader';
import Notice from '@/app/_components/Notice';
import Pager from '@/app/_components/Pager';
import QuizPack from '@/app/_components/QuizPack';
import RefreshButton from '@/app/_components/RefreshButton';
import { tilt } from '@/app/_components/tilt';
import { useToast } from '@/app/_components/useToast';
import { useI18n } from '@/app/i18n/provider';
import { MAX_QUIZ_NAME } from '@/app/lib/plans';

interface RenameProps {
  quiz: QuizName;
  onClose: () => void;
  say: (message: string) => void;
}

function RenameForm({ quiz, onClose, say }: RenameProps) {
  const { t } = useI18n();
  const [name, setName] = useState(quiz.quiz_name);
  const [busy, start] = useTransition();

  const save = () =>
    start(async () => {
      try {
        const result = await renameQuiz({ pack_id: quiz.pack_id, new_name: name });
        if (!result.ok) return say(t.errors[result.error]);
        onClose();
      } catch {
        say(t.errors.server);
      }
    });

  return (
    <form
      className="flex min-h-[71px] flex-wrap items-center gap-2 py-2.5"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}>
      <input
        autoFocus
        value={name}
        maxLength={MAX_QUIZ_NAME}
        disabled={busy}
        autoComplete="off"
        aria-label={t.quizzes.renameOf(quiz.quiz_name)}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose();
        }}
        className="field h-12 min-w-[180px] flex-1 py-0! text-[19px]!"
      />
      <button
        type="submit"
        disabled={busy || !name.trim()}
        className="btn btn-main h-12! px-5! text-[16px]!">
        {t.common.save}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onClose}
        className="h-12 rounded-xl px-3.5 transition-colors hover:bg-active">
        {t.common.cancel}
      </button>
    </form>
  );
}

interface Props {
  page: number;
  /** null when they did not load */
  quizzes: QuizName[] | null;
  total?: number;
}

export default function QuizList({ page, quizzes, total }: Props) {
  const { t } = useI18n();
  const [toast, say] = useToast();
  const [picked, setPicked] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<QuizName | null>(null);
  const [busy, startDeleting] = useTransition();

  // the picked quiz can be deleted, then the first one takes its place
  const current = quizzes?.find((quiz) => quiz.pack_id === picked) ?? quizzes?.[0];

  const remove = () =>
    startDeleting(async () => {
      if (!deleting) return;
      try {
        const result = await deleteQuiz({ pack_id: deleting.pack_id });
        if (!result.ok) say(t.errors[result.error]);
      } catch {
        say(t.errors.server);
      }
      setDeleting(null);
    });

  return (
    <div className="page-body">
      <ListHeader title={t.nav.quizzes} total={total} action={t.learn.genQuiz} href="/learn" />

      {!quizzes && (
        <Notice title={t.quizzes.failed} text={t.cards.failedText}>
          <RefreshButton />
        </Notice>
      )}
      {quizzes?.length === 0 && (
        <Notice paper title={t.quizzes.empty} text={t.quizzes.emptyText}>
          <Link href="/learn" className="btn btn-low btn-main">
            {t.learn.genQuiz}
          </Link>
        </Notice>
      )}
      {quizzes && current && (
        <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_500px]">
          <div className="max-xl:order-1">
            <ul>
              {quizzes.map((quiz) => {
                const on = quiz === current;
                const look = () => {
                  if (!editing) setPicked(quiz.pack_id);
                };
                return (
                  <li
                    key={quiz.pack_id}
                    className="min-h-[72px] border-t border-line"
                    onPointerEnter={(e) => e.pointerType !== 'touch' && look()}
                    onFocus={look}>
                    {editing === quiz.pack_id ? (
                      <RenameForm quiz={quiz} say={say} onClose={() => setEditing(null)} />
                    ) : (
                      <div className="flex min-h-[71px] items-center gap-1">
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={look}
                          className={`min-h-[60px] min-w-0 flex-1 py-2.5 text-left text-[23px] leading-[1.25] tracking-[-0.02em] [overflow-wrap:anywhere] transition-colors ${on ? 'font-normal' : 'text-dim'}`}>
                          {quiz.quiz_name}
                        </button>
                        <span className={`flex ${on ? 'text-soft' : 'text-[#85827c]'}`}>
                          <button
                            type="button"
                            className="icon"
                            aria-label={t.quizzes.renameOf(quiz.quiz_name)}
                            title={t.common.rename}
                            onClick={() => {
                              setPicked(quiz.pack_id);
                              setEditing(quiz.pack_id);
                            }}>
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="icon"
                            aria-label={t.quizzes.delOf(quiz.quiz_name)}
                            title={t.common.del}
                            onClick={() => setDeleting(quiz)}>
                            <TrashIcon />
                          </button>
                        </span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {total !== undefined && <Pager page={page} total={total} />}
          </div>
          <section
            {...tilt}
            aria-label={current.quiz_name}
            className="panel overflow-hidden xl:sticky xl:top-8">
            <div className="h-[330px] md:h-[380px] xl:h-[520px]">
              <QuizPack name={current.quiz_name} />
            </div>
            <div className="px-7 pb-7">
              <Link href={`/quiz/${current.pack_id}`} className="btn btn-main h-[60px]! w-full">
                {t.learn.start}
              </Link>
            </div>
          </section>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          title={t.quizzes.delTitle(deleting.quiz_name)}
          text={t.quizzes.delText}
          busy={busy}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
      {toast}
    </div>
  );
}
