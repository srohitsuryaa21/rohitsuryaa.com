// The tools the shapes of the work section are made with (shapes.ts, objects.ts). A shape is a list of parts; every part says how many of the
// dots it gets and where one of them goes. Units: about -1 to 1, y points up.
// Each dot is x, y, z and a code: the whole number says how it moves (see MOVE), the fraction how much project colour it has.

export const MOVE = { still: 0, spin: 1, sweep: 2, wave: 3, wind: 4, wheels: 5, current: 6, turn: 7, sway: 8 } as const;
export type Dot = [x: number, y: number, z: number, colour?: number, move?: number];
export type Part = [share: number, at: (r: () => number, i: number) => Dot];
export interface Shape {
  dots: Float32Array;
  /** how much smaller it has to be, and how far up it moves, to stay clear of the text above and below */ fit: [number, number];
  /** how far the camera looks down and around, in radians */ pitch: number; yaw: number;
  /** centre of the spin or the wheels (x, y); how far the sweep goes, how deep the cables hang, or how fast it turns */ pivot: [number, number, number];
}

export const TAU = Math.PI * 2;
export const random = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** measures a shape as the camera sees it while it sways from side to side */
const fit = (dots: Float32Array, { pitch, yaw }: { pitch: number; yaw: number }): [number, number] => {
  let top = -9, low = 9;
  for (const turn of [yaw - 0.3, yaw, yaw + 0.3]) for (let i = 0; i < dots.length; i += 12) {
    const x = dots[i], y = dots[i + 1], z = dots[i + 2], move = Math.floor(dots[i + 3] + 0.001);
    if (move === MOVE.wind || move === MOVE.current) continue;
    const near = z * Math.cos(turn) - x * Math.sin(turn), up = (y * Math.cos(pitch) - near * Math.sin(pitch)) * (4.2 / (4.2 - near * Math.cos(pitch) - y * Math.sin(pitch)));
    top = Math.max(top, up); low = Math.min(low, up);
  }
  return [Math.min(1, 1.98 / (top - low)), -(top + low) / 2];
};

export const make = (n: number, parts: Part[], view: Omit<Shape, 'dots' | 'fit'>): Shape => {
  const r = random(7), dots = new Float32Array(n * 4), order = Array.from({ length: n }, (_, i) => i), total = parts.reduce((s, [k]) => s + k, 0);
  // the dots are dealt out in random order, so every part of one shape feeds every part of the next
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  let at = 0, sum = 0;
  for (const [share, dot] of parts) {
    sum += share;
    for (const end = Math.round((sum / total) * n), from = at; at < end; at++) {
      const [x, y, z, colour = 0, move = 0] = dot(r, at - from);
      dots.set([x, y, z, move + colour * 0.9], order[at] * 4);
    }
  }
  return { dots, fit: fit(dots, view), ...view };
};

/** a dot on the surface of a box; `edge` of them sit on its edges, which is what makes it read as a box */
export const box = (r: () => number, cx: number, cy: number, cz: number, w: number, h: number, d: number, edge = 0.5): [number, number, number] => {
  const p = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1], side = () => (r() < 0.5 ? -1 : 1), k = Math.floor(r() * 3);
  p[k] = side();
  if (r() < edge) p[(k + 1) % 3] = side();
  return [cx + (p[0] * w) / 2, cy + (p[1] * h) / 2, cz + (p[2] * d) / 2];
};

export type P3 = [number, number, number];
type At = (r: () => number) => P3;

/** Dots do not hide each other, so a box that stands still gets them only on the sides you see: front, right and top. */
export const solid = (r: () => number, cx: number, cy: number, cz: number, w: number, h: number, d: number, edge = 0.5): P3 => {
  const a = w * h, b = d * h, c = w * d, k = r() * (a + b + c), on = r() < edge, side = r() < 0.5 ? -1 : 1, swap = r();
  let u = r() * 2 - 1, v = r() * 2 - 1;
  const [l, m] = k < a ? [w, h] : k < a + b ? [d, h] : [w, d];
  if (on) { if (swap < l / (l + m)) v = side; else u = side; }
  return k < a ? [cx + (u * w) / 2, cy + (v * h) / 2, cz + d / 2] : k < a + b ? [cx + w / 2, cy + (v * h) / 2, cz + (u * d) / 2] : [cx + (u * w) / 2, cy + h / 2, cz + (v * d) / 2];
};

/** dots along lines, every line getting as many as its length asks for */
export const wires = (lines: number[][][], loose = 0.006): At => {
  const parts: { a: number[]; b: number[]; to: number }[] = [];
  let sum = 0;
  for (const l of lines) for (let i = 1; i < l.length; i++) parts.push({ a: l[i - 1], b: l[i], to: (sum += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1], l[i][2] - l[i - 1][2])) });
  return (r) => {
    const k = r() * sum;
    let lo = 0, hi = parts.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (parts[m].to < k) lo = m + 1; else hi = m; }
    const { a, b } = parts[lo], t = r(), j = () => (r() - 0.5) * loose;
    return [a[0] + (b[0] - a[0]) * t + j(), a[1] + (b[1] - a[1]) * t + j(), a[2] + (b[2] - a[2]) * t + j()];
  };
};
/** a line through f(0) to f(1) */
export const trace = (f: (t: number) => number[], steps = 28) => Array.from({ length: steps + 1 }, (_, i) => f(i / steps));
/** a circle; `flat` lies on the ground, otherwise it faces you */
export const circle = (x: number, y: number, z: number, rad: number, flat = false, from = 0, to = TAU) => trace((t) => { const a = from + (to - from) * t, c = Math.cos(a) * rad, s = Math.sin(a) * rad; return flat ? [x + c, y, z + s] : [x + c, y + s, z]; }, 40);
/** a smooth curve through points [x, y], read at x */
export const curve = (pts: [number, number][]) => (x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], slope = (k: number) => (k <= 0 || k >= pts.length - 1 ? (k <= 0 ? (pts[1][1] - pts[0][1]) / (pts[1][0] - pts[0][0]) : (y1 - y0) / (x1 - x0)) : (pts[k + 1][1] - pts[k - 1][1]) / (pts[k + 1][0] - pts[k - 1][0]));
    const w = x1 - x0, t = (x - x0) / w, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * w * slope(i - 1) + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * w * slope(i);
  }
  return pts[pts.length - 1][1];
};
