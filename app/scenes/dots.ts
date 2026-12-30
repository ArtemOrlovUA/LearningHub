export interface Point {
  x: number;
  y: number;
}

/** Where dot `i` of `n` goes: x, y, z and a kind. 0 is light, 1 amber, 2 amber that always faces the viewer. */
export type Shape = (u: number, i: number, n: number) => number[];

export interface Pose {
  /** no turning: used for words */
  flat?: boolean;
  tilt?: number;
  roll?: number;
  spin?: number;
  /** swing instead of turning */
  sway?: number;
  /** radius of an opaque ball in the middle */
  core?: number;
  /** beats like a heart */
  beat?: boolean;
  /** x, y, width, height of a place that dots keep flying out of */
  feed?: number[] | null;
}

export interface Dots extends Required<Pose> {
  x: number;
  y: number;
  scale: number;
  size: number;
  W: number;
  H: number;
  ink: string;
  hot: string;
  yaw: number;
  tiltNow: number;
  rollNow: number;
  ptr: Point | null;
  held: Point | null;
  /** a light that follows the cursor, and its radius */
  lamp: Point | null;
  glow: number;
  lit: number;
  litNow: number;
  /** phase of the Moon: 0 full, 3.14 new; null for everything else */
  phase: number | null;
  phaseNow: number;
  last: number;
  to: (shape: Shape, pose?: Pose) => void;
  from: (x: number, y: number, w: number, h: number, share: number) => void;
  resize: () => void;
  frame: (jump?: boolean) => void;
}

