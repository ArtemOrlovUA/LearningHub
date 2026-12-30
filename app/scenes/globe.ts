interface Sheet {
  e: HTMLCanvasElement;
  x: CanvasRenderingContext2D;
  im: ImageData;
  px: Uint32Array;
  n: number;
}

interface State {
  lat: number;
  d: number;
  asked?: boolean;
  born?: number;
  cost?: number;
}

export interface Globe {
  /** longitude the viewer looks at, in radians */
  lon: number;
  /** the picture of the Earth, null until it loads */
  tex: Uint32Array | null;
  x: number;
  y: number;
  R: number;
  W: number;
  H: number;
  /** number of the topic on show */
  at: number;
  /** cards beside the globe: x, y, width, height */
  cards: number[][];
  /** how far each line has grown towards its card, 0 to 1 */
  out: number[];
  wide?: boolean;
  held?: boolean;
  fly?: { o: number; a: number; dl: number; da: number; t0: number; ms: number } | null;
  /** the picture did not load */
  off?: boolean;
  ready?: () => void;
  load: () => void;
  fresh: () => void;
  see: (place: number, topic?: number) => { x: number; y: number; z: number };
  look: (topic: number) => void;
  go: (topic: number) => void;
  turn: (dx: number, dy: number) => void;
  nearest: () => number;
  resize: () => void;
  frame: (jump?: boolean) => void;
}

/**
 * The real Earth: NASA satellite colours, relief and city lights, turned pixel by pixel. No WebGL needed.
 * `sets` holds the places of every topic, `views` where to look at each, all as [latitude, longitude].
 */
