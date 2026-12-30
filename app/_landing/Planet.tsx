'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import { useI18n } from '@/app/i18n/provider';
import { saveDraft } from '@/app/lib/draft';
import { globe, type Globe } from '@/app/scenes/globe';
import { addScene, isStill, spot } from '@/app/scenes/ticker';
import { at } from './at';
import css from './landing.module.css';
import { landing, PLACES, VIEWS } from './text';

interface State {
  /** topic in the field */
  goal: number;
  /** topic on the cards: it changes later than the field, when the old cards are gone */
  shown: number;
  /** 0 the Earth turns, 1 cards fly out, 2 cards show answers */
  phase: 0 | 1 | 2;
  /** letters of the topic typed so far */
  typed: number;
  /** topics follow one another */
  tour: boolean;
  /** what the visitor typed, null for an example */
  own: string | null;
  turned: boolean[];
}

const START: State = {
  goal: 0,
  shown: 0,
  phase: 0,
  typed: 99,
  tour: true,
  own: null,
  turned: [false, false, false],
};

const LETTER = 42;

export default function Planet() {
  const { lang } = useI18n();
  const t = landing[lang];
  const router = useRouter();

  const [state, render] = useState(START);
  // the animation reads the state 60 times a second, between renders too
  const live = useRef(START);
  const set = useCallback((patch: Partial<State>) => {
    live.current = { ...live.current, ...patch };
    render(live.current);
  }, []);

  const sky = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const scene = useRef<Globe>(null);
  const drag = useRef<{ x: number; y: number; x0: number; y0: number; far: boolean } | null>(null);
  const clock = useRef({
    /** milliseconds in the current phase */
    ms: 0,
    last: 0,
    /** topic the Earth has to turn to once it is typed */
    due: 0 as number | null,
    /** the cursor is on a card: it is being read */
    hold: false,
  });
  const names = useRef<string[]>([]);
  names.current = t.topicList.map((topic) => topic.name);

  /** Every card shrinks into its place on the map. */
  const sink = useCallback(() => {
    const G = scene.current;
    if (!G || !cards.current || !sky.current) return;
    [...cards.current.children].forEach((node, i) => {
      const card = node as HTMLElement,
        b = at(card, sky.current!),
        p = G.see(i);
      card.style.setProperty('--fx', `${p.x - b.x - b.w / 2}px`);
      card.style.setProperty('--fy', `${p.y - b.y - b.h / 2}px`);
    });
  }, []);

  const draw = useCallback(
    (jump: boolean) => {
      const G = scene.current;
      if (!G) return;
      const s = live.current,
        time = clock.current,
        now = performance.now(),
        dt = now - time.last > 200 ? 16 : now - time.last;
      time.last = now;
      G.load();

      if (jump) {
        if (time.due !== null && !drag.current) {
          const topic = time.due;
          time.due = null;
          G.look(topic);
          G.at = topic;
          G.out = [1, 1, 1];
          set({ shown: topic, phase: 2, typed: 99, turned: START.turned });
        } else if (!s.phase) {
          G.out = [0, 0, 0];
        }
        G.frame(true);
        return;
      }

      if (!drag.current && !time.hold) time.ms += dt;
      const letters = names.current[s.goal].length;
      if (time.due !== null) {
        if (s.typed < letters) {
          const typed = Math.floor(time.ms / LETTER);
          if (typed !== s.typed) set({ typed });
        } else if (time.ms > Math.min(letters, s.typed) * LETTER + 260 && (G.tex || G.off)) {
          const topic = time.due;
          time.due = null;
          G.go(topic);
          set({ shown: topic, turned: START.turned });
        }
      } else if (s.own !== null) {
        // nobody knows where the visitor's topic happened, so the Earth just keeps turning
        if (!drag.current) G.lon += dt * 0.00005;
      } else if (!s.phase && !G.fly && !drag.current) {
        sink();
        time.ms = 0;
        requestAnimationFrame(() => {
          const free = clock.current.due === null && !drag.current && live.current.own === null;
          if (free) set({ phase: 1 });
        });
      } else if (s.phase === 1 && time.ms > 2600) {
        time.ms = 0;
        set({ phase: 2 });
      } else if (s.phase === 2 && s.tour && time.ms > 9500) {
        go(s.goal + 1);
      }

      const since = time.ms + (s.phase - 1) * 3000;
      G.out = G.out.map((v, i) => {
        const to = s.phase && since > i * 160 ? 1 : 0;
        return v + (to - v) * Math.min(1, dt / 130);
      });
      G.frame(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `go` below is stable too
    [set, sink],
  );

  /** A topic is typed, the Earth turns to its places, the cards come out of them. */
  const go = useCallback(
    (next: number, byHand = false) => {
      const goal = (next + PLACES.length) % PLACES.length,
        s = live.current;
      if (byHand) set({ tour: false });
      if (goal === s.goal && s.phase && s.own === null) return;
      sink();
      clock.current.due = goal;
      clock.current.ms = 0;
      set({ goal, phase: 0, own: null, typed: isStill() ? 99 : 0 });
      if (isStill()) draw(true);
    },
    [draw, set, sink],
  );

  useEffect(() => {
    const el = sky.current!,
      round = place.current!,
      set = cards.current!;
    const G = globe(canvas.current!, PLACES, VIEWS);
    scene.current = G;
    G.ready = () => {
      if (isStill()) draw(true);
    };
    const arrange = () => {
      const b = at(round, el);
      G.wide = el.offsetWidth > 1180;
      G.x = b.x + b.w / 2;
      G.y = b.y + b.h / 2;
      G.R = b.w * 0.47;
      G.resize();
      G.fresh();
      G.cards = [...set.children].map((node) => {
        const q = at(node as HTMLElement, el);
        return [q.x, q.y, q.w, q.h];
      });
      if (!G.fly && !drag.current) G.look(live.current.goal);
      if (isStill()) draw(true);
    };
    const size = new ResizeObserver(arrange);
    size.observe(el);
    const stop = addScene(el, draw);
    return () => {
      stop();
      size.disconnect();
    };
  }, [draw]);

  const over = (p: { x: number; y: number }) => {
    const G = scene.current;
    return !!G && Math.hypot(p.x - G.x, p.y - G.y) < G.R;
  };

  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest('button, input, a')) return;
    const p = spot(e, sky.current!);
    if (over(p)) drag.current = { ...p, x0: p.x, y0: p.y, far: false };
  };

  const move = (e: PointerEvent) => {
    const G = scene.current,
      p = spot(e, sky.current!),
      h = drag.current;
    if (!G) return;
    sky.current!.style.cursor = h?.far ? 'grabbing' : over(p) ? 'grab' : '';
    if (!h) return;
    if (!h.far) {
      if (Math.hypot(p.x - h.x0, p.y - h.y0) < 6) return;
      h.far = true;
      clock.current.due = null;
      sink();
      G.fly = null;
      set({ phase: 0, tour: false, typed: 99 });
    }
    G.turn(p.x - h.x, p.y - h.y);
    h.x = p.x;
    h.y = p.y;
    if (isStill()) draw(true);
  };

  /** Let go: the nearest topic answers. */
  const up = () => {
    const h = drag.current;
    if (!h) return;
    drag.current = null;
    sky.current!.style.cursor = '';
    if (h.far && live.current.own === null) go(scene.current!.nearest(), true);
  };

  const { goal, shown, phase, typed, tour, own, turned } = state;
  const topic = t.topicList[goal].name;
  const idea = own ?? topic.slice(0, typed);
  const keep = () => saveDraft(own ?? topic);

  return (
    <section
      ref={sky}
      className={`${css.scene} ${css.sky}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <div className={`${css.wrap} pointer-events-none relative pt-24 pb-[150px] md:pt-[150px]`}>
        <div className={css.orbit}>
          <div className={css.topic}>
            <h2 className={css.heading}>{t.earthT}</h2>
            <p className="mt-6 max-w-[430px] text-[#b4c0db]">{t.earthP}</p>
            <form
              className={css.ask}
              onSubmit={(e) => {
                e.preventDefault();
                keep();
                router.push('/learn');
              }}>
              <input
                type="text"
                value={idea}
                maxLength={999}
                aria-label={t.topicL}
                placeholder={t.topicL}
                spellCheck={false}
                autoComplete="off"
                onChange={(e) => {
                  sink();
                  clock.current.due = null;
                  set({ own: e.target.value, phase: 0, tour: false });
                }}
                onFocus={(e) => {
                  const input = e.target;
                  set({ tour: false, typed: 99 });
                  if (own === null) setTimeout(() => input.select(), 0);
                }}
              />
              <button type="submit" className="btn btn-main px-6!">
                {t.endB}
              </button>
            </form>
            <div className="mt-3.5 flex items-start justify-between gap-3 pl-6">
              <div role="group" aria-label={t.topics} className="flex flex-wrap gap-x-[22px]">
                {t.topicList.map(({ name }, i) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={own === null && i === goal}
                    onClick={() => go(i, true)}
                    className="pointer-events-auto h-11 text-left font-normal text-[#a9b6d3] transition-colors hover:text-[#edf2ff] aria-pressed:text-amber">
                    {name}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label={tour ? t.halt : t.fly}
                onClick={() => {
                  set({ tour: !tour });
                  if (!tour) go(goal + 1);
                }}
                className="pointer-events-auto grid size-11 flex-none place-items-center rounded-xl text-[#a9b6d3] transition-colors hover:bg-[#26365f]">
                <svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor">
                  <path d={tour ? 'M4 2h4v14H4zM10 2h4v14h-4z' : 'M4 1.5L16 9 4 16.5z'} />
                </svg>
              </button>
            </div>
          </div>
          <div ref={place} className={css.globe} />
          <div ref={cards} className={css.set}>
            {t.topicList[shown].cards.map((card, i) => {
              const out = phase > 0,
                back = (phase === 2) !== turned[i];
              return (
                <div
                  key={i}
                  className={`${css.fly} ${out ? css.out : ''}`}
                  style={{ '--wait': `${out ? i * 0.16 : 0}s` } as CSSProperties}>
                  <button
                    type="button"
                    tabIndex={out ? 0 : -1}
                    onClick={() =>
                      set({ tour: false, turned: turned.map((v, j) => (j === i ? !v : v)) })
                    }
                    onPointerEnter={() => {
                      clock.current.hold = true;
                    }}
                    onPointerLeave={() => {
                      clock.current.hold = false;
                    }}
                    className={`solid ${css.flip}`}
                    style={{
                      pointerEvents: out ? 'auto' : 'none',
                      transform: `rotateY(${back ? 180 : 0}deg)`,
                      transitionDelay: `${tour ? i * 0.22 : 0}s`,
                    }}>
                    <span aria-hidden={back} className={css.leaf}>
                      <span className="text-[20px] leading-[1.3] font-normal">{card.question}</span>
                      <span className="text-[16px] text-[#a9b6d3]">{card.place}</span>
                    </span>
                    <span aria-hidden={!back} className={`${css.leaf} ${css.answer}`}>
                      <span className="text-[16px] leading-[1.35] text-[#57534a]">
                        {card.question}
                      </span>
                      <span className="leading-[1.42] font-normal">{card.answer}</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {/* keeps the page of /learn ready, so that the button above opens it at once */}
      <Link href="/learn" prefetch hidden aria-hidden="true" tabIndex={-1} />
    </section>
  );
}
