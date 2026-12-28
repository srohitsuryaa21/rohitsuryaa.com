// What the dots of the work section (cloud.ts) form, one object per project: the first three here, the others in
// objects.ts, all made with the tools in dots.ts.
import { MOVE, TAU, box, make, random, type Dot, type Shape } from './dots';
import { objects } from './objects';

/** a wind turbine, and the wind it is waiting for */
const turbine = (n: number) => make(n, [
  [15, (r) => { const h = r(), a = r() * TAU, w = 0.052 - h * 0.026; return [Math.cos(a) * w, -1 + h * 1.27, Math.sin(a) * w]; }],
  [4, (r) => box(r, 0, 0.3, -0.05, 0.1, 0.1, 0.26, 0.4)],
  [3, (r) => { const a = r() * TAU, b = Math.acos(r()); return [Math.cos(a) * Math.sin(b) * 0.055, 0.3 + Math.sin(a) * Math.sin(b) * 0.055, 0.09 + Math.cos(b) * 0.07, 1, MOVE.spin]; }],
  [46, (r, i) => {
    const l = Math.pow(r(), 0.85), a = (i % 3) * (TAU / 3) + Math.PI / 2, side = r();
    const chord = (l < 0.16 ? 0.03 + l * 0.52 : 0.113 * (1 - (l - 0.16) * 0.94)), c = (r() < 0.45 ? Math.round(side) : side) - 0.3;
    const len = 0.05 + l * 0.75, twist = 0.65 * (1 - l), across = c * chord * 1.35;
    const u = across * Math.cos(twist), z = 0.1 + across * Math.sin(twist) + (r() - 0.5) * 0.012;
    return [Math.cos(a) * len - Math.sin(a) * u, 0.3 + Math.sin(a) * len + Math.cos(a) * u, z, 1, MOVE.spin];
  }],
  [9, (r) => { const a = r() * TAU, d = Math.sqrt(r()) * 0.62; return [Math.cos(a) * d, -1 + 0.03 * Math.sin(d * 9 + a * 2), Math.sin(a) * d * 0.6, 0]; }],
  // gusts: short trails that keep passing through
  [15, (r, i) => { const g = i % 26, k = random(g + 40), y = -0.55 + k() * 1.5, z = -0.7 + k() * 1.4; return [((g * 0.37) % 2.8) - 1.4 + r() * 0.42, y + (r() - 0.5) * 0.008, z, 0.35, MOVE.wind]; }],
], { pitch: 0.1, yaw: -0.5, pivot: [0, 0.3, 0] });

/** a laser cutting the platinum track of a sensor */
const laser = (n: number) => {
  // the track: ten runs back and forth, joined at alternating ends
  const runs = 10, x0 = -0.62, step = 0.115, long = 0.62;
  return make(n, [
    [20, (r) => box(r, 0, -0.62, 0, 1.75, 0.12, 1.02, 0.55)],
    [30, (r) => {
      const k = Math.floor(r() * runs), wide = 0.018, jitter = (r() - 0.5) * wide * 2;
      if (r() < 0.84 || k === runs - 1) return [x0 + k * step + jitter, -0.545, (r() - 0.5) * long, 1];
      return [x0 + (k + r()) * step, -0.545, (k % 2 ? -0.5 : 0.5) * long + jitter, 1];
    }],
    [5, (r) => { const s = r() < 0.5 ? 0 : 1; return [0.7 + r() * 0.12, -0.545, (s ? 0.2 : -0.36) + r() * 0.16, 1]; }],
    [13, (r) => [...box(r, -0.02, 0.66, 0, 0.4, 0.46, 0.4, 0.5), 0, MOVE.sweep]],
    [8, (r) => { const h = r(), a = r() * TAU, w = 0.045 + h * 0.13; return [-0.02 + Math.cos(a) * w, 0.16 + h * 0.27, Math.sin(a) * w, 0, MOVE.sweep]; }],
    [9, (r) => { const h = r(); return [-0.02 + (r() - 0.5) * 0.012, -0.54 + h * 0.7, (r() - 0.5) * 0.012, 1, MOVE.sweep]; }],
    // sparks where the beam lands
    [8, (r) => { const a = r() * TAU, d = Math.pow(r(), 2) * 0.3; return [-0.02 + Math.cos(a) * d, -0.535 + d * (0.25 + r() * 0.95), Math.sin(a) * d, 1, MOVE.sweep]; }],
  ], { pitch: 0.42, yaw: -0.55, pivot: [0, 0, 0.5] });
};

