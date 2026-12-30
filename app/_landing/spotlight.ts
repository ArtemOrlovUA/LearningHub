import { dots, type Point } from '@/app/scenes/dots';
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
  seen: number;
}

export interface FoundCard {
  id: number;
  x: number;
  y: number;
}

const RADIUS = 210;
const smooth = (k: number) => k * k * (3 - 2 * k);

/**
 * The first screen: a page of text in the dark and a light that moves over it. A marked word found by
 * the light turns into a flashcard, and its dots build a figure.
 */
export function spotlight(
  root: HTMLElement,
  box: HTMLElement,
  wall: HTMLCanvasElement,
  dotsCanvas: HTMLCanvasElement,
  text: string,
  onFound: (card: FoundCard) => void,
) {
  const c = wall.getContext('2d')!,
    base = document.createElement('canvas'),
    figure = dots(dotsCanvas, root.offsetWidth < 760 ? 2200 : 4200),
    lamp = { x: 0, y: 0, tx: 0, ty: 0, live: false };
  let W = 0,
    H = 0,
    face = '',
    F = { x: 0, y: 0, r: 0 },
    words: Word[] = [],
    next: Word | null = null,
    shown = 0,
    changed = -Infinity;

  show(figure, 0);

  const put = (to: CanvasRenderingContext2D, q: Word) => {
    if (q.id < 0) return to.fillText(q.s + q.tail, q.x, q.y);
    to.fillText(q.s, q.x + 4, q.y);
    to.fillText(q.tail, q.x + q.w + 9, q.y);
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
            y: 386,
            r: Math.min(290, W < 1400 ? W * 0.175 : W * 0.2),
          };

    const row = small ? 28 : 35;
    face = `300 ${small ? 16 : 19}px ${font()}`;
    c.font = face;
    c.textBaseline = 'middle';
    const source = text.match(/\[[^\]]+\]\S*|\S+/g) ?? [''],
      space = c.measureText(' ').width,
      right = b.x + b.w + 56;
    words = [];
    let i = 0;
    for (let y = 80 + row * 0.7; y < H + row; y += row) {
      const x0 = y > b.y - 28 && y < bottom + 44 ? right : -30,
        width = W + 30 - x0;
      if (width < 160) continue;
      const line: Pick<Word, 's' | 'tail' | 'w' | 'ww' | 'id'>[] = [];
      let w = 0;
      for (;;) {
        const raw = source[i % source.length],
          m = raw.match(/^\[(.+):(\d+)\](\S*)$/),
          s = m ? m[1] : raw,
          tail = m ? m[3] : '',
          ww = c.measureText(s + tail).width + (m ? 8 + (tail ? 1 : 0) : 0);
        if (w + ww > width) break;
        line.push({ s, tail, w: c.measureText(s).width, ww, id: m ? Number(m[2]) : -1 });
        w += ww + space;
        i++;
      }
      const gap = line.length > 1 ? space + (width - (w - space)) / (line.length - 1) : space;
      let x = x0;
      for (const q of line) {
        const away = Math.hypot(Math.max(x - F.x, 0, F.x - x - q.ww), y - F.y) - F.r * 0.82,
          a = smooth(Math.max(0, Math.min(1, away / (F.r * 0.5))));
        if (a > 0.03) words.push({ ...q, x, y, a, h: 0, on: false, seen: 0 });
        x += q.ww + gap;
      }
    }
    next = null;

    const bc = base.getContext('2d')!;
    bc.setTransform(d, 0, 0, d, 0, 0);
    bc.font = face;
    bc.textBaseline = 'middle';
    bc.fillStyle = '#383633';
    for (const q of words) {
      bc.globalAlpha = q.a;
      put(bc, q);
    }
    if (!lamp.live) {
      lamp.x = lamp.tx = W * (small ? 0.5 : 0.74);
      lamp.y = lamp.ty = small ? H - 130 : H * 0.7;
    }

    figure.resize();
    figure.x = F.x;
    figure.y = F.y;
    figure.scale = F.r / 1.3;
    figure.glow = small ? 170 : 300;
    figure.size = small ? 1.05 : 1.45;
    if (isStill()) frame(true);
  };

  /** The card stands near its word, but not on the figure, not on the headline and inside the screen. */
  const place = (q: Word) => {
    const b = at(box, root),
      cw = Math.min(336, W - 32),
      ch = 190,
      x = Math.max(16, Math.min(W - cw - 16, q.x));
    const [, left, top] = [
      [x, q.y + 28],
      [x, q.y - 28 - ch],
      [q.x + q.w + 28, q.y - 60],
      [q.x - cw - 16, q.y - 60],
    ]
      .map(([x, y]) => {
        const nx = Math.max(x, Math.min(F.x, x + cw)),
          ny = Math.max(y, Math.min(F.y, y + ch)),
          onFigure = Math.max(0, F.r * 0.95 - Math.hypot(nx - F.x, ny - F.y)),
          onText = x < b.x + b.w + 8 && y < b.y + b.h + 8,
          outside = x < 12 || x + cw > W - 12 || y < 88 || y + ch > H - 12;
        return [onFigure + (onText ? 1000 : 0) + (outside ? 2000 : 0), x, y];
      })
      .sort((a, b) => a[0] - b[0])[0];
    return {
      id: q.id,
      x: Math.max(12, Math.min(W - cw - 12, left)),
      y: Math.min(top, H - ch - 12),
    };
  };

  const frame = (jump: boolean) => {
    const t = performance.now(),
      L = lamp;
    if (!L.live && !jump) {
      const s = t / 1000;
      L.tx = W * (0.5 + 0.36 * Math.sin(s * 0.4 + 0.9));
      L.ty =
        W < 760 ? H - 130 + 60 * Math.sin(s * 0.37) : H * (0.77 + 0.1 * Math.sin(s * 0.53 + 5.6));
    }
    const k = jump ? 1 : 0.12;
    L.x += (L.tx - L.x) * k;
    L.y += (L.ty - L.y) * k;
    figure.lamp = L;

    c.clearRect(0, 0, W, H);
    c.drawImage(base, 0, 0, W, H);
    c.font = face;
    for (const q of words) {
      const dx = Math.max(q.x - L.x, 0, L.x - q.x - q.ww),
        d = Math.hypot(dx, q.y - L.y);
      if (q.id >= 0) {
        const inside = q.x > 4 && q.x + q.w + 10 < W;
        if (d < RADIUS * 0.5 && !q.on && q.a > 0.7 && inside) {
          q.on = true;
          next = q;
        }
        if (d < RADIUS) q.seen = t;
        else if (q.on && t - q.seen > 5000) q.on = false;
        q.h += ((q.on ? 1 : 0) - q.h) * (jump ? 1 : 0.14);
      }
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

    // at most one change a second, so that there is time to read
    if (next && t - changed > 1100) {
      const q = next;
      next = null;
      changed = t;
      onFound(place(q));
      if (shown !== q.id) {
        shown = q.id;
        show(figure, q.id);
        if (!jump) figure.from(q.x, q.y - 12, q.w + 12, 24, 0.5);
      }
    }
    figure.frame(jump);
  };

  return {
    figure,
    layout,
    frame,
    say(value: string) {
      text = value;
      layout();
    },
    light(p: Point | null) {
      lamp.live = !!p;
      if (p) {
        lamp.tx = p.x;
        lamp.ty = p.y;
      }
    },
  };
}
