'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useI18n } from '@/app/i18n/provider';
import { dots, turn, type Dots } from '@/app/scenes/dots';
import { show, thing } from '@/app/scenes/figures';
import { addScene, isStill, spot } from '@/app/scenes/ticker';
import css from './landing.module.css';
import { landing } from './text';

const COLORS = ['#ffb066', '#f2f0ec', '#e58a5e'];

/** Cup, sheep, alarm clock: one figure for every question. */
function pose(scene: Dots, i: number) {
  if (i === 1) scene.to(...thing(9));
  else show(scene, i ? 7 : 1, { sway: 0.45 });
}

export default function Deck() {
  const { lang } = useI18n();
  const t = landing[lang];
  const [front, setFront] = useState(0);
  /** words of the answer written so far */
  const [said, setSaid] = useState(999);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<Dots>(null);

  useEffect(() => {
    const el = root.current!;
    const d = dots(canvas.current!, el.offsetWidth < 760 ? 1800 : 3600);
    scene.current = d;
    d.ink = '#FBEFE6';
    pose(d, 0);
    const arrange = () => {
      const W = el.offsetWidth,
        H = el.offsetHeight,
        small = W < 1000;
      d.resize();
      d.x = small ? W / 2 : W * 0.75;
      d.y = small ? H - 260 : H * 0.56;
      d.scale = small ? 120 : Math.min(250, W * 0.175);
      d.size = W < 760 ? 1.1 : 1.6;
      d.glow = 340;
      d.lamp = { x: d.x - 120, y: d.y - 160 };
      if (isStill()) d.frame(true);
    };
    const size = new ResizeObserver(arrange);
    size.observe(el);
    const stop = addScene(el, d.frame);
    return () => {
      stop();
      size.disconnect();
    };
  }, []);

  const words = t.rewrite[front][1].split(' ');
  // the answer appears word by word, as if it were being written
  useEffect(() => {
    if (said >= words.length) return;
    const timer = setTimeout(() => setSaid(said + 1), 45);
    return () => clearTimeout(timer);
  }, [said, words.length]);

  const pick = (i: number) => {
    if (i === front) return;
    setFront(i);
    setSaid(isStill() ? 999 : 1);
    if (scene.current) pose(scene.current, i);
    if (isStill()) scene.current?.frame(true);
  };

  const lean = (x: number, y: number) => {
    stage.current?.style.setProperty('--ry', `${x}deg`);
    stage.current?.style.setProperty('--rx', `${y}deg`);
  };
  const move = (e: PointerEvent) => {
    if (isStill() || e.pointerType === 'touch') return;
    const el = root.current!,
      p = spot(e, el);
    lean((p.x / el.offsetWidth - 0.3) * 16, (0.62 - p.y / el.offsetHeight) * 14);
    if (scene.current) turn(scene.current, p);
  };
  const leave = () => {
    lean(0, 0);
    if (scene.current) scene.current.ptr = null;
  };

  return (
    <section
      ref={root}
      className={`${css.scene} ${css.clay}`}
      onPointerMove={move}
      onPointerLeave={leave}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <div
        className={`${css.wrap} pointer-events-none relative pt-24 pb-[400px] md:pt-[150px] min-[1000px]:pb-[190px]`}>
        <h2 className={`${css.heading} max-w-[760px]`}>{t.editT}</h2>
        <p className="mt-5 max-w-[460px] text-[#d3b9a9]">{t.editP}</p>
        <div ref={stage} className={css.stage}>
          {t.rewrite.map(([question, answer], i) => {
            const depth = (i - front + 3) % 3,
              on = !depth;
            return (
              <button
                key={i}
                type="button"
                aria-pressed={on}
                onClick={() => pick(i)}
                className={`solid ${css.slab}`}
                style={{
                  color: '#1d120b',
                  zIndex: 3 - depth,
                  transform: on
                    ? 'rotateX(var(--rx, 0deg)) rotateY(calc(180deg + var(--ry, 0deg)))'
                    : `translate3d(${depth * 9}%, ${depth * -92}px, ${depth * -130}px) rotateZ(${depth * 2.5}deg) rotateX(calc(var(--rx, 0deg) * .6)) rotateY(calc(var(--ry, 0deg) * .6))`,
                }}>
                <span
                  aria-hidden={on}
                  className={`${css.side} text-[20px] leading-[1.3] md:text-[24px]`}
                  style={{ background: COLORS[i] }}>
                  {question}
                </span>
                <span
                  aria-hidden={!on}
                  className={`${css.side} ${css.reverse}`}
                  style={{ background: COLORS[i] }}>
                  <span className="block text-[16px] opacity-80">{question}</span>
                  <span className="mt-3 block text-[18px] leading-[1.45] md:mt-[18px] md:text-[23px]">
                    {on ? answer.split(' ').slice(0, said).join(' ') : ''}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
