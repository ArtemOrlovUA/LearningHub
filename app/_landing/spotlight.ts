import { dots } from '@/app/scenes/dots';
import { show } from '@/app/scenes/figures';
import { font } from '@/app/scenes/font';
import { isStill } from '@/app/scenes/ticker';
import { at } from './at';

interface Word {
  s: string;
  /** punctuation right after a marked word */
  tail: string;
  w: number;
  ww: number;
  /** number of the card, -1 for an ordinary word */
  id: number;
  x: number;
  y: number;
  /** how far the highlight has grown, 0 to 1 */
  h: number;
  on: boolean;
  /** opacity: words fade around the figure */
  a: number;
  /** number in the text, which repeats until the page is full */
  n: number;
}

const RADIUS = 210;
/** milliseconds: the light goes to a word, then stays there while the card is read */
const TRAVEL = 1500;
const READ = 5200;
/** the page fades out or in */
const FADE = 350;
/** free space between a card and the headline with everything under it */
const GAP = 24;
const smooth = (k: number) => k * k * (3 - 2 * k);

/**
 * The first screen: a page of text in the dark and a light that goes from one marked word to the next
 * by itself. The word it reaches turns into a flashcard, and its dots build a figure.
 */
export function spotlight(
  root: HTMLElement,
  box: HTMLElement,
  wall: HTMLCanvasElement,
  dotsCanvas: HTMLCanvasElement,
  cards: HTMLElement,
) {
  const c = wall.getContext('2d')!,
    base = document.createElement('canvas'),
    figure = dots(dotsCanvas, root.offsetWidth < 760 ? 2200 : 4200),
    lamp = { x: 0, y: 0 },
    from = { x: 0, y: 0 };
  let text = '',
    W = 0,
    H = 0,
    face = '',
    F = { x: 0, y: 0, r: 0 },
    source: string[] = [],
    /** word of the text that the page starts with */
    first = 0,
    words: Word[] = [],
    /** the word under the light, or the one it is going to */
    goal: Word | null = null,
    /** place of its card */
    spot = { x: 0, y: 0 },
    /** card of that word */
    id = -1,
    shown = 0,
    /** milliseconds since the light left the last word */
    time = 0,
    /** the page fades out to come back with the next word on it */
    turning = false,
    shade = 1,
    last = 0;

  show(figure, 0);

  const put = (to: CanvasRenderingContext2D, q: Word) => {
    if (q.id < 0) return to.fillText(q.s + q.tail, q.x, q.y);
    to.fillText(q.s, q.x + 4, q.y);
    to.fillText(q.tail, q.x + q.w + 9, q.y);
  };

  /** Fills the page with the text, except for the place of the headline. */
  const write = () => {
    const d = Math.min(2, devicePixelRatio || 1),
      row = W < 760 ? 28 : 35,
      b = at(box, root),
      bottom = b.y + b.h;
    c.font = face;
    c.textBaseline = 'middle';
    const space = c.measureText(' ').width,
      right = b.x + b.w + 56;
    words = [];
    let i = first;
    for (let y = 80 + row * 0.7; y < H + row; y += row) {
      const x0 = y > b.y - 28 && y < bottom + 44 ? right : -30,
        width = W + 30 - x0;
      if (width < 160) continue;
      const line: Pick<Word, 's' | 'tail' | 'w' | 'ww' | 'id' | 'n'>[] = [];
      let w = 0;
      for (;;) {
        const raw = source[i % source.length],
          m = raw.match(/^\[(.+):(\d+)\](\S*)$/),
          s = m ? m[1] : raw,
          tail = m ? m[3] : '',
          ww = c.measureText(s + tail).width + (m ? 8 + (tail ? 1 : 0) : 0);
        if (w + ww > width) break;
        line.push({ s, tail, w: c.measureText(s).width, ww, id: m ? Number(m[2]) : -1, n: i });
        w += ww + space;
        i++;
      }
      const gap = line.length > 1 ? space + (width - (w - space)) / (line.length - 1) : space;
      let x = x0;
      for (const q of line) {
        const away = Math.hypot(Math.max(x - F.x, 0, F.x - x - q.ww), y - F.y) - F.r * 0.82,
          a = smooth(Math.max(0, Math.min(1, away / (F.r * 0.5))));
        if (a > 0.03) words.push({ ...q, x, y, a, h: 0, on: false });
        x += q.ww + gap;
      }
    }
    const bc = base.getContext('2d')!;
    bc.setTransform(d, 0, 0, d, 0, 0);
    bc.clearRect(0, 0, W, H);
    bc.font = face;
    bc.textBaseline = 'middle';
    bc.fillStyle = '#383633';
    for (const q of words) {
      bc.globalAlpha = q.a;
      put(bc, q);
    }
  };

  const layout = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    W = root.offsetWidth;
    H = root.offsetHeight;
    const small = W < 760,
      b = at(box, root),
      bottom = b.y + b.h;
    wall.width = base.width = W * d;
    wall.height = base.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    F = small
      ? { x: W / 2, y: bottom + 200, r: 150 }
      : W < 1100
        ? { x: W * 0.68, y: bottom + 150, r: 200 }
        : {
            x: W * (W < 1400 ? 0.785 : 0.765),
            y: b.y + 218,
            r: Math.min(290, b.y + 128, W < 1400 ? W * 0.175 : W * 0.2),
          };

    face = `300 ${small ? 16 : 19}px ${font()}`;
    source = text.match(/\[[^\]]+\]\S*|\S+/g) ?? [''];
    first = 0;
    write();
    from.x = W * (small ? 0.5 : 0.74);
    from.y = small ? H - 130 : H * 0.7;
    // the page is set anew, so the light looks for the same card again
    if (goal || turning) id--;
    goal = null;
    shade = 1;
    aim();
    // the main text may have moved under the old card, so it goes at once
    for (const card of cards.children) card.getAnimations().forEach((move) => move.finish());
    if (turning) turnPage();

    figure.resize();
    figure.x = F.x;
    figure.y = F.y;
    figure.scale = F.r / 1.3;
    figure.glow = small ? 170 : 300;
    figure.size = small ? 1.05 : 1.45;
    if (isStill()) frame(true);
  };

  /**
   * A place for the card near its word: inside the screen, off the header and the main text. The less of
   * the figure it hides, the better. Null if there is no such place.
   */
  const place = (q: Word) => {
    const b = at(box, root),
      card = cards.children[q.id] as HTMLElement,
      cw = card.offsetWidth,
      ch = card.offsetHeight,
      x = Math.max(16, Math.min(W - cw - 16, q.x));
    return (
      [
        [x, q.y + 28],
        [x, q.y - 28 - ch],
        [q.x + q.w + 28, q.y - 60],
        [q.x - cw - 16, q.y - 60],
      ]
        .filter(([x, y]) => {
          const inside = x >= 16 && x + cw <= W - 16 && y >= 88 && y + ch <= H - 16,
            onText =
              x < b.x + b.w + GAP &&
              x + cw > b.x - GAP &&
              y < b.y + b.h + GAP &&
              y + ch > b.y - GAP;
          return inside && !onText;
        })
        .map(([x, y]) => {
          const nx = Math.max(x, Math.min(F.x, x + cw)),
            ny = Math.max(y, Math.min(F.y, y + ch)),
            onFigure = Math.max(0, F.r * 0.95 - Math.hypot(nx - F.x, ny - F.y)),
            unseen = Math.max(0, y + ch - innerHeight);
          return { x, y, cost: onFigure * 4 + unseen * 4 };
        })
        .sort((a, b) => a.cost - b.cost)[0] ?? null
    );
  };

  const middle = (q: Word) => ({ x: q.x + q.w / 2, y: q.y });
  /** Can be read: not under the figure and not cut by the edge of the screen. */
  const clear = (q: Word) => q.a > 0.7 && q.x > 4 && q.x + q.w + 10 < W && q.y < H - 24;

  /** The best word of card `id`: its card has a place, and the light does not go too close or too far. */
  const pick = () => {
    let best: Word | null = null,
      least = Infinity;
    for (const q of words) {
      if (q.id !== id || !clear(q)) continue;
      const free = place(q);
      if (!free) continue;
      const way = Math.hypot(q.x + q.w / 2 - from.x, q.y - from.y),
        cost = free.cost + Math.abs(way - 420);
      if (cost < least) {
        best = q;
        least = cost;
        spot = free;
      }
    }
    return best;
  };

  /** One card at a time. The old one fades out where it stands, the new one fades in at its own place. */
  const open = (next: number) => {
    [...cards.children].forEach((node, i) => {
      const card = node as HTMLElement;
      card.toggleAttribute('data-open', i === next);
      if (i === next) card.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    });
  };

  /** Sends the light to the next card. */
  const aim = () => {
    open(-1);
    if (goal) {
      goal.on = false;
      Object.assign(from, middle(goal));
    }
    const count = source.filter((s) => s.startsWith('[')).length;
    if (!count) return;
    id = (id + 1) % count;
    time = 0;
    goal = pick();
    turning = !goal;
  };

  /** Moves the text so that the word of card `id` gets to a place where it can be read. */
  const turnPage = () => {
    const word = source.findIndex((s) => s.includes(`:${id}]`)),
      places = words.filter(clear).reverse(),
      start = first;
    for (let i = 0; i < places.length && !goal; i += 5) {
      first = (start + word - (places[i].n % source.length) + source.length * 2) % source.length;
      write();
      goal = pick();
    }
    turning = false;
    time = 0;
  };

  const frame = (jump: boolean) => {
    const t = performance.now(),
      dt = Math.min(50, t - last),
      L = lamp;
    time = jump ? TRAVEL : time + dt;
    last = t;
    if (time > TRAVEL + READ) aim();
    shade = Math.max(0, Math.min(1, shade + (turning ? -dt : dt) / FADE));
    if (turning && !shade) turnPage();
    wall.style.opacity = String(jump ? 1 : shade);
    const to = goal ? middle(goal) : from,
      k = smooth(Math.min(1, time / TRAVEL));
    L.x = from.x + (to.x - from.x) * k + (jump ? 0 : 24 * Math.sin(t / 1900));
    L.y = from.y + (to.y - from.y) * k + (jump ? 0 : 14 * Math.sin(t / 1300));
    figure.lamp = L;

    if (goal && !goal.on && time >= TRAVEL) {
      goal.on = true;
      open(id);
      if (shown !== id) {
        shown = id;
        show(figure, id);
        if (!jump) figure.from(goal.x, goal.y - 12, goal.w + 12, 24, 0.5);
      }
    }

    c.clearRect(0, 0, W, H);
    c.drawImage(base, 0, 0, W, H);
    c.font = face;
    for (const q of words) {
      const dx = Math.max(q.x - L.x, 0, L.x - q.x - q.ww),
        d = Math.hypot(dx, q.y - L.y);
      q.h += ((q.on ? 1 : 0) - q.h) * (jump ? 1 : 0.14);
      if (d < RADIUS) {
        c.globalAlpha = Math.min(1, smooth(1 - d / RADIUS) * 1.25) * q.a;
        c.fillStyle = '#F6EBDC';
        put(c, q);
        c.globalAlpha = 1;
      }
      if (q.h > 0.01) {
        const w = (q.w + 8) * q.h;
        c.fillStyle = '#FFB066';
        c.beginPath();
        c.roundRect(q.x, q.y - 14, w, 28, 5);
        c.fill();
        c.save();
        c.beginPath();
        c.rect(q.x, q.y - 14, w, 28);
        c.clip();
        c.fillStyle = '#1A1206';
        c.fillText(q.s, q.x + 4, q.y);
        c.restore();
      }
    }

    figure.frame(jump);
  };

  return {
    layout,
    frame,
    say(value: string) {
      text = value;
      layout();
    },
  };
}
