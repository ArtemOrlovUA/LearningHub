'use client';

import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type DragEvent,
} from 'react';
import { useAccount } from '@/app/_components/account';
import FlipCard from '@/app/_components/FlipCard';
import { CrossIcon } from '@/app/_components/icons';
import Notice from '@/app/_components/Notice';
import QuizPack from '@/app/_components/QuizPack';
import { tilt } from '@/app/_components/tilt';
import { useToast } from '@/app/_components/useToast';
import { useI18n } from '@/app/i18n/provider';
import { DRAFT_KEY, saveDraft } from '@/app/lib/draft';
import { isErrorCode, type ErrorCode } from '@/app/lib/errors';
import type { Card } from '@/app/lib/parse';
import { readPdf } from '@/app/lib/pdf';
import { MAX_PROMPT, type Usage } from '@/app/lib/plans';
import { hole, type Hole } from '@/app/scenes/hole';
import { addScene, isStill } from '@/app/scenes/ticker';
import css from './learn.module.css';

type Mode = 'cards' | 'quiz';

interface Pdf {
  id: number;
  name: string;
  text: string;
}

interface Quiz {
  name: string;
  count: number;
  packId: string;
}

const SEPARATOR = '\n\n';

async function request<T>(url: string, prompt: string): Promise<T & { usage: Usage }> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw isErrorCode(data?.error) ? data.error : 'server';
  return data;
}

