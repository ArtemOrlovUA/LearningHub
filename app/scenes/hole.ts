import { font } from './font';

interface Letter {
  ch: string;
  a: number;
  r: number;
  /** stands on the edge of the hole */
  h: boolean;
  dx: number;
  dy: number;
  hot: number;
  from?: number[] | null;
}

export interface Hole {
  x: number;
  y: number;
  r: number;
  /** letters fade out towards this line */
  floor: number;
  /** speed, 1 is calm */
  v: number;
  W: number;
  H: number;
  say: (text: string) => void;
  feed: (letters: string, x: number, y: number) => void;
  clean: () => void;
  resize: () => void;
  frame: (jump?: boolean) => void;
}

/** Letters of the text circle a black hole. `feed` throws new ones in. */
export function hole(cv: HTMLCanvasElement, text: string, N: number): Hole {
  const c = cv.getContext('2d')!,
    R = Math.random,
    S = new Map<string, HTMLCanvasElement>(),
    s = {
      x: 0,
      y: 0,
      r: 150,
      floor: 1e9,
      W: 0,
      H: 0,
      text: text.replace(/\s+/g, ''),
      i: 0,
      f: 0,
      v: 1,
      q: 1,
      last: 0,
    } as unknown as Hole & { text: string; i: number; f: number; q: number; last: number };
  const sprite = (ch: string, hot: number) => {
    const k = ch + hot;
    if (!S.has(k)) {
      const e = document.createElement('canvas');
      e.width = e.height = 48;
      const g = e.getContext('2d')!;
      g.font = '400 34px ' + font();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = hot ? '#FFB066' : '#F2F0EC';
      g.fillText(ch, 24, 26);
      S.set(k, e);
    }
    return S.get(k)!;
  };
  const next = () => s.text[s.i++ % s.text.length] || '·',
    L: Letter[] = Array.from({ length: N }, (_, i) => ({
      ch: next(),
      a: R() * 6.2832,
      r: 1.12 + Math.pow(R(), 1.5) * 2.7,
      h: i % 6 === 0,
      dx: 0,
      dy: 0,
      hot: 0,
    }));
  s.clean = () => S.clear();
  s.say = (v) => {
    s.text = v.replace(/\s+/g, '');
    s.i = 0;
    for (const l of L) l.ch = next();
  };
  s.resize = () => {
    const r = Math.min(2, devicePixelRatio || 1);
    s.q = r;
    s.W = cv.offsetWidth;
    s.H = cv.offsetHeight;
    cv.width = s.W * r;
    cv.height = s.H * r;
  };
  s.feed = (str, x, y) => {
    for (const ch of str.replace(/\s+/g, '').slice(0, 60)) {
      const l = L[(s.f = (s.f + 7) % N)];
      l.ch = ch;
      l.h = false;
      l.hot = 1;
      l.r = 1.5 + R() * 1.1;
      l.a = R() * 6.2832;
      l.from = [x + (R() - 0.5) * 60, y + (R() - 0.5) * 20];
    }
  };
  s.frame = (jump) => {
    const now = performance.now(),
      dt = jump ? 0 : Math.min(5, (now - (s.last || now - 16)) / 16.7);
    s.last = now;
    const q = s.q,
      tl = 0.27,
      cr = Math.cos(-0.16),
      sr = Math.sin(-0.16);
    c.setTransform(q, 0, 0, q, 0, 0);
    c.clearRect(0, 0, s.W, s.H);
    const g = c.createRadialGradient(s.x, s.y, s.r * 0.9, s.x, s.y, s.r * 2.6);
    g.addColorStop(0, 'rgba(255,176,102,.3)');
    g.addColorStop(0.35, 'rgba(255,150,70,.09)');
    g.addColorStop(1, 'rgba(255,150,70,0)');
    c.fillStyle = g;
    c.fillRect(s.x - s.r * 2.6, s.y - s.r * 2.6, s.r * 5.2, s.r * 5.2);
    const put = (l: Letter, near: boolean) => {
      let px: number,
        py: number,
        z = 0,
        rot: number;
      if (l.h) {
        px = Math.cos(l.a) * 1.13;
        py = Math.sin(l.a) * 1.13;
        rot = l.a + 1.57;
        if (near) return;
      } else {
        const X = Math.cos(l.a) * l.r;
        z = Math.sin(l.a) * l.r;
        if (z < 0 !== near) return;
        const f = 7 / (7 + z),
          Y = -z * tl;
        px = (X * cr - Y * sr) * f;
        py = (X * sr + Y * cr) * f;
        rot = Math.atan2(-Math.cos(l.a) * tl, -Math.sin(l.a)) - 0.16;
        if (Math.cos(rot) < 0) rot += 3.1416;
      }
      px = s.x + px * s.r;
      py = s.y + py * s.r;
      if (l.from) {
        l.dx = l.from[0] - px;
        l.dy = l.from[1] - py;
        l.from = null;
      }
      px += l.dx;
      py += l.dy;
      const inn = l.h || l.r < 1.7,
        e = l.h ? 0.9 : Math.min(1, (3.85 - l.r) * 1.4) * (near ? 0.95 : 0.55),
        w =
          (l.h ? 20 : ((30 * 7) / (7 + z)) * (near ? 1.05 : 0.9)) *
          ((s.r / 190) * 0.5 + 0.5) *
          (l.hot > 0.02 ? 1 + l.hot * 0.3 : 1);
      c.globalAlpha = Math.max(
        0,
        Math.min(
          1,
          Math.abs(l.dx) + Math.abs(l.dy) > 8
            ? 1
            : e * Math.min(1, Math.max(0, (s.floor - py) / 50)),
        ),
      );
      const co = Math.cos(rot) * q,
        si = Math.sin(rot) * q;
      c.setTransform(co, si, -si, co, px * q, py * q);
      c.drawImage(sprite(l.ch, inn || l.hot > 0.02 ? 1 : 0), -w / 2, -w / 2, w, w);
    };
    for (const l of L) {
      l.a += (l.h ? 0.004 : 0.011 / Math.pow(l.r, 1.4)) * dt * s.v;
      l.dx *= Math.pow(0.955, dt);
      l.dy *= Math.pow(0.955, dt);
      l.hot *= Math.pow(0.997, dt);
      if (!l.h) {
        l.r -= ((0.0011 * dt) / l.r) * s.v;
        if (l.r < 1.06) {
          l.r = 3.8;
          l.ch = next();
          l.hot = 0;
        }
      }
      put(l, false);
    }
    c.setTransform(q, 0, 0, q, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = '#0C0B0A';
    c.beginPath();
    c.arc(s.x, s.y, s.r, 0, 6.2832);
    c.fill();
    c.strokeStyle = 'rgba(255,190,120,.9)';
    c.lineWidth = 1.5;
    c.stroke();
    for (const l of L) put(l, true);
    c.globalAlpha = 1;
    c.setTransform(q, 0, 0, q, 0, 0);
  };
  return s;
}