/** Dot engine: n points in 3D that fly from one shape to another. */
export function dots(cv: HTMLCanvasElement, n: number): Dots {
  const P = new Float32Array(n * 3),
    T = new Float32Array(n * 3),
    A = new Uint8Array(n),
    K = new Float32Array(n),
    O = new Float32Array(n * 2),
    c = cv.getContext('2d')!,
    R = Math.random;
  for (let i = 0; i < n; i++) {
    const a = R() * 6.28,
      r = 0.9 + R() * 1.6;
    P[i * 3] = Math.cos(a) * r;
    P[i * 3 + 1] = (R() - 0.5) * 2.4;
    P[i * 3 + 2] = Math.sin(a) * r;
    K[i] = 0.035 + R() * 0.06;
  }
  const d = {
    yaw: 0.4,
    tilt: 0.2,
    tiltNow: 0.2,
    roll: 0,
    rollNow: 0,
    spin: 0.004,
    core: 0,
    beat: false,
    flat: false,
    ptr: null as Point | null,
    lamp: null as Point | null,
    held: null as Point | null,
    glow: 260,
    feed: null as number[] | null,
    lit: 1,
    litNow: 1,
    x: 0,
    y: 0,
    scale: 200,
    size: 1.5,
    W: 0,
    H: 0,
    ink: '#F2F0EC',
    hot: '#FFB066',
    phase: null as number | null,
    phaseNow: 2.1,
    last: 0,
  } as Dots;
  const fwd = (X: number, Y: number, Z: number) => {
    const cy = Math.cos(d.yaw),
      sy = Math.sin(d.yaw),
      ct = Math.cos(d.tiltNow),
      st = Math.sin(d.tiltNow),
      z0 = Z * cy - X * sy;
    return [X * cy + Z * sy, Y * ct - z0 * st, Y * st + z0 * ct];
  };
  const inv = (x: number, y: number, z: number) => {
    const cy = Math.cos(d.yaw),
      sy = Math.sin(d.yaw),
      ct = Math.cos(d.tiltNow),
      st = Math.sin(d.tiltNow),
      z0 = z * ct - y * st;
    return [x * cy - z0 * sy, y * ct + z * st, x * sy + z0 * cy];
  };
  const put = (i: number, p: number[]) => {
    P[i * 3] = p[0];
    P[i * 3 + 1] = p[1];
    P[i * 3 + 2] = p[2];
  };
  const drop = (i: number, px: number, py: number) => {
    const x = (px - d.x) / d.scale,
      y = (py - d.y) / d.scale,
      cr = Math.cos(d.rollNow),
      sr = Math.sin(d.rollNow);
    put(i, A[i] === 2 ? [x, y, 0] : inv(x * cr + y * sr, y * cr - x * sr, 0));
    O[i * 2] = O[i * 2 + 1] = 0;
  };
  d.to = (fn, o = {}) => {
    for (let i = 0; i < n; i++) {
      const q = fn(i / n, i, n),
        k = +q[3] || 0,
        j = i * 3;
      if ((k === 2) !== (A[i] === 2)) put(i, (k === 2 ? fwd : inv)(P[j], P[j + 1], P[j + 2]));
      T[j] = q[0];
      T[j + 1] = q[1];
      T[j + 2] = q[2];
      A[i] = k;
    }
    d.flat = !!o.flat;
    d.tilt = o.tilt || 0;
    d.roll = o.roll || 0;
    d.spin = o.spin ?? 0.004;
    d.sway = o.sway || 0;
    d.core = o.core || 0;
    d.beat = !!o.beat;
    d.feed = o.feed || null;
    if (d.flat) d.yaw = Math.atan2(Math.sin(d.yaw), Math.cos(d.yaw));
  };
  // part of the dots leaves from a rectangle on screen, e.g. from a word
  d.from = (x, y, w, h, share) => {
    for (let i = 0; i < n; i++) if (R() < share) drop(i, x + R() * w, y + R() * h);
  };
  d.resize = () => {
    const r = Math.min(2, devicePixelRatio || 1);
    d.W = cv.offsetWidth;
    d.H = cv.offsetHeight;
    cv.width = d.W * r;
    cv.height = d.H * r;
    c.setTransform(r, 0, 0, r, 0, 0);
  };
  d.frame = (jump) => {
    const now = performance.now(),
      dt = Math.min(6, (now - (d.last || now - 16)) / 16.7),
      e = jump ? 1 : 1 - Math.pow(0.9, dt);
    d.last = now;
    if (d.flat) d.yaw *= 1 - e;
    else if (d.sway) {
      if (!d.held) d.yaw += (d.sway * Math.sin(now / 2400) - d.yaw) * (jump ? 1 : 0.03 * dt);
    } else if (!d.held && !jump) d.yaw += d.spin * dt;
    if (d.phase !== null) d.phaseNow += (d.phase - d.phaseNow) * (jump ? 1 : 0.035 * dt);
    const pS = Math.sin(d.phaseNow),
      pC = Math.cos(d.phaseNow);
    d.tiltNow += (d.tilt - d.tiltNow) * e;
    d.rollNow += (d.roll - d.rollNow) * e;
    d.litNow += (d.lit - d.litNow) * e;
    if (d.feed && !jump)
      for (let m = Math.round(26 * dt); m--;)
        drop(Math.floor(R() * n), d.feed[0] + R() * d.feed[2], d.feed[1] + R() * d.feed[3]);
    const b = d.beat && !jump ? (now % 1100) / 1100 : 1,
      sc =
        d.scale *
        (1 +
          0.07 * Math.exp(-b * 9) +
          0.045 * (b > 0.2 ? Math.exp(-(b - 0.2) * 9) : 0) * (b < 1 ? 1 : 0));
    const cy = Math.cos(d.yaw),
      sy = Math.sin(d.yaw),
      ct = Math.cos(d.tiltNow),
      st = Math.sin(d.tiltNow),
      cr = Math.cos(d.rollNow),
      sr = Math.sin(d.rollNow),
      B: number[][] = Array.from({ length: 12 }, () => []),
      L = d.lamp,
      C2 = d.core * d.core;
    for (let i = 0; i < n; i++) {
      const j = i * 3,
        k = jump ? 1 : 1 - Math.pow(1 - K[i], dt);
      P[j] += (T[j] - P[j]) * k;
      P[j + 1] += (T[j + 1] - P[j + 1]) * k;
      P[j + 2] += (T[j + 2] - P[j + 2]) * k;
      let x = P[j],
        y = P[j + 1],
        z = P[j + 2];
      if (A[i] !== 2) {
        const x1 = x * cy + z * sy,
          z0 = z * cy - x * sy,
          y1 = y * ct - z0 * st;
        z = y * st + z0 * ct;
        x = x1 * cr - y1 * sr;
        y = x1 * sr + y1 * cr;
        if (C2 && z > 0 && x * x + y * y < C2) continue;
      }
      const f = 3.4 / Math.max(0.6, 3.4 + z);
      const px = d.x + x * f * sc + O[i * 2],
        py = d.y + y * f * sc + O[i * 2 + 1];
      let ox = 0,
        oy = 0,
        g = 0;
      if (d.ptr) {
        const dx = px - d.ptr.x,
          dy = py - d.ptr.y,
          q = Math.hypot(dx, dy);
        if (q < 70 && q > 0.1) {
          const m = (70 - q) * 0.5;
          ox = (dx / q) * m;
          oy = (dy / q) * m;
        }
      }
      if (ox || oy || O[i * 2] || O[i * 2 + 1]) {
        const h = ox || oy ? 0.5 : 1,
          w = jump ? 1 : 0.12;
        O[i * 2] += (ox - O[i * 2] * h) * w;
        O[i * 2 + 1] += (oy - O[i * 2 + 1] * h) * w;
      }
      if (L) g = Math.max(0, 1 - Math.hypot(px - L.x, py - L.y) / d.glow);
      let ph = -1;
      if (d.phase !== null && A[i] !== 2) {
        if (z > 0.03) continue;
        ph = Math.max(0, Math.min(1, (x * pS - z * pC) * 2.4 + 0.06));
      }
      const hot = A[i] && d.phase === null ? 1 : 0,
        base =
          ph >= 0
            ? 0.1 + 0.9 * ph
            : d.phase !== null
              ? 0.15 + 0.55 * Math.abs(Math.sin(i * 1.7 + now / 1900))
              : d.flat
                ? 0.86
                : z > 0.35
                  ? 0.3
                  : z > -0.25
                    ? 0.56
                    : 0.84,
        a =
          (base * (L && ph < 0 ? 0.82 : 1) + g * (ph >= 0 ? 0.12 : 0.6)) *
          (hot ? 0.3 + 0.7 * d.litNow : 0.5 + 0.5 * d.litNow);
      B[hot * 6 + Math.min(5, Math.floor(a * 6))].push(
        px,
        py,
        d.size * f * f * (1 + g * 0.45) * (hot ? 0.8 + 0.2 * d.litNow : 1),
      );
    }
    c.clearRect(0, 0, d.W, d.H);
    B.forEach((b, i) => {
      c.globalAlpha = ((i % 6) + 1) / 6;
      c.fillStyle = i > 5 ? d.hot : d.ink;
      c.beginPath();
      for (let j = 0; j < b.length; j += 3) {
        c.moveTo(b[j] + b[j + 2], b[j + 1]);
        c.arc(b[j], b[j + 1], b[j + 2], 0, 6.29);
      }
      c.fill();
    });
    c.globalAlpha = 1;
  };
  return d;
}

/** Turning a figure by dragging it. */
export function grab(d: Dots, p: Point) {
  if (!d.flat && Math.hypot(p.x - d.x, p.y - d.y) < d.scale * 1.5) d.held = p;
}

export function turn(d: Dots, p: Point) {
  if (!d.held) {
    d.ptr = p;
    return;
  }
  d.yaw += (p.x - d.held.x) * 0.008;
  d.tilt = Math.max(-1.3, Math.min(1.3, d.tilt + (p.y - d.held.y) * 0.006));
  d.held = p;
  d.ptr = null;
}

export const letGo = (d: Dots) => {
  d.held = d.ptr = null;
};
