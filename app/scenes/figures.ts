import type { Dots, Pose, Shape } from './dots';
import { font } from './font';

type Figure = [Shape, Pose];

/** 0 black hole, 1 cup, 2 queen, 3 record, 4 mountains, 5 city, 6 heart, 7 hourglass, 8 bulb */
export function figure(k: number): Figure {
  const R = Math.random,
    cos = Math.cos,
    sin = Math.sin,
    TAU = 6.2832,
    ball = (r: number) => {
      const u = R() * 2 - 1,
        a = R() * TAU,
        q = Math.sqrt(1 - u * u);
      return [cos(a) * q * r, u * r, sin(a) * q * r];
    };
  const lathe = (p: number[][]) => {
    let s = 0;
    const w = p
      .slice(1)
      .map((b, i) => (s += Math.hypot(b[0] - p[i][0], b[1] - p[i][1]) * (b[0] + p[i][0] + 0.06)));
    return (h: number) => {
      const v = R() * s,
        i = w.findIndex((x) => x >= v),
        t = R(),
        r = p[i][0] + (p[i + 1][0] - p[i][0]) * t,
        a = R() * TAU;
      return [cos(a) * r, p[i][1] + (p[i + 1][1] - p[i][1]) * t, sin(a) * r, h];
    };
  };
  const hash = (a: number, b: number) => {
    const v = sin(a * 127.1 + b * 311.7) * 43758.5;
    return v - Math.floor(v);
  };
  if (k === 0)
    return [
      (u) => {
        if (u < 0.2) {
          const a = R() * TAU,
            r = 0.55 + Math.pow(R(), 2.4) * 0.16;
          return [cos(a) * r, sin(a) * r, 0, 2];
        }
        const a = R() * TAU,
          m = R(),
          r = 0.68 + Math.pow(m, 1.5) * 0.86;
        return [cos(a) * r, (R() - 0.5) * 0.05 * r, sin(a) * r, m < 0.62 ? 1 : 0];
      },
      { tilt: 0.2, roll: -0.3, spin: 0.012, core: 0.53 },
    ];
  if (k === 1) {
    const cup = lathe([
        [0, 0.6],
        [0.3, 0.6],
        [0.4, 0.53],
        [0.6, 0.2],
        [0.7, -0.18],
        [0.72, -0.34],
      ]),
      dish = lathe([
        [0.3, 0.68],
        [0.6, 0.66],
        [1.12, 0.5],
      ]);
    return [
      (u, i) => {
        if (u < 0.42) return cup(0);
        if (u < 0.62) return dish(0);
        if (u < 0.7) {
          const a = R() * 3 - 1.5,
            b = R() * TAU,
            t = 0.27 + cos(b) * 0.05;
          return [0.64 + cos(a) * t, 0.02 + sin(a) * t, sin(b) * 0.05, 0];
        }
        if (u < 0.86) {
          const a = R() * TAU,
            r = Math.sqrt(R()) * 0.67;
          return [cos(a) * r, -0.24, sin(a) * r, 1];
        }
        const s = (i % 3) - 1,
          y = R();
        return [
          s * 0.22 + sin(y * 6 + s * 1.4) * 0.09 * (0.4 + y) + (R() - 0.5) * 0.025,
          -0.42 - y * 0.78,
          (R() - 0.5) * 0.03,
          y < 0.55 ? 1 : 0,
        ];
      },
      { tilt: 0.42, spin: 0.005 },
    ];
  }
  if (k === 2) {
    const q = lathe([
        [0, 1.08],
        [0.56, 1.08],
        [0.58, 0.98],
        [0.5, 0.9],
        [0.5, 0.82],
        [0.36, 0.74],
        [0.25, 0.5],
        [0.19, 0.1],
        [0.17, -0.28],
        [0.33, -0.35],
        [0.33, -0.42],
        [0.2, -0.48],
        [0.23, -0.66],
        [0.42, -0.98],
      ]),
      top = lathe([
        [0.36, -0.92],
        [0.2, -1.03],
        [0.05, -1.08],
      ]);
    return [
      (u, i) => {
        if (u < 0.8) return q(0);
        if (u < 0.87) return top(0);
        if (u < 0.9) {
          const p = ball(0.08);
          return [p[0], p[1] - 1.17, p[2], 1];
        }
        const a = (i % 8) * 0.7854,
          p = ball(0.06);
        return [cos(a) * 0.43 + p[0], -1.03 + p[1], sin(a) * 0.43 + p[2], 1];
      },
      { tilt: 0.2, spin: 0.007 },
    ];
  }
  if (k === 3)
    return [
      (u) => {
        const a = R() * TAU;
        if (u < 0.17) {
          const r = 0.07 + Math.sqrt(R()) * 0.3;
          return [cos(a) * r, 0, sin(a) * r, 1];
        }
        const r = 0.46 + Math.floor(R() * 20) * 0.042,
          w =
            Math.pow(Math.abs(sin(a * 3 + r * 5) * sin(a * 1.5 + 1)), 2) *
            Math.exp(-Math.pow((r - 0.95) / 0.22, 2));
        return [cos(a) * r, -w * 0.34, sin(a) * r, w > 0.55 ? 1 : 0];
      },
      { tilt: 0.72, spin: 0.012 },
    ];
  if (k === 4) {
    const H = (x: number, z: number) => {
      const g = (a: number, b: number, h: number, s: number) =>
        h * Math.exp(-(Math.hypot(x - a, z - b) / s));
      return (
        g(-0.15, 0.05, 1.35, 0.42) +
        g(0.62, -0.2, 0.8, 0.3) +
        g(-0.75, -0.25, 0.7, 0.28) +
        g(0.3, 0.6, 0.55, 0.3) +
        (sin(x * 9 + z * 4) + sin(z * 11 - x * 5)) * 0.035
      );
    };
    return [
      (u) => {
        if (u > 0.92) {
          const p = ball(0.17);
          return [p[0] + 0.82, p[1] - 0.74, p[2] + 0.5, 1];
        }
        const a = R() * TAU,
          r = Math.sqrt(R()) * 1.3,
          x = cos(a) * r,
          z = Math.round(sin(a) * r * 17) / 17,
          h = H(x, z);
        return [x, 0.58 - h, z, h > 0.98 ? 1 : 0];
      },
      { tilt: 0.38, spin: 0.004 },
    ];
  }
  if (k === 5) {
    const T = [[0, 0, 0.2, 1.5]];
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++)
        if (a || b) T.push([a * 0.58, b * 0.58, 0.19, 0.35 + hash(a + 2, b + 3) * 0.75]);
    let s = 0;
    const w = T.map((t) => (s += t[3] + 0.3));
    return [
      () => {
        const v = R() * s,
          i = w.findIndex((x) => x >= v),
          [x, z, r, h] = T[i],
          G = 0.82,
          f = Math.floor(R() * 4),
          g = R() * 2 - 1;
        if (!i && R() < 0.1) return [0, G - h - R() * 0.34, 0, 1];
        const y = R(),
          m = i ? r : y > 0.8 ? r * 0.45 : y > 0.5 ? r * 0.72 : r,
          q = R();
        if (q < 0.34) return [x + (f & 1 ? m : -m), G - y * h, z + (f & 2 ? m : -m), 0];
        if (q < 0.56) {
          const lv = i ? 1 : [0.5, 0.8, 1][Math.floor(R() * 3)],
            n = i ? r : r * [1, 0.72, 0.45][[0.5, 0.8, 1].indexOf(lv)];
          return f & 2
            ? [x + g * n, G - lv * h, z + (f & 1 ? n : -n), 0]
            : [x + (f & 1 ? n : -n), G - lv * h, z + g * n, 0];
        }
        if (q < 0.66)
          return f & 2
            ? [x + g * r, G, z + (f & 1 ? r : -r), 0]
            : [x + (f & 1 ? r : -r), G, z + g * r, 0];
        const c = (Math.floor(R() * 3) - 1) * 0.5 * m,
          l = (Math.floor((y * h) / 0.09) + 0.5) * 0.09,
          o = f & 1 ? m : -m;
        if (l > h) return [x, G - h, z, 0];
        const on = hash(i * 7 + f * 3 + c * 90, l * 50) > 0.5 ? 1 : 0,
          j = (R() - 0.5) * 0.02;
        return f & 2 ? [x + c + j, G - l, z + o, on] : [x + o, G - l, z + c + j, on];
      },
      { tilt: 0.3, spin: 0.005 },
    ];
  }
  if (k === 6)
    return [
      (u) => {
        if (u < 0.17) {
          const x = R() * 2.8 - 1.4,
            g = (c: number, w: number) => Math.exp(-Math.pow((x - c) / w, 2));
          return [
            x,
            0.02 -
              0.62 * g(0, 0.06) +
              0.34 * g(0.13, 0.05) +
              0.16 * g(-0.14, 0.05) -
              0.1 * g(0.45, 0.1) +
              (R() - 0.5) * 0.018,
            -0.62,
            2,
          ];
        }
        const t = R() * TAU,
          q = Math.acos(R() * 2 - 1),
          s = sin(q);
        return [
          Math.pow(sin(t), 3) * 1.02 * s,
          (-(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 15.5) * s - 0.06,
          cos(q) * 0.5,
          0,
        ];
      },
      { tilt: 0.06, spin: 0.009, beat: true },
    ];
  if (k === 7) {
    const g = lathe([
        [0.5, -0.94],
        [0.54, -0.62],
        [0.4, -0.28],
        [0.06, 0],
        [0.4, 0.28],
        [0.54, 0.62],
        [0.5, 0.94],
      ]),
      cap = lathe([
        [0, 0.95],
        [0.64, 0.95],
        [0.64, 1.05],
        [0, 1.05],
      ]);
    return [
      (u, i) => {
        if (u < 0.4) return g(0);
        if (u < 0.6) {
          const p = cap(0);
          return i % 2 ? p : [p[0], -p[1], p[2], 0];
        }
        if (u < 0.66) {
          const a = (i % 3) * 2.094,
            y = R() * 1.9 - 0.95;
          return [cos(a) * 0.6, y, sin(a) * 0.6, 0];
        }
        if (u < 0.7) return [(R() - 0.5) * 0.025, R() * 0.62, (R() - 0.5) * 0.025, 1];
        const a = R() * TAU;
        if (u < 0.86) {
          const r = Math.sqrt(R()) * 0.47;
          return [cos(a) * r, 0.93 - R() * (0.42 - r * 0.72), sin(a) * r, 1];
        }
        const y = Math.pow(R(), 0.5) * 0.46,
          r = Math.sqrt(R()) * (y < 0.28 ? 0.05 + y * 1.2 : 0.39 + (y - 0.28) * 0.42);
        return [cos(a) * r, -y, sin(a) * r, 1];
      },
      { tilt: 0.2, spin: 0.006 },
    ];
  }
  const glass = lathe([
    [0.04, -1.12],
    [0.32, -1.06],
    [0.56, -0.88],
    [0.7, -0.55],
    [0.66, -0.22],
    [0.5, 0.1],
    [0.34, 0.36],
    [0.29, 0.52],
  ]);
  return [
    (u, i) => {
      if (u < 0.62) return glass(0);
      if (u < 0.8) {
        const a = R() * TAU,
          l = Math.floor(R() * 6),
          r = 0.29 - (l === 5 ? 0.06 : 0);
        return [cos(a) * r, 0.58 + l * 0.075 + a * 0.011, sin(a) * r, 0];
      }
      if (u < 0.83) {
        const p = ball(0.1);
        return [p[0], 1.03 + p[1] * 0.5, p[2], 0];
      }
      if (u < 0.88) {
        const s = i % 2 ? 1 : -1,
          y = R();
        return [s * (0.1 + y * 0.16), 0.5 - y * 0.82, 0, 0];
      }
      const x = R() * 2 - 1,
        a = x * 26;
      return [x * 0.26, -0.34 + sin(a) * 0.07 - (1 - x * x) * 0.06, cos(a) * 0.07, 1];
    },
    { tilt: 0.08, spin: 0.007 },
  ];
}

