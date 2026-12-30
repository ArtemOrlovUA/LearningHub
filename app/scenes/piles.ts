import { font } from './font';

/** A pile of n sheets, `used` of them solid. `wait` delays it, `top` writes the number on the top sheet. */
export interface Pile {
  n: number;
  used?: number;
  x: number;
  z: number;
  w: number;
  d: number;
  rgb: number[];
  top?: boolean;
  wait?: number;
}

export interface Piles {
  yaw: number;
  aim: number;
  x: number;
  y: number;
  k: number;
  t0: number;
  W: number;
  H: number;
  /** a scale behind the piles, one line every 100 sheets */
  rule: { x: number; line: string; text: string } | null;
  resize: () => void;
  frame: (jump?: boolean) => void;
}

/** Piles drawn sheet by sheet: as many sheets as the plan gives. */
export function piles(cv: HTMLCanvasElement, list: Pile[]): Piles {
  const c = cv.getContext('2d')!,
    H = (i: number) => {
      const v = Math.sin(i * 91.7 + 4) * 43758.5;
      return v - Math.floor(v);
    },
    st = 0.42,
    ct = 0.9075;
  const s = {
    yaw: -0.55,
    aim: -0.55,
    x: 0,
    y: 0,
    k: 1,
    t0: 0,
    W: 0,
    H: 0,
    rule: null,
  } as unknown as Piles;
  s.resize = () => {
    const r = Math.min(2, devicePixelRatio || 1);
    s.W = cv.offsetWidth;
    s.H = cv.offsetHeight;
    cv.width = s.W * r;
    cv.height = s.H * r;
    c.setTransform(r, 0, 0, r, 0, 0);
  };
  s.frame = (jump) => {
    const now = performance.now();
    if (!s.t0) s.t0 = now;
    const T = jump ? 9e9 : now - s.t0;
    s.yaw = jump ? s.aim : s.yaw + (s.aim - s.yaw) * 0.08;
    const cy = Math.cos(s.yaw),
      sy = Math.sin(s.yaw),
      th = 0.92 / ct;
    c.clearRect(0, 0, s.W, s.H);
    c.lineJoin = 'round';
    if (s.rule) {
      c.font = '300 14px ' + font();
      c.textBaseline = 'bottom';
      for (let v = 0; v <= 500; v += 100) {
        const y = s.y - v * 0.92 * s.k;
        c.fillStyle = s.rule.line;
        c.fillRect(0, Math.round(y), s.W, 1);
        c.fillStyle = s.rule.text;
        c.fillText(String(v), s.rule.x, y - 4);
      }
    }
    const pt = (p: Pile, X: number, Y: number, Z: number) => {
      const x = X * cy + Z * sy,
        z = Z * cy - X * sy;
      return [s.x + (p.x + x) * s.k, s.y - (Y * ct + (z + p.z) * st) * s.k];
    };
    const quad = (p: Pile, i: number, Y: number) => {
      const a = (H(i + p.x) - 0.5) * 0.09,
        ox = (H(i * 3 + 1) - 0.5) * 6,
        oz = (H(i * 5 + 2) - 0.5) * 6,
        ca = Math.cos(a),
        sa = Math.sin(a),
        w = p.w / 2,
        d = p.d / 2;
      return [
        [-w, -d],
        [w, -d],
        [w, d],
        [-w, d],
      ].map(([X, Z]) => pt(p, X * ca - Z * sa + ox, Y, X * sa + Z * ca + oz));
    };
    const path = (q: number[][]) => {
      c.beginPath();
      q.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])));
      c.closePath();
    };
    // which sides look at the viewer, and how much light they get
    const sides = [
      [0, -1, 0, 1],
      [1, 0, 1, 2],
      [0, 1, 2, 3],
      [-1, 0, 3, 0],
    ]
      .map(([X, Z, a, b]) => ({ a, b, z: Z * cy - X * sy, l: 0.6 - (X * cy + Z * sy) * 0.32 }))
      .filter((e) => e.z < -0.02);
    const label = (p: Pile, q: number[][], txt: number, ink: string) => {
      const [o, x, , y] = q;
      c.save();
      c.transform(
        (x[0] - o[0]) / p.w,
        (x[1] - o[1]) / p.w,
        (o[0] - y[0]) / p.d,
        (o[1] - y[1]) / p.d,
        y[0],
        y[1],
      );
      c.fillStyle = ink;
      c.font = '500 ' + p.d * 0.5 + 'px ' + font();
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillText(String(txt), p.w / 2, p.d * 0.53);
      c.restore();
    };
    for (const p of list) {
      const used = p.used == null ? p.n : p.used,
        col = (m: number, a: number) =>
          'rgba(' + p.rgb.map((v) => Math.round(Math.min(255, v * m))).join(',') + ',' + a + ')';
      c.fillStyle = 'rgba(0,0,0,.35)';
      path(quad(p, 0, 0).map(([x, y]) => [x + 10 * s.k, y + 10 * s.k]));
      c.fill();
      let last = -1;
      for (let i = 0; i < p.n; i++) {
        const at = (i / p.n) * 1500 + (p.wait || 0),
          f = Math.min(1, (T - at + 300) / 300);
        if (f <= 0) break;
        const Y = i * th + (1 - f) * (1 - f) * 260,
          q = quad(p, i, Y),
          ghost = i >= used;
        if (f < 1) {
          c.fillStyle = col(0.95, ghost ? f * 0.1 : f);
          path(q);
          c.fill();
          continue;
        }
        last = i;
        const v = 0.8 + 0.24 * H(i * 7);
        for (const e of sides) {
          c.strokeStyle = ghost ? col(1, 0.13) : col(e.l * v, 1);
          c.lineWidth = ghost ? 0.6 : 1.35 * Math.max(0.75, s.k);
          c.beginPath();
          c.moveTo(q[e.a][0], q[e.a][1]);
          c.lineTo(q[e.b][0], q[e.b][1]);
          c.stroke();
        }
        if (i === used - 1 && used < p.n) {
          path(q);
          c.fillStyle = col(1, 1);
          c.fill();
          if (p.top) label(p, q, used, 'rgba(20,16,8,.88)');
        }
      }
      if (last >= 0) {
        const q = quad(p, last, last * th),
          g = used < p.n;
        path(q);
        c.fillStyle = col(1, g ? 0.06 : 1);
        c.fill();
        if (g) {
          c.strokeStyle = col(1, 0.4);
          c.lineWidth = 1;
          c.stroke();
        }
        if (p.top && !g) label(p, q, Math.min(p.n, last + 1), 'rgba(20,16,8,.88)');
      }
    }
  };
  return s;
}
