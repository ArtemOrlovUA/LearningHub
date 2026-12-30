'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import LangSwitch from '@/app/_components/LangSwitch';
import { useI18n } from '@/app/i18n/provider';
import { grab, letGo, turn } from '@/app/scenes/dots';
import { addScene, isStill, spot } from '@/app/scenes/ticker';
import css from './landing.module.css';
import { spotlight, type FoundCard } from './spotlight';
import { landing } from './text';

export default function Hero({ signedIn }: { signedIn: boolean }) {
  const { t: common, lang } = useI18n();
  const t = landing[lang];
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLCanvasElement>(null);
  const dotsCanvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof spotlight>>(null);
  const [card, setCard] = useState<FoundCard | null>(null);

  useEffect(() => {
    const el = root.current!;
    const s = spotlight(el, box.current!, wall.current!, dotsCanvas.current!, '', setCard);
    scene.current = s;
    const size = new ResizeObserver(s.layout);
    size.observe(el);
    const stop = addScene(el, s.frame);
    document.fonts.ready.then(s.layout);
    return () => {
      stop();
      size.disconnect();
    };
  }, []);

  useEffect(() => {
    setCard(null);
    scene.current?.say(t.wall);
  }, [t]);

  const move = (e: PointerEvent) => {
    const s = scene.current;
    if (!s) return;
    const p = spot(e, root.current!);
    s.light(p);
    turn(s.figure, p);
    if (isStill()) s.frame(true);
  };
  const leave = () => {
    const s = scene.current;
    if (!s) return;
    s.light(null);
    s.figure.held = s.figure.ptr = null;
  };

  return (
    <section
      ref={root}
      className={css.hero}
      onPointerMove={move}
      onPointerDown={(e) => {
        move(e);
        if (scene.current) grab(scene.current.figure, spot(e, root.current!));
      }}
      onPointerUp={() => scene.current && letGo(scene.current.figure)}
      onPointerCancel={leave}
      onPointerLeave={leave}>
      <canvas ref={wall} aria-hidden="true" className="absolute inset-0 size-full" />
      <canvas ref={dotsCanvas} aria-hidden="true" className="absolute inset-0 size-full" />

      <header className="relative flex h-20 items-center justify-between gap-4 bg-night px-5 md:px-14">
        <Link href="/" className="text-[19px] font-medium">
          LearningHub
        </Link>
        <div className="flex items-center gap-2 md:gap-7">
          <nav className="flex gap-7 text-[15px] max-md:hidden">
            <a href="#features" className="flex min-h-11 items-center hover:text-amber">
              {common.nav.features}
            </a>
            <a href="#pricing" className="flex min-h-11 items-center hover:text-amber">
              {common.nav.pricing}
            </a>
          </nav>
          <LangSwitch />
          <Link
            href={signedIn ? '/learn' : '/login'}
            className="flex h-11 items-center rounded-xl bg-surface px-4 text-[15px] whitespace-nowrap transition-colors hover:bg-active">
            {signedIn ? common.nav.learn : common.nav.login}
          </Link>
        </div>
      </header>

      <div className="relative px-5 md:px-14">
        <div ref={box} className={css.pitch}>
          <h1>{t.h1}</h1>
          <p className="mt-7 max-w-[520px] text-[20px] text-soft">{t.sub}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3.5">
            <Link href="/learn" className="btn btn-main">
              {t.start}
            </Link>
            <p className="max-w-[250px] text-[15px] leading-[1.45] text-soft">{t.hint}</p>
          </div>
        </div>
      </div>

      {card && (
        <div className={css.found} style={{ transform: `translate(${card.x}px, ${card.y}px)` }}>
          <p className="text-[15px] leading-[1.4] text-[#57534a]">{t.wallCards[card.id][0]}</p>
          <p className="mt-2.5 text-[18px] leading-[1.4] font-normal">{t.wallCards[card.id][1]}</p>
        </div>
      )}
    </section>
  );
}
