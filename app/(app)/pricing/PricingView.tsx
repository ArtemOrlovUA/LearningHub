'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useAccount } from '@/app/_components/account';
import { useToast } from '@/app/_components/useToast';
import { useI18n } from '@/app/i18n/provider';
import { isPro, PLANS } from '@/app/lib/plans';
import { piles, type Pile } from '@/app/scenes/piles';
import { addScene, isStill, spot } from '@/app/scenes/ticker';

const YAW = -0.55;

/** Both plans as piles of paper: one sheet is one flashcard. */
function PlanPiles() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    const pile = (n: number, rgb: Pile['rgb'], wait = 0): Pile => ({
      n,
      rgb,
      wait,
      top: true,
      x: 0,
      z: 0,
      w: 0,
      d: 0,
    });
    const list = [
      pile(PLANS.free.cards, [242, 240, 236]),
      pile(PLANS.free.quizzes, [150, 146, 139]),
      pile(PLANS.pro.cards, [255, 176, 102], 250),
      pile(PLANS.pro.quizzes, [150, 146, 139], 250),
    ];
    const scene = piles(canvas.current!, list);

    const arrange = () => {
      scene.resize();
      const W = el.offsetWidth,
        small = W < 760,
        half = (W + 56) / 2,
        u = Math.min(1, half / 584),
        k = (scene.k = small ? 0.56 : 0.94 * u),
        w = small ? 140 : 250;
      scene.y = scene.H - (small ? 66 : 96);
      list.forEach((pile, i) => {
        const quiz = i % 2;
        pile.w = quiz ? w * 0.56 : w;
        pile.d = quiz ? w * 0.4 : w * 0.7;
        pile.x = ((i > 1 ? half : 0) + (small ? (quiz ? 124 : 56) : (quiz ? 395 : 190) * u)) / k;
        pile.z = quiz ? -40 : 0;
      });
      if (isStill()) scene.frame(true);
    };
    const size = new ResizeObserver(arrange);
    size.observe(el);
    const stop = addScene(el, scene.frame);

    const move = (e: PointerEvent) => {
      if (!isStill()) scene.aim = YAW + (spot(e, el).x / el.offsetWidth - 0.5) * 1.1;
    };
    const leave = () => {
      scene.aim = YAW;
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      stop();
      size.disconnect();
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div ref={box} className="lamp">
      <canvas ref={canvas} aria-hidden="true" className="block h-[390px] w-full md:h-[600px]" />
    </div>
  );
}

export default function PricingView() {
  const { t } = useI18n();
  const { user, usage } = useAccount();
  const [toast, say] = useToast();
  const pro = isPro(usage);
  const soon = () => say(t.pricing.soon);

  const plans = [
    { name: t.account.free, price: t.pricing.freePrice, ...PLANS.free, current: !!user && !pro },
    { name: 'Pro', price: t.account.price, ...PLANS.pro, current: pro },
  ];

  return (
    <div className="page-body">
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 px-1 pt-3 md:px-0">
        <h1 className="title">{t.pricing.title}</h1>
        <p className="mb-1.5 max-w-[330px] text-soft">{t.pricing.text}</p>
      </header>
      <PlanPiles />
      <div className="grid gap-x-14 gap-y-11 px-1 md:grid-cols-2 md:px-0">
        {plans.map((plan, i) => (
          <section key={plan.name}>
            <h2 className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[38px] leading-[1.1] font-normal tracking-[-0.035em]">
              {plan.name}
              <span className="text-[19px] font-light tracking-[-0.01em] text-soft">
                {plan.price}
              </span>
            </h2>
            {[
              [t.pricing.cards, plan.cards],
              [t.pricing.quizzes, plan.quizzes],
            ].map(([name, value]) => (
              <p
                key={name}
                className="flex items-baseline justify-between border-t border-[#2c2c2f] py-4 text-[#d8d5cf]">
                {name}
                <span className="text-[25px] leading-[1.2] tracking-[-0.02em] text-text tabular-nums">
                  {value}
                </span>
              </p>
            ))}
            {plan.current ? (
              <p className="mt-4 flex h-[60px] items-center justify-center rounded-xl bg-[#19191b] text-dim">
                {t.pricing.current}
              </p>
            ) : i ? (
              <button type="button" onClick={soon} className="btn btn-main mt-4 h-[60px]! w-full">
                {t.common.upgrade}
              </button>
            ) : (
              !user && (
                <Link href="/login" className="btn btn-quiet mt-4 h-[60px]! w-full">
                  {t.pricing.start}
                </Link>
              )
            )}
          </section>
        ))}
      </div>
      <p className="mt-9 px-1 text-[15px] text-dim md:px-0">{t.pricing.note}</p>
      {toast}
    </div>
  );
}
