'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useI18n } from '@/app/i18n/provider';
import { PLANS } from '@/app/lib/plans';
import { piles, type Pile } from '@/app/scenes/piles';
import { addScene, isStill, spot } from '@/app/scenes/ticker';
import css from './landing.module.css';
import { landing } from './text';

const YAW = -0.55;

export default function Plans() {
  const { t: common, lang } = useI18n();
  const t = landing[lang];
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!,
      cv = canvas.current!;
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
      pile(PLANS.free.quizzes, [127, 190, 158]),
      pile(PLANS.pro.cards, [255, 176, 102], 250),
      pile(PLANS.pro.quizzes, [127, 190, 158], 250),
    ];
    const s = piles(cv, list);

    const arrange = () => {
      s.resize();
      const W = cv.offsetWidth,
        small = W < 760,
        inner = Math.min(1328, W) - (small ? 40 : 112),
        half = inner / 2 + (small ? 10 : 20),
        k = (s.k = small ? 0.62 : Math.min(1.04, W / 1380)),
        w = small ? 150 : 290,
        // the same places on a narrower page
        f = Math.min(1, half / 684);
      s.x = (W - inner) / 2;
      s.y = cv.offsetHeight - (small ? 60 : 96);
      s.rule = small
        ? null
        : { line: 'rgba(166,191,177,.13)', text: 'rgba(166,191,177,.75)', x: 56 };
      list.forEach((p, i) => {
        const quiz = i % 2;
        p.w = quiz ? w * 0.52 : w;
        p.d = w * 0.7 * (quiz ? 0.62 : 1);
        p.x = ((i > 1 ? half : 0) + (small ? (quiz ? 128 : 55) : (quiz ? 440 : 190) * f)) / k;
        p.z = quiz ? -40 : 0;
      });
      if (isStill()) s.frame(true);
    };
    const size = new ResizeObserver(arrange);
    size.observe(cv);
    const stop = addScene(cv, s.frame);

    const move = (e: PointerEvent) => {
      if (!isStill()) s.aim = YAW + (spot(e, el).x / el.offsetWidth - 0.5) * 1.1;
    };
    const leave = () => {
      s.aim = YAW;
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

  const plans = [
    { name: t.free, price: common.pricing.freePrice, ...PLANS.free },
    { name: 'Pro', price: common.account.price, ...PLANS.pro },
  ];

  return (
    <section id="pricing" ref={root} className={`${css.scene} ${css.moss}`}>
      <div className={`${css.wrap} relative pt-24 md:pt-[150px]`}>
        <h2 className={`${css.heading} max-w-[980px]`}>{t.priceT}</h2>
        <p className="mt-5 max-w-[460px] text-[#a6bfb1]">{t.pileP}</p>
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`${css.piles} block h-[430px] w-full md:h-[690px]`}
      />
      <div
        className={`${css.wrap} grid grid-cols-2 gap-5 pt-6 pb-28 md:gap-10 md:pt-8 md:pb-[170px]`}>
        {plans.map((plan, i) => (
          <div
            key={plan.name}
            className="flex min-w-0 flex-wrap items-end justify-between gap-6 max-md:flex-col max-md:items-stretch">
            <div>
              <h3 className="text-[25px] leading-[1.15] tracking-[-0.02em] md:text-[34px]">
                {plan.name}
              </h3>
              <p className="mt-2.5 text-[15px] text-[#a6bfb1] md:text-[17px]">
                {plan.price}
                <br />
                {plan.cards} {t.fcMonth}
                <br />
                {plan.quizzes} {t.qMonth}
              </p>
            </div>
            <Link
              href={i ? '/pricing' : '/learn'}
              className={`btn max-md:px-1.5! max-md:text-[14px]! ${i ? 'btn-main' : css.green}`}>
              {i ? common.common.upgrade : t.start}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
