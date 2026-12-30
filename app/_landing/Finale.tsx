'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useI18n } from '@/app/i18n/provider';
import { saveDraft } from '@/app/lib/draft';
import { MAX_PROMPT } from '@/app/lib/plans';
import { hole, type Hole } from '@/app/scenes/hole';
import { addScene, isStill } from '@/app/scenes/ticker';
import { at } from './at';
import css from './landing.module.css';
import { landing } from './text';

const plain = (wall: string) => wall.replace(/\[|:\d+\]/g, '');

export default function Finale() {
  const { lang } = useI18n();
  const t = landing[lang];
  const [draft, setDraft] = useState('');
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<Hole>(null);

  useEffect(() => {
    const el = root.current!,
      heading = title.current!;
    const z = hole(canvas.current!, '', el.offsetWidth < 760 ? 360 : 760);
    scene.current = z;
    const arrange = () => {
      const W = el.offsetWidth,
        small = W < 760;
      z.resize();
      z.x = W / 2;
      z.y = small ? 240 : 330;
      z.r = small ? 74 : Math.min(150, W * 0.11);
      z.floor = at(heading, el).y + 6;
      if (isStill()) z.frame(true);
    };
    const size = new ResizeObserver(arrange);
    size.observe(el);
    const stop = addScene(el, z.frame);
    document.fonts.ready.then(() => z.clean());
    return () => {
      stop();
      size.disconnect();
    };
  }, []);

  useEffect(() => {
    scene.current?.say(plain(t.wall));
    if (isStill()) scene.current?.frame(true);
  }, [t]);

  // typed letters fall into the hole
  const type = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length > draft.length && !isStill()) {
      const p = at(box.current!, root.current!);
      scene.current?.feed(
        value.slice(draft.length).slice(0, 60),
        p.x + Math.min(p.w - 60, 60 + (value.length % 70) * 11),
        p.y + 50,
      );
    }
    setDraft(value);
  };

  return (
    <section ref={root} className={`${css.scene} ${css.end}`}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <div className="relative mx-auto max-w-[1040px] px-5 pt-[430px] md:px-14 md:pt-[640px]">
        <h2 ref={title} className={`${css.heading} text-center`}>
          {t.endT}
        </h2>
        <div
          ref={box}
          className="mt-9 rounded-[20px] bg-[#1d1b1a] p-5 outline-amber focus-within:outline-2 md:p-7">
          <textarea
            value={draft}
            onChange={type}
            maxLength={MAX_PROMPT}
            aria-label={t.endPh}
            placeholder={t.endPh}
            spellCheck={false}
            className="block h-28 w-full resize-none bg-transparent text-[21px] leading-[1.5] outline-0 placeholder:text-faint"
          />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <p className="text-[15px] text-dim">{t.endP}</p>
            <Link href="/learn" onClick={() => saveDraft(draft)} className="btn btn-main">
              {t.endB}
            </Link>
          </div>
        </div>
      </div>
      <footer className="relative mx-auto mt-20 flex max-w-[1328px] flex-wrap justify-between gap-x-8 gap-y-3 px-5 pb-10 text-[14px] text-faint md:px-14">
        <span>LearningHub, 2026</span>
        <span>{t.foot}</span>
      </footer>
    </section>
  );
}