export function globe(cv: HTMLCanvasElement, sets: number[][][], views: number[][]): Globe {
  const c = cv.getContext('2d')!,
    PI = Math.PI,
    RAD = PI / 180,
    sin = Math.sin,
    cos = Math.cos,
    TW = innerWidth < 760 ? 2048 : 4096,
    TH = TW / 2,
    SUN = [-0.56, 0.44, 0.702];
  const V = sets.map((q) =>
    q.map(([a, o]) => [cos(a * RAD) * sin(o * RAD), sin(a * RAD), cos(a * RAD) * cos(o * RAD)]),
  );
  const g = {
    lon: 10 * RAD,
    lat: 20 * RAD,
    x: 0,
    y: 0,
    R: 300,
    W: cv.offsetWidth,
    H: 0,
    cards: [],
    out: [0, 0, 0],
    at: 0,
    tex: null,
    show: 0,
    d: 1,
  } as unknown as Globe & State;
  // tables, so that a pixel costs a few multiplications
  const N = 4096,
    ASIN = new Float32Array(N + 1),
    DAY = new Float32Array(N + 1),
    DARK = new Float32Array(N + 1),
    RIM = new Float32Array(N + 1),
    GLINT = new Float32Array(N + 1),
    ss = (a: number, b: number, x: number) => {
      x = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return x * x * (3 - 2 * x);
    };
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * 2 - 1;
    ASIN[i] = (0.5 - Math.asin(u) / PI) * TH;
    DAY[i] = 0.045 + 1.13 * ss(-0.1, 0.62, u);
    DARK[i] = 1.5 * (1 - ss(-0.12, 0.2, u));
    RIM[i] = Math.pow(1 - i / N, 2.6);
    GLINT[i] = u > 0 ? 46 * Math.pow(u, 26) + 34 * Math.pow(u, 160) : 0;
  }
  const hl = Math.hypot(SUN[0], SUN[1], SUN[2] + 1),
    HX = SUN[0] / hl,
    HY = SUN[1] / hl,
    HZ = (SUN[2] + 1) / hl;
  const sheet = (n: number): Sheet => {
    const e = document.createElement('canvas');
    e.width = e.height = n;
    const x = e.getContext('2d')!,
      im = x.createImageData(n, n);
    return { e, x, im, px: new Uint32Array(im.data.buffer), n };
  };
  const paint = (b: Sheet, lon: number, lat: number, y0: number, y1: number) => {
    const { n, px } = b,
      m = n / 2,
      r = m - 1,
      cl = cos(lat),
      sl = sin(lat),
      T = g.tex,
      half = N / 2,
      MU = TW - 1,
      base = (lon / (2 * PI) + 0.5) * TW + TW * 4,
      k = TW / (2 * PI);
    for (let y = y0; y < y1; y++) {
      const ny = (m - 0.5 - y) / r,
        w2 = 1 - ny * ny,
        row = y * n;
      if (w2 <= 0) continue;
      const w = Math.sqrt(w2) * r,
        a = Math.max(0, Math.floor(m - 0.5 - w)),
        z = Math.min(n - 1, Math.ceil(m - 0.5 + w)),
        dy = ny * SUN[1],
        hy = ny * HY;
      for (let x = a; x <= z; x++) {
        const nx = (x + 0.5 - m) / r,
          q = w2 - nx * nx,
          nz = q > 0 ? Math.sqrt(q) : 0,
          Y = ny * cl + nz * sl,
          Z = nz * cl - ny * sl;
        let t = 0x80402010;
        if (T) {
          const ax = nx < 0 ? -nx : nx,
            az = Z < 0 ? -Z : Z,
            big = ax > az,
            v = big ? az / ax : ax / (az || 1e-9),
            v2 = v * v;
          let o =
            v *
            (0.99997726 +
              v2 *
                (-0.33262347 +
                  v2 * (0.19354346 + v2 * (-0.11643287 + v2 * (0.05265332 - v2 * 0.0117212)))));
          if (big) o = PI / 2 - o;
          if (Z < 0) o = PI - o;
          if (nx < 0) o = -o;
          let ty = ASIN[((Y + 1) * half) | 0] | 0;
          if (ty >= TH) ty = TH - 1;
          t = T[ty * TW + ((base + o * k) & MU)];
        }
        const l = ((nx * SUN[0] + dy + nz * SUN[2] + 1) * half) | 0,
          d = DAY[l],
          f = RIM[(nz * N) | 0] * (0.12 + d * 0.8),
          h = t >>> 24,
          city = (h & 127) * 2 * DARK[l],
          s = h > 127 ? GLINT[((nx * HX + hy + nz * HZ + 1) * half) | 0] : 0;
        let R = (t & 255) * d + city + s + 78 * f,
          G = ((t >> 8) & 255) * d + city * 0.72 + s * 0.93 + 132 * f,
          B = ((t >> 16) & 255) * d + city * 0.4 + s * 0.82 + 226 * f + 3;
        if (R > 255) R = 255;
        if (G > 255) G = 255;
        if (B > 255) B = 255;
        const e =
          q > 0.02 ? 1 : Math.max(0, Math.min(1, (1 - Math.sqrt(nx * nx + ny * ny)) * r + 0.5));
        px[row + x] = ((e * 255) << 24) | (B << 16) | (G << 8) | R;
      }
    }
  };
  let quick: Sheet,
    fine: Sheet,
    line = 0,
    sharp = 0,
    sky: HTMLCanvasElement,
    key = '';
  g.resize = () => {
    const d = (g.d = Math.min(2, devicePixelRatio || 1));
    g.W = cv.offsetWidth;
    g.H = cv.offsetHeight;
    cv.width = g.W * d;
    cv.height = g.H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    sky = document.createElement('canvas');
    sky.width = cv.width;
    sky.height = cv.height;
    const k = sky.getContext('2d')!;
    k.scale(d, d);
    k.fillStyle = '#E4ECFF';
    let h = 7;
    const R = () => (h = (h * 16807) % 2147483647) / 2147483647;
    for (let i = (g.W * g.H) / 3400; i > 0; i--) {
      const y = R() * g.H,
        x = R() * g.W,
        m = Math.pow(R(), 3);
      if (
        g.wide
          ? x < g.x - g.R * 0.9 && x > g.x - g.R - 560 && Math.abs(y - g.y) < 330
          : y < g.y - g.R
      )
        continue;
      /* keep the words clean */ k.globalAlpha =
        (0.18 + 0.8 * m) * Math.min(1, y / 260, (g.H - y) / 200);
      k.beginPath();
      k.arc(x, y, 0.45 + m * 0.85, 0, 6.29);
      k.fill();
    }
  };
  // two copies of the ball: a light one for turning, a detailed one for rest
  g.fresh = () => {
    const a = Math.ceil(g.R * 2 * (g.W < 760 ? 1.4 : 1)) + 2,
      b = Math.min(1700, Math.ceil(g.R * 2 * Math.max(1.6, g.d)) + 2);
    if (!quick || quick.n !== a) quick = sheet(a);
    if (!fine || fine.n !== b) fine = sheet(b);
    key = '';
  };
  g.load = () => {
    if (g.asked) return;
    g.asked = true;
    fetch('/earth.webp')
      .then((r) => {
        if (!r.ok) throw r.status;
        return r.blob();
      })
      .then(createImageBitmap)
      .then((im) => {
        const get = (sx: number, sy: number, sw: number, sh: number) => {
          const e = document.createElement('canvas');
          e.width = TW;
          e.height = TH;
          const x = e.getContext('2d', { willReadFrequently: true })!;
          x.drawImage(im, sx, sy, sw, sh, 0, 0, TW, TH);
          return x.getImageData(0, 0, TW, TH).data;
        };
        const A = get(0, 0, 4096, 2048),
          L = get(0, 2048, 2048, 1024),
          S = get(2048, 2048, 2048, 1024);
        for (let i = 0; i < A.length; i += 4)
          A[i + 3] = ((i / 4) % TW > TW * 0.994 ? 0 : L[i] >> 1) | (S[i] > 127 ? 128 : 0);
        im.close();
        g.tex = new Uint32Array(A.buffer);
        key = '';
        g.born = performance.now();
        if (g.ready) g.ready();
      })
      .catch((e) => {
        g.off = true;
        console.warn('Earth picture did not load', e);
      });
  };
  const view = (p: number[]) => {
    const s = sin(g.lon),
      o = cos(g.lon),
      X = p[0] * o - p[2] * s,
      Z = p[2] * o + p[0] * s,
      cl = cos(g.lat),
      sl = sin(g.lat);
    return [X, p[1] * cl - Z * sl, p[1] * sl + Z * cl];
  };
  g.see = (j, i = g.at) => {
    const p = view(V[i][j]);
    return { x: g.x + p[0] * g.R, y: g.y - p[1] * g.R, z: p[2] };
  };
  const aim = (i: number) => [views[i][1] * RAD, views[i][0] * RAD];
  g.look = (i) => {
    [g.lon, g.lat] = aim(i);
  };
  g.go = (i) => {
    const [o, a] = aim(i),
      dl = Math.atan2(sin(o - g.lon), cos(o - g.lon)),
      da = a - g.lat;
    g.fly = {
      o: g.lon,
      a: g.lat,
      dl,
      da,
      t0: performance.now(),
      ms: 800 + 1000 * Math.sqrt(Math.hypot(dl * cos(a), da)),
    };
    g.at = i;
  };
  g.turn = (dx, dy) => {
    g.lon -= dx / g.R / Math.max(0.4, cos(g.lat));
    g.lat = Math.max(-1.2, Math.min(1.2, g.lat + dy / g.R));
  };
  g.nearest = () => {
    let b = 0,
      m = 9;
    views.forEach(([a, o], i) => {
      const d = Math.acos(
        Math.min(1, sin(a * RAD) * sin(g.lat) + cos(a * RAD) * cos(g.lat) * cos(o * RAD - g.lon)),
      );
      if (d < m) {
        m = d;
        b = i;
      }
    });
    return b;
  };
  g.frame = (jump) => {
    const now = performance.now(),
      F = g.fly;
    let e = 1;
    if (F) {
      const t = Math.min(1, (now - F.t0) / F.ms);
      e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      g.lon = F.o + F.dl * e;
      g.lat = F.a + F.da * e;
      if (t >= 1) {
        g.fly = null;
        e = 1;
      }
    }
    const k = g.lon.toFixed(5) + g.lat.toFixed(5);
    if (k !== key) {
      key = k;
      line = sharp = 0;
      if (!jump) {
        paint(quick, g.lon, g.lat, 0, quick.n);
        quick.x.putImageData(quick.im, 0, 0);
        g.cost = (g.cost || 6) * 0.75 + (performance.now() - now) * 0.25;
        if (g.cost > 9 && quick.n > g.R * 1.25) {
          quick = sheet(Math.ceil(quick.n * 0.86));
          paint(quick, g.lon, g.lat, 0, quick.n);
          quick.x.putImageData(quick.im, 0, 0);
          g.cost = 6;
        } /* a slow computer turns a lighter ball */
      }
    } else if (!jump && line < fine.n && !g.held) {
      const t = now + 7;
      do {
        paint(fine, g.lon, g.lat, line, Math.min(fine.n, line + 24));
        line += 24;
      } while (line < fine.n && performance.now() < t);
      if (line >= fine.n) fine.x.putImageData(fine.im, 0, 0);
    }
    if (jump) {
      paint(fine, g.lon, g.lat, 0, fine.n);
      fine.x.putImageData(fine.im, 0, 0);
      line = fine.n;
      sharp = 1;
    } else if (line >= fine.n)
      sharp = Math.min(!g.born || now - g.born > 700 ? 1 : 0, sharp + 0.12);
    const { x, y, R } = g;
    c.clearRect(0, 0, g.W, g.H);
    c.drawImage(sky, 0, 0, g.W, g.H);
    // air around the ball, brighter where the sun is
    let a = c.createRadialGradient(
      x - R * 0.1,
      y - R * 0.08,
      R * 0.9,
      x - R * 0.1,
      y - R * 0.08,
      R * 1.32,
    );
    a.addColorStop(0, 'rgba(86,142,240,.42)');
    a.addColorStop(0.3, 'rgba(70,122,224,.16)');
    a.addColorStop(1, 'rgba(60,110,210,0)');
    c.fillStyle = a;
    c.fillRect(x - R * 1.5, y - R * 1.5, R * 3, R * 3);
    a = c.createRadialGradient(x, y, R * 0.985, x, y, R * 1.05);
    a.addColorStop(0, 'rgba(140,186,255,.6)');
    a.addColorStop(1, 'rgba(110,160,255,0)');
    c.save();
    c.beginPath();
    c.arc(x, y, R * 1.06, 0, 6.29);
    c.fillStyle = a;
    c.globalAlpha = 0.75;
    c.fill();
    c.restore();
    c.fillStyle = '#060A14';
    c.beginPath();
    c.arc(x, y, R, 0, 6.29);
    c.fill();
    const S = R + R / (quick.n / 2 - 1);
    if (sharp < 1) {
      c.globalAlpha = g.born ? Math.min(1, (now - g.born) / 700) : 0.5;
      c.drawImage(quick.e, x - S, y - S, S * 2, S * 2);
      c.globalAlpha = 1;
    }
    if (sharp) {
      const s = R + R / (fine.n / 2 - 1);
      c.globalAlpha = sharp;
      c.drawImage(fine.e, x - s, y - s, s * 2, s * 2);
      c.globalAlpha = 1;
    }
    // the places of this topic, each tied to its own card
    if (g.fly) return;
    V[g.at].forEach((v, j) => {
      const p = g.see(j),
        t = g.out[j],
        q = g.cards[j];
      if (t < 0.02 || p.z < 0.02) return;
      if (q && g.wide) {
        const ex = Math.max(q[0] + 14, Math.min(q[0] + q[2] - 14, p.x)),
          ey = Math.max(q[1] + 14, Math.min(q[1] + q[3] - 14, p.y));
        c.globalAlpha = t * 0.9;
        c.strokeStyle = '#FFB066';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x + (ex - p.x) * t, p.y + (ey - p.y) * t);
        c.stroke();
      }
      c.globalAlpha = t;
      c.fillStyle = '#FFB066';
      c.strokeStyle = '#1A1206';
      c.beginPath();
      c.arc(p.x, p.y, 6 * t, 0, 6.29);
      c.fill();
      c.stroke();
      if (!jump) {
        const w = (now / 2600 + j / 3) % 1;
        c.globalAlpha = (1 - w) * 0.7 * t;
        c.strokeStyle = '#FFB066';
        c.beginPath();
        c.arc(p.x, p.y, 6 + w * 24, 0, 6.29);
        c.stroke();
      }
    });
    c.globalAlpha = 1;
  };
  return g;
}