export default function Generator() {
  const { t, lang } = useI18n();
  const { usage, setUsage } = useAccount();
  const [toast, say] = useToast();

  const [mode, setMode] = useState<Mode>('cards');
  const [text, setText] = useState('');
  const [pdfs, setPdfs] = useState<Pdf[]>([]);
  const [reading, setReading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [cards, setCards] = useState<Card[] | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const [dragging, setDragging] = useState(false);

  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const scene = useRef<Hole>(null);
  const covered = useRef(false);

  const prompt = [...pdfs.map((pdf) => pdf.text), text.trim()].filter(Boolean).join(SEPARATOR);
  const size = [...pdfs.map((pdf) => pdf.text), text].filter(Boolean).join(SEPARATOR).length;
  const full =
    !!usage &&
    (mode === 'cards' ? usage.fc_current >= usage.fc_limit : usage.q_current >= usage.q_limit);
  const off = busy || reading || full || !prompt || size > MAX_PROMPT;
  const done = !!cards || !!quiz;
  const notice: ErrorCode | null = done || busy ? null : full ? 'limit' : error;

  // text typed on the landing page continues here
  useEffect(() => {
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (!draft) return;
      localStorage.removeItem(DRAFT_KEY);
      setText(draft.slice(0, MAX_PROMPT));
      scene.current?.say(draft);
    } catch {
      // storage can be turned off, then there is no draft either
    }
  }, []);

  useEffect(() => {
    const field = fieldRef.current!,
      canvas = canvasRef.current!;
    const z = hole(canvas, '', canvas.offsetWidth < 760 ? 260 : 640);
    scene.current = z;
    const place = () => {
      z.resize();
      z.x = z.W / 2;
      z.y = z.H * 0.5;
      z.r = Math.min(z.W * 0.15, z.H * 0.27, 190);
      z.floor = z.H;
      if (isStill()) z.frame(true);
    };
    const size = new ResizeObserver(place);
    size.observe(field);
    const stop = addScene(field, (jump) => {
      if (!covered.current) z.frame(jump);
    });
    document.fonts.ready.then(() => z.clean());
    return () => {
      stop();
      size.disconnect();
    };
  }, []);

  useEffect(() => {
    covered.current = done;
  }, [done]);

  // while the AI works, letters keep falling into the hole
  useEffect(() => {
    const z = scene.current;
    if (!busy || !z || isStill()) return;
    const letters = prompt.slice(0, 5000).replace(/\s+/g, '');
    let at = 0;
    z.v = 7;
    const timer = setInterval(() => {
      z.feed(letters.slice(at, at + 26), z.W * (0.15 + 0.7 * Math.random()), z.H - 6);
      at = (at + 26) % letters.length;
    }, 90);
    return () => {
      clearInterval(timer);
      z.v = 1;
    };
  }, [busy, prompt]);

  const clear = () => {
    setCards(null);
    setQuiz(null);
    setError(null);
    setOpen({});
  };

  const type = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value,
      added = value.length - text.length,
      caret = e.target.selectionStart;
    setText(value);
    clear();
    const z = scene.current;
    if (!z) return;
    if (added > 0 && added < 40) {
      z.feed(value.slice(caret - added, caret), z.W * (0.2 + 0.6 * Math.random()), z.H - 10);
    } else {
      z.say(value.slice(0, 5000));
    }
  };

  const choose = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    clear();
  };

  const reset = () => {
    setText('');
    setPdfs([]);
    clear();
    scene.current?.say('');
  };

  const addFiles = async (list: FileList) => {
    if (busy || reading) return;
    const files = [...list],
      good = files.filter((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
    if (good.length < files.length) say(t.learn.onlyPdf);
    if (!good.length) return;

    clear();
    setReading(true);
    let total = size;
    for (const file of good) {
      try {
        const content = await readPdf(file);
        if (!content) {
          say(t.learn.scan(file.name));
          continue;
        }
        if (total + content.length + SEPARATOR.length > MAX_PROMPT) {
          say(t.learn.tooLong(file.name));
          continue;
        }
        total += content.length + SEPARATOR.length;
        setPdfs((all) => [
          ...all,
          { id: Date.now() + Math.random(), name: file.name, text: content },
        ]);
      } catch (reason) {
        console.error('PDF was not read', reason);
        say(t.learn.badPdf(file.name));
      }
    }
    setReading(false);
  };

  const generate = async () => {
    if (off) return;
    clear();
    setBusy(true);
    // the letters need a moment to fall, however fast the answer is
    const pause = new Promise((resolve) => setTimeout(resolve, isStill() ? 0 : 1600));
    try {
      if (mode === 'cards') {
        const data = await request<{ cards: Card[] }>('/api/gemini', prompt);
        await pause;
        setCards(data.cards);
        setUsage(data.usage);
      } else {
        const data = await request<Quiz>('/api/gemini/quiz', prompt);
        await pause;
        setQuiz(data);
        setUsage(data.usage);
      }
    } catch (reason) {
      setError(isErrorCode(reason) ? reason : 'server');
    } finally {
      setBusy(false);
    }
  };

  const onDrag = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    setDragging(true);
  };

  const number = (n: number) => n.toLocaleString(lang === 'uk' ? 'uk-UA' : 'en-US');

  return (
    <div
      className={css.page}
      onDragEnter={onDrag}
      onDragOver={onDrag}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void addFiles(e.dataTransfer.files);
      }}>
      <div ref={fieldRef} className={css.field}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={css.hole}
          style={{ opacity: done ? 0 : notice ? 0.25 : 1 }}
        />
        {!done && <h1 className="sr-only">{t.learn.title}</h1>}

        <div aria-live="polite">
          {cards && (
            <div className={css.result}>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <h1 className="text-[clamp(34px,3.4vw,44px)] leading-[1.04] font-normal tracking-[-0.04em]">
                  {t.learn.made(cards.length)}
                </h1>
                <Link href="/my-flashcards" className="link flex min-h-11 items-center">
                  {t.learn.all}
                </Link>
              </div>
              <div className={css.cards}>
                {cards.map((card, i) => (
                  <div
                    key={i}
                    className={css.card}
                    style={
                      {
                        '--dx': `${(1 - (i % 3)) * 100}%`,
                        '--dy': i < 3 ? '40%' : '-60%',
                        animationDelay: `${i * 80}ms`,
                      } as CSSProperties
                    }>
                    <FlipCard
                      question={card.question}
                      answer={card.answer}
                      open={!!open[i]}
                      onFlip={() => setOpen({ ...open, [i]: !open[i] })}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {quiz && (
            <div className={`${css.result} ${css.quiz}`}>
              <div>
                <h1 className="title">{t.learn.quizReady}</h1>
                <p className="mt-5 mb-8 text-[19px] text-soft">{t.learn.quizText(quiz.count)}</p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <Link href={`/quiz/${quiz.packId}`} className="btn btn-main">
                    {t.learn.start}
                  </Link>
                  <Link href="/my-quizzes" className="link flex min-h-11 items-center">
                    {t.learn.toQuizzes}
                  </Link>
                </div>
              </div>
              <div className={css.pack} {...tilt}>
                <QuizPack name={quiz.name} note={t.common.questions(quiz.count)} />
              </div>
            </div>
          )}

          {notice && (
            <div className="relative flex justify-center px-4 py-8">
              {notice === 'limit' ? (
                <Notice
                  paper
                  title={mode === 'cards' ? t.learn.noCards : t.learn.noQuizzes}
                  text={t.learn.noCardsText(
                    (mode === 'cards' ? usage?.fc_limit : usage?.q_limit) ??
                      (mode === 'cards' ? 120 : 15),
                  )}>
                  <Link href="/pricing" className="btn btn-low btn-main">
                    {t.common.upgrade}
                  </Link>
                </Notice>
              ) : notice === 'auth' ? (
                <Notice title={t.learn.signedOut} text={t.learn.signedOutText}>
                  {/* a full load, so that the server checks the session again */}
                  <a
                    href="/login?next=/learn"
                    onClick={() => saveDraft(prompt)}
                    className="btn btn-low btn-main">
                    {t.nav.login}
                  </a>
                </Notice>
              ) : (
                <Notice
                  title={notice === 'busy' ? t.learn.overloaded : t.learn.failed}
                  text={
                    notice === 'busy'
                      ? t.learn.overloadedText
                      : notice === 'long'
                        ? t.errors.long
                        : t.learn.failedText
                  }>
                  <button
                    type="button"
                    className="btn btn-low btn-raised"
                    disabled={off}
                    onClick={generate}>
                    {t.common.retry}
                  </button>
                </Notice>
              )}
            </div>
          )}
        </div>
      </div>

      <div className={css.dock}>
        <form
          className={`panel ${css.box}`}
          onSubmit={(e) => {
            e.preventDefault();
            void generate();
          }}>
          <textarea
            value={text}
            onChange={type}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void generate();
            }}
            readOnly={busy}
            maxLength={Math.max(0, MAX_PROMPT - (size - text.length))}
            aria-label={t.learn.field}
            placeholder={t.learn.ph}
            className={`${css.text} ${busy ? css.eaten : ''}`}
          />
          {pdfs.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {pdfs.map((pdf) => (
                <li
                  key={pdf.id}
                  className="inline-flex h-11 max-w-full items-center rounded-xl bg-[#2b2b2e] pl-4">
                  <span className="truncate">{pdf.name}</span>
                  <button
                    type="button"
                    className="icon"
                    disabled={busy}
                    aria-label={t.learn.remove(pdf.name)}
                    onClick={() => {
                      setPdfs(pdfs.filter((item) => item.id !== pdf.id));
                      clear();
                    }}>
                    <CrossIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={t.learn.kind}
              className="flex gap-0.5 rounded-xl bg-night p-1">
              {(['cards', 'quiz'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  disabled={busy}
                  aria-pressed={mode === item}
                  onClick={() => choose(item)}
                  className="h-11 rounded-[9px] px-[18px] text-dim transition-colors aria-pressed:bg-active aria-pressed:text-text">
                  {item === 'cards' ? t.common.cards : t.learn.quiz}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={busy || reading}
              onClick={() => fileRef.current?.click()}
              className="h-[52px] rounded-xl px-[18px] transition-colors not-disabled:hover:bg-active disabled:text-dim">
              {reading ? t.learn.reading : t.learn.choose}
            </button>
            {(text || pdfs.length > 0) && (
              <button
                type="button"
                disabled={busy || reading}
                onClick={reset}
                className="h-[52px] rounded-xl px-[18px] text-dim transition-colors not-disabled:hover:bg-active">
                {t.learn.reset}
              </button>
            )}
            <span
              className={`ml-auto px-3 text-[15px] tabular-nums ${size > MAX_PROMPT * 0.9 ? 'text-[#ff7a6b]' : size > MAX_PROMPT * 0.7 ? 'text-[#ffd24a]' : 'text-dim'}`}>
              {number(size)} / {number(MAX_PROMPT)}
            </span>
            <button type="submit" className="btn btn-main w-full md:w-auto" disabled={off}>
              {busy ? t.learn.busy : mode === 'cards' ? t.learn.genCards : t.learn.genQuiz}
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files) void addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </form>
        <p className="mt-3 text-[14px] text-[#9a9791]">{t.learn.ai}</p>
      </div>

      {dragging && <div className={css.drop}>{t.learn.drop}</div>}
      {toast}
    </div>
  );
}