/** 9 sheep, 10 pages with marked words, 11 PDF, 12 phone and laptop */
export function thing(k: number): Figure {
  const R = Math.random,
    cos = Math.cos,
    sin = Math.sin,
    ball = (r: number) => {
      const u = R() * 2 - 1,
        a = R() * 6.2832,
        q = Math.sqrt(1 - u * u);
      return [cos(a) * q * r, u * r, sin(a) * q * r];
    };
  const line = (x0: number, y0: number, x1: number, y1: number, z: number, h = 0) => {
    const t = R();
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z, h];
  };
  if (k === 9) {
    const curls = Array.from({ length: 34 }, (_, i) => {
      const y = 1 - (i + 0.5) / 17,
        a = i * 2.4,
        q = Math.sqrt(1 - y * y);
      return [cos(a) * q * 0.66, y * 0.42 - 0.08, sin(a) * q * 0.4];
    });
    return [
      (u, i) => {
        if (u < 0.66) {
          for (;;) {
            const c = curls[i % 34],
              p = ball(0.24),
              v = [c[0] + p[0], c[1] + p[1], c[2] + p[2]];
            if (Math.hypot(v[0] / 0.72, (v[1] + 0.08) / 0.5, v[2] / 0.46) > 0.98 || R() < 0.04)
              return [...v, 0];
          }
        }
        if (u < 0.8) {
          const p = ball(1),
            t = p[0] * 0.2;
          return [0.93 + t + p[1] * 0.05, -0.2 + p[1] * 0.2 + t * 0.55, p[2] * 0.16, 1];
        }
        if (u < 0.84) {
          const p = ball(1),
            s = i % 2 ? 1 : -1;
          return [0.82 + p[0] * 0.05, -0.27 + p[1] * 0.05 + 0.03, s * 0.22 + p[2] * 0.1, 1];
        }
        if (u < 0.88) {
          const p = ball(0.13);
          return [0.82 + p[0], -0.42 + p[1], p[2], 0];
        }
        if (u < 0.9) {
          const p = ball(0.1);
          return [-0.84 + p[0], -0.12 + p[1], p[2], 0];
        }
        const l = i % 4,
          a = R() * 6.2832;
        return [
          (l & 1 ? 0.34 : -0.36) + cos(a) * 0.055,
          0.3 + R() * 0.5,
          (l & 2 ? 0.2 : -0.2) + sin(a) * 0.055,
          1,
        ];
      },
      { tilt: 0.16, spin: 0.008 },
    ];
  }
  if (k === 10) {
    const rows = Array.from({ length: 9 }, (_, i) => [
      0.9 - (i % 3) * 0.16 - (i === 8 ? 0.5 : 0),
      [0.2, 0.55, 0, 0.35, 0, 0.1, 0.6, 0, 0][i],
      [0.22, 0.2, 0, 0.3, 0, 0.26, 0.22, 0, 0][i],
    ]);
    return [
      (u) => {
        const s = u < 0.5 ? 0 : u < 0.75 ? 1 : 2,
          z = s * 0.28 - 0.28,
          dx = s * 0.16 - 0.1,
          dy = -s * 0.13 + 0.1,
          v = R();
        if (s || v < 0.3) {
          const e = Math.floor(R() * 4),
            W = 0.66,
            H = 0.88;
          return e < 2
            ? line(dx - W, dy + (e ? H : -H), dx + W, dy + (e ? H : -H), z)
            : line(dx + (e & 1 ? W : -W), dy - H, dx + (e & 1 ? W : -W), dy + H, z);
        }
        const q = rows[Math.floor(R() * 9)],
          y = dy - 0.66 + rows.indexOf(q) * 0.165,
          x = R() * q[0];
        const hot = q[2] && x > q[1] && x < q[1] + q[2];
        return [dx - 0.52 + x * 1.12, y + (R() - 0.5) * (hot ? 0.085 : 0.02), z, hot ? 1 : 0];
      },
      { tilt: 0.12, sway: 0.55 },
    ];
  }
  if (k === 11) {
    const L = letters('PDF', 460, 620);
    return [
      (u) => {
        if (u < 0.42 && L) {
          const p = L();
          return [p[0], p[1] + 0.42, -0.1, 1];
        }
        const z = R() < 0.75 ? -0.08 : 0.08,
          W = 0.68,
          H = 0.92,
          e = R();
        if (e < 0.2) return line(-W, -H, W - 0.34, -H, z);
        if (e < 0.3) return line(W - 0.34, -H, W, -H + 0.34, z);
        if (e < 0.38)
          return R() < 0.5
            ? line(W - 0.34, -H, W - 0.34, -H + 0.34, z)
            : line(W - 0.34, -H + 0.34, W, -H + 0.34, z);
        if (e < 0.56) return line(W, -H + 0.34, W, H, z);
        if (e < 0.74) return line(-W, H, W, H, z);
        if (e < 0.9) return line(-W, -H, -W, H, z);
        const y = -0.62 + Math.floor(R() * 4) * 0.16;
        return line(-0.48, y, 0.14 + (y < -0.4 ? -0.1 : 0.3), y, z);
      },
      { tilt: 0.1, sway: 0.6 },
    ];
  }
  return [
    (u) => {
      const box = (x: number, y: number, w: number, h: number, z: number, r: number) => {
        const e = R() * (w + h) * 2;
        let p =
          e < w
            ? [x + e, y]
            : e < 2 * w
              ? [x + e - w, y + h]
              : e < 2 * w + h
                ? [x, y + e - 2 * w]
                : [x + w, y + e - 2 * w - h];
        const cx = Math.max(x + r, Math.min(x + w - r, p[0])),
          cy = Math.max(y + r, Math.min(y + h - r, p[1])),
          d = Math.hypot(p[0] - cx, p[1] - cy);
        if (d > r) p = [cx + ((p[0] - cx) / d) * r, cy + ((p[1] - cy) / d) * r];
        return [p[0], p[1], z, 0];
      };
      if (u < 0.3) return box(-1.15, -0.72, 1.7, 1.08, 0.1, 0.08);
      if (u < 0.44) {
        const t = R();
        return R() < 0.4
          ? [-1.15 - t * 0.12 * (R() < 0.5 ? 1 : -15.2), 0.38 + t * 0.02, 0.1 - t * 0.75, 0]
          : [-1.05 + Math.floor(R() * 12) * 0.137, 0.39, 0.02 - Math.floor(R() * 5) * 0.11, 0];
      }
      if (u < 0.56) return [-1 + R() * 0.62, -0.5 + Math.floor(R() * 3) * 0.17, 0.1, 0];
      if (u < 0.68) return [-0.18 + R() * 0.55, -0.5 + R() * 0.34, 0.1, 1];
      if (u < 0.86) return box(0.5, -0.42, 0.64, 1.24, -0.45, 0.12);
      if (u < 0.95) return [0.62 + R() * 0.4, 0.1 + R() * 0.3, -0.45, 1];
      return [
        0.62 + R() * (0.38 - Math.floor(R() * 2) * 0.1),
        -0.2 + Math.floor(R() * 2) * 0.12,
        -0.45,
        0,
      ];
    },
    { tilt: 0.2, sway: 0.5 },
  ];
}

export function show(d: Dots, k: number, pose?: Pose) {
  const [shape, own] = k < 9 ? figure(k) : thing(k);
  d.to(shape, { ...own, ...pose });
}

/** Dot positions taken from letters drawn off screen. `div` sets how wide the word ends up. */
export function letters(word: string, h: number, div: number): (() => number[]) | null {
  const c = document.createElement('canvas');
  c.width = 1100;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const f = (z: number) => {
    g.font = '500 ' + z + 'px ' + font();
  };
  f(300);
  f(Math.min(h * 0.72, (300 * 1050) / g.measureText(word).width));
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(word, 550, h * 0.52);
  const px = g.getImageData(0, 0, 1100, h).data,
    ok: number[] = [];
  for (let y = 0; y < h; y += 3)
    for (let x = 0; x < 1100; x += 3) if (px[(y * 1100 + x) * 4 + 3] > 120) ok.push(x, y);
  return ok.length
    ? () => {
        const k = Math.floor((Math.random() * ok.length) / 2) * 2;
        return [
          (ok[k] + Math.random() * 3 - 551) / div,
          (ok[k + 1] + Math.random() * 3 - h / 2) / div,
          0,
        ];
      }
    : null;
}