/** A container ship under way, bow towards you. Dots do not hide each other, so only the sides that face you get any. */
const ship = (n: number) => {
  const DECK = -0.2, KEEL = -0.56, bays = 8, rows = 4, w = 0.176, h = 0.128, d = 0.118;
  // half the width of the hull at a place along it, and how far the bow leans forward above the water
  const half = (x: number) => 0.27 * Math.min(1, Math.pow(Math.max(0, (1 - x) / 0.42), 0.6));
  const levels = Array.from({ length: bays * rows }, (_, i) => { const b = Math.floor(i / rows), k = random(i * 31 + 9); return Math.max(1, (b === bays - 1 ? 2 : b === 0 ? 3 : 4) - (k() < 0.34 ? 1 : 0)); });
  const level = (b: number, z: number) => (b < 0 || z < 0 || b >= bays || z >= rows ? 0 : levels[b * rows + z]);
  // a face: its centre, its two directions, and the colour of its container
  const faces: { o: number[]; u: number[]; v: number[]; c: number }[] = [];
  for (let b = 0; b < bays; b++) for (let z = 0; z < rows; z++) for (let y = 0; y < level(b, z); y++) {
    const k = random(b * 97 + z * 13 + y * 7 + 3)(), c = k < 0.4 ? 1 : k < 0.55 ? 0.5 : 0, o = [-0.56 + b * (w + 0.01), DECK + 0.075 + y * (h + 0.006), (z - (rows - 1) / 2) * (d + 0.006)];
    if (y === level(b, z) - 1) faces.push({ o: [o[0], o[1] + h / 2, o[2]], u: [w / 2, 0, 0], v: [0, 0, d / 2], c });
    if (y >= level(b, z + 1)) faces.push({ o: [o[0], o[1], o[2] + d / 2], u: [w / 2, 0, 0], v: [0, h / 2, 0], c });
    if (y >= level(b + 1, z)) faces.push({ o: [o[0] + w / 2, o[1], o[2]], u: [0, 0, d / 2], v: [0, h / 2, 0], c });
  }
  const side = (x: number, k: number, s: number): [number, number, number] => [x - k * 0.16 * Math.max(0, (x - 0.5) * 2), DECK + (KEEL - DECK) * k + 0.09 * Math.pow(Math.max(0, x), 4) * (1 - k), s * half(x) * (1 - k * 0.3)];
  return make(n, [
    // hull: the rail, the side, and the red part below
    [11, (r) => [...side(-1 + r() * 2, r() * 0.03, r() < 0.62 ? 1 : -1), 0]],
    [20, (r) => { const k = r(); return [...side(-1 + 2 * Math.pow(r(), 0.8), k, 1), k > 0.66 ? 1 : 0]; }],
    [4, (r) => [...side(-1 + r() * 2, 0.66 + r() * 0.02, 1), 1]],
    [4, (r) => { const k = r(); return [...side(1, k, r() - 0.5), k > 0.66 ? 1 : 0]; }],
    [46, (r, i) => {
      const f = faces[i % faces.length], on = r() < 0.6, a = r() * 2 - 1, b = r() < 0.5 ? -1 : 1, [p, q] = on ? (r() < 0.55 ? [a, b] : [b, a]) : [Math.round((r() * 2 - 1) * 4) / 4, r() * 2 - 1];
      return [f.o[0] + f.u[0] * p + f.v[0] * q, f.o[1] + f.u[1] * p + f.v[1] * q, f.o[2] + f.u[2] * p + f.v[2] * q, f.c];
    }],
    // the bridge and the funnel
    [9, (r) => { const [x, y, z] = box(r, -0.8, 0.2, 0, 0.15, 0.8, 0.4, 0.55); return [x, y, z]; }],
    [3, (r) => box(r, -0.78, 0.53, 0, 0.19, 0.1, 0.6, 0.6)],
    [3, (r) => [...box(r, -0.94, 0.3, 0, 0.09, 0.36, 0.14, 0.5), 1]],
    // the sea, thinning out towards its edge, and the wave at the bow
    [17, (r) => { const a = r() * TAU, l = Math.pow(r(), 0.7); return [Math.cos(a) * l * 1.5, KEEL + 0.03, Math.sin(a) * l * 0.95, 0.15, MOVE.wave]; }],
    [3, (r) => { const l = r(), s = r() < 0.5 ? -1 : 1; return [0.95 - l * 1.1, KEEL + 0.05 + r() * 0.05 * (1 - l), s * (0.05 + l * 0.42 + r() * 0.03), 0, MOVE.wave]; }],
  ], { pitch: 0.24, yaw: -0.62, pivot: [0, 0, 0] });
};

/** The logo of a project, as thick as a badge: the second step of its story, and the object of a project without one of its own. */
export async function badge(slug: string, n: number): Promise<Shape> {
  const img = new Image(), size = 200;
  img.src = `/images/logos/${slug}.svg`;
  await img.decode();
  const c = Object.assign(document.createElement('canvas'), { width: size, height: size }).getContext('2d', { willReadFrequently: true })!;
  c.drawImage(img, 0, 0, size, size);
  const px = c.getImageData(0, 0, size, size).data, seen: [number, number, number, boolean][] = [];
  const lit = (x: number, y: number) => { const i = (y * size + x) * 4; return x >= 0 && y >= 0 && x < size && y < size && px[i] > 130; };
  // everything drawn on the dark tile counts; the tile and its thin border do not
  for (let y = 10; y < size - 10; y++) for (let x = 10; x < size - 10; x++) if (lit(x, y)) seen.push([x, y, px[(y * size + x) * 4 + 1] < 150 ? 1 : 0, !(lit(x - 2, y) && lit(x + 2, y) && lit(x, y - 2) && lit(x, y + 2))]);
  const rim = seen.filter((s) => s[3]), place = (r: () => number, [x, y, colour]: (typeof seen)[number], z: number): Dot => [((x + r()) / size - 0.5) * 2.3, (0.5 - (y + r()) / size) * 2.3, z, colour];
  return make(n, [
    [62, (r) => place(r, seen[Math.floor(r() * seen.length)], r() < 0.7 ? 0.13 : -0.13)],
    [38, (r) => place(r, rim[Math.floor(r() * rim.length)], (r() - 0.5) * 0.26)],
  ], { pitch: 0.12, yaw: -0.45, pivot: [0, 0, 0] });
}

const own: Record<string, (n: number) => Shape> = { 'jumo-laser-trimming': laser, 'windmill-pitch-prediction': turbine, 'supply-chain-intelligence': ship, ...objects };
export const shapeOf = (slug: string, n: number) => (own[slug] ? Promise.resolve(own[slug](n)) : badge(slug, n));
