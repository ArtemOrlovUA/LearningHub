'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { signInAction } from '@/app/actions/authActions';
import LangSwitch from '@/app/_components/LangSwitch';
import { useI18n } from '@/app/i18n/provider';
import { DRAFT_KEY } from '@/app/lib/draft';
import { clientAuth, googleIdToken } from '@/app/lib/firebase-client';
import { hole, type Hole } from '@/app/scenes/hole';
import { addScene, isStill } from '@/app/scenes/ticker';

const GoogleLogo = () => (
  <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
    <path
      fill="#FFC107"
      d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
    />
    <path
      fill="#FF3D00"
      d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
    />
    <path
      fill="#1976D2"
      d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
    />
  </svg>
);

export default function LoginForm({ next }: { next: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const [draft, setDraft] = useState('');
  const [step, setStep] = useState<'ready' | 'google' | 'saving'>('ready');
  const [error, setError] = useState<'failed' | 'blocked' | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Hole>(null);

  useEffect(() => {
    try {
      setDraft(localStorage.getItem(DRAFT_KEY) ?? '');
    } catch {
      // storage can be turned off
    }
    try {
      clientAuth();
    } catch (reason) {
      console.error('Firebase did not start', reason);
    }
  }, []);

  useEffect(() => {
    const el = box.current!;
    const z = hole(canvas.current!, '', el.offsetWidth < 860 ? 280 : 720);
    scene.current = z;
    const place = () => {
      z.resize();
      const small = z.W < 860;
      z.x = z.W * (small ? 0.5 : 0.72);
      z.y = small ? 230 : z.H * 0.47;
      z.r = small ? 74 : Math.min(z.W * 0.125, z.H * 0.22);
      z.floor = small ? 420 : 1e9;
      if (isStill()) z.frame(true);
    };
    const size = new ResizeObserver(place);
    size.observe(el);
    const stop = addScene(el, z.frame);
    document.fonts.ready.then(() => z.clean());
    return () => {
      stop();
      size.disconnect();
    };
  }, []);

  useEffect(() => {
    scene.current?.say(draft || t.login.words);
    if (isStill()) scene.current?.frame(true);
  }, [draft, t]);

  const signIn = async () => {
    setStep('google');
    setError(null);
    try {
      const token = await googleIdToken();
      setStep('saving');
      const result = await signInAction(token);
      // the button stays busy while the next page opens
      if (result.ok) return router.replace(next);
      setError('failed');
    } catch (reason) {
      const code = (reason as { code?: string }).code;
      // the button was pressed again: the new window has taken over
      if (code === 'auth/cancelled-popup-request') return;
      if (code !== 'auth/popup-closed-by-user') {
        console.error('Sign in failed', reason);
        setError(code === 'auth/popup-blocked' ? 'blocked' : 'failed');
      }
    }
    setStep('ready');
  };

  return (
    <div ref={box} className="relative flex min-h-dvh flex-col overflow-hidden">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <header className="relative flex items-center justify-between px-5 py-3 min-[860px]:px-14 min-[860px]:py-7">
        <Link href="/" className="text-[19px] font-medium tracking-[-0.01em]">
          LearningHub
        </Link>
        <LangSwitch />
      </header>
      <main className="relative flex flex-1 flex-col justify-end px-5 pt-[400px] pb-7 min-[860px]:w-[600px] min-[860px]:justify-center min-[860px]:px-14 min-[860px]:pt-6 min-[860px]:pb-14">
        <h1 className="title">{t.login.title}</h1>
        <p className="mt-[22px] max-w-[380px] text-[19px] text-soft">
          {draft ? t.login.draft : t.login.plain}
        </p>
        <div className="mt-7 flex flex-col gap-2 min-[860px]:mt-11 min-[860px]:w-[340px]">
          <button
            type="button"
            disabled={step === 'saving'}
            onClick={signIn}
            className="paper flex h-16 items-center justify-center gap-3.5 rounded-xl! text-[18px] font-medium transition-[filter] not-disabled:hover:brightness-106 disabled:opacity-80">
            <GoogleLogo />
            {t.login[step === 'ready' ? 'google' : step === 'google' ? 'opening' : 'saving']}
          </button>
          <Link href="/" className="btn font-normal text-soft hover:bg-raised">
            {t.common.home}
          </Link>
        </div>
        <p role="alert" className="mt-2 min-h-6 text-amber">
          {error && t.login[error]}
        </p>
      </main>
      <p className="relative px-5 pb-6 text-[14px] text-dim min-[860px]:px-14 min-[860px]:pb-9">
        {t.login.note}
      </p>
    </div>
  );
}
