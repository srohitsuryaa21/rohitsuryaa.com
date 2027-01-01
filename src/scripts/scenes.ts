// What the dots become while a project's story plays (work.ts): a new picture for every step of it. The steps are the tiles
// in Home.astro: 0 the headline number, 1 the project, 2 the question, 3 the problem, 4 a chart, 5 how it was built, 6 the
// result, 7 the whole story. Step 0 shows the object of the project (shapes.ts) and step 1 its logo. The two charts are
// drawn from the numbers of cardCharts.ts, so the dots and the chart next to them always say the same.
import type { Chart } from '../data/cardCharts';
import { MOVE, TAU, circle, make, random, solid, trace, wires, type Dot, type P3, type Part, type Shape } from './dots';
import { badge } from './shapes';

type Plain<T> = T extends unknown ? Omit<T, 'h' | 'note'> : never;
export type Figure = Plain<Chart>;
type R = () => number;
type Lines = number[][][];
type View = Partial<Omit<Shape, 'dots' | 'fit'>>;
const sides = [-1, 1];
const show = (n: number, parts: Part[], view: View = {}) => make(n, parts, { pitch: 0.16, yaw: -0.38, pivot: [0, 0, 0], ...view });
const range = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));

// ── tools ──
const line = (share: number, lines: Lines, colour = 0, move = 0, loose = 0.012): Part => { const at = wires(lines, loose); return [share, (r) => [...at(r), colour, move]]; };
/** picks one of a list, the large ones more often */
const pick = <T>(list: T[], weight: (t: T) => number) => {
  let sum = 0;
  const to = list.map((t) => (sum += weight(t)));
  return (r: R) => { const k = r() * sum; let i = 0; while (i < to.length - 1 && to[i] < k) i++; return list[i]; };
};
type Box = [x: number, y: number, z: number, w: number, h: number, d: number, colour?: number];
const boxes = (share: number, list: Box[], edge = 0.62, move = 0): Part => {
  const one = pick(list, ([, , , w, h, d]) => w * h + h * d + w * d + 0.004);
  return [share, (r) => { const [x, y, z, w, h, d, c = 0] = one(r); return [...solid(r, x, y, z, w, h, d, edge), c, move]; }];
};
type Ball = [x: number, y: number, z: number, rad: number, colour?: number];
const balls = (share: number, list: Ball[], move = 0): Part => {
  const one = pick(list, (b) => b[3] * b[3]);
  return [share, (r) => { const [x, y, z, rad, c = 0] = one(r), a = r() * TAU, h = r() * 2 - 1, w = Math.sqrt(1 - h * h) * rad; return [x + Math.cos(a) * w, y + h * rad, z + Math.sin(a) * w, c, move]; }];
};
/** a body turned on a lathe: its outline from the top down, as [height, radius] */
const lathe = (share: number, outline: [number, number][], colour = 0, move = 0): Part => {
  const one = pick(outline.slice(1).map((b, i) => [outline[i], b]), ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) * (a[1] + b[1] + 0.05));
  return [share, (r) => { const [a, b] = one(r), t = r() < 0.25 ? 0 : r(), s = r() * TAU, w = a[1] + (b[1] - a[1]) * t; return [Math.cos(s) * w, a[0] + (b[0] - a[0]) * t, Math.sin(s) * w, colour, move]; }];
};
/** the same parts, moved, turned (about z, then y) and scaled */
const put = (parts: Part[], x: number, y: number, z = 0, turn = 0, spin = 0, scale = 1): Part[] => {
  const c = Math.cos(turn), s = Math.sin(turn), cy = Math.cos(spin), sy = Math.sin(spin);
  return parts.map(([share, at]) => [share, (r, i) => {
    const [a, b, d, colour, move] = at(r, i), u = (a * c - b * s) * scale, v = (a * s + b * c) * scale, w = d * scale;
    return [x + u * cy + w * sy, y + v, z + w * cy - u * sy, colour, move];
  }]);
};
const glyphs = new Map<string, { at: [number, number][]; ratio: number }>();
/** Letters made of dots. `high` is the height of a capital; a text wider than `room` is set smaller. */
const say = (share: number, text: string, x: number, y: number, z: number, high: number, colour = 0, room = 2, move = 0): Part => {
  let g = glyphs.get(text);
  if (!g) {
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!, font = `800 100px ${getComputedStyle(document.documentElement).getPropertyValue('--display') || 'sans-serif'}`;
    c.font = font;
    const w = (c.canvas.width = Math.ceil(c.measureText(text).width) + 8), h = (c.canvas.height = 130);
    c.font = font; c.fillStyle = '#fff'; c.fillText(text, 4, 100);
    const px = c.getImageData(0, 0, w, h).data, at: [number, number][] = [];
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) if (px[(v * w + u) * 4 + 3] > 120) at.push([(u - w / 2) / 72, (100 - 36 - v) / 72]);
    g = { at, ratio: w / 72 };
    glyphs.set(text, g);
  }
  const { at, ratio } = g, s = Math.min(high, room / ratio);
  return [share, (r) => { const [u, v] = at[Math.floor(r() * at.length)]; return [x + (u + r() / 72) * s, y + (v + r() / 72) * s, z + (r() < 0.75 ? 0.02 : -0.02), colour, move]; }];
};
const ground = (share: number, y: number, w = 1.05, d = 0.7): Part => [share, (r) => { const a = r() * TAU, k = Math.sqrt(r()); return [Math.cos(a) * k * w, y, Math.sin(a) * k * d]; }];
const rect = (x: number, y: number, z: number, w: number, h: number) => [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], [x - w / 2, y - h / 2, z]];
/** the lines of a written page */
const writing = (x: number, y: number, z: number, w: number, h: number, rows: number, seed = 1): Lines => range(rows, (i) => { const k = random(seed * 31 + i)(), v = y + h * (0.38 - (0.76 * i) / Math.max(1, rows - 1)); return [[x - w * 0.38, v, z], [x - w * 0.38 + w * 0.76 * (i === 0 ? 0.55 : 0.72 + k * 0.28), v, z]]; });
const tick = (x: number, y: number, z: number, s: number) => [[x - s, y, z], [x - s * 0.3, y - s * 0.7, z], [x + s, y + s * 0.8, z]];
const cross = (x: number, y: number, z: number, s: number): Lines => [[[x - s, y - s, z], [x + s, y + s, z]], [[x - s, y + s, z], [x + s, y - s, z]]];
/** a line as thick as a rope */
const rope = (share: number, lines: Lines, thick: number, colour = 0, move = 0) => line(share, lines, colour, move, thick);
/** a small person, feet at y */
const person = (share: number, list: [x: number, y: number, z: number, h: number, colour?: number][], move = 0): Part => [share, (r, i) => {
  const [x, y, z, h, c = 0] = list[i % list.length], k = r(), a = r() * TAU;
  if (k < 0.34) { const v = r() * 2 - 1, w = Math.sqrt(1 - v * v) * 0.13 * h; return [x + Math.cos(a) * w, y + (0.86 + v * 0.13) * h, z + Math.sin(a) * w, c, move]; }
  const t = r(), w = (0.2 - 0.1 * (1 - t) ** 2 - (t > 0.85 ? (t - 0.85) * 0.7 : 0)) * h;
  return [x + Math.cos(a) * w, y + t * 0.68 * h, z + Math.sin(a) * w * 0.65, c, move];
}];

// ── the charts ──
const columns = (n: number, rows: { v: number; d: string; tone?: string }[], max: number, min = 0) => {
  const few = rows.length <= 3, step = rows.length === 3 ? 0.64 : few ? 0.78 : 2 / rows.length, w = step * (few ? 0.6 : 0.64), top = few ? 1.35 : 1.6, best = rows.some((q) => q.tone === 'hl'), x = (i: number) => (i - (rows.length - 1) / 2) * step;
  const high = (v: number) => Math.max(0.02, ((v - min) / (max - min)) * top), hue = (q: { tone?: string }) => (q.tone === 'hl' || (q.tone === 'bad' && !best) ? 1 : 0);
  return show(n, [
    boxes(66, rows.map((q, i) => [x(i), -0.85 + high(q.v) / 2, 0, w, high(q.v), few ? 0.42 : 0.3, hue(q)]), 0.45),
    ...rows.map((q, i) => say(few ? 9 : 5, q.d, x(i), -0.85 + high(q.v) + (few ? 0.17 : 0.12), 0, few ? 0.17 : 0.1, hue(q), step * (few ? 0.92 : 0.78))),
    line(8, [rect(0, 0, 0, step * rows.length + 0.1, 0.7).map(([a, b]) => [a, -0.86, b])]),
  ], { pitch: 0.14, yaw: -0.3 });
};
const chart = (n: number, c: Figure): Shape => {
  if (c.kind === 'bars') return columns(n, c.rows, c.max, c.min);
  if (c.kind === 'cols') return columns(n, c.rows, c.max);
  if (c.kind === 'range') {
    const guess = c.at === 0.5, at = -0.95 + c.at * 1.9; // without a source the mark wanders between the two ends
    return show(n, [
      line(20, range(8, (i) => { const a = (i / 8) * TAU; return [[-0.95, Math.cos(a) * 0.05, Math.sin(a) * 0.05], [0.95, Math.cos(a) * 0.05, Math.sin(a) * 0.05]]; }), 0, 0, 0.004),
      line(8, sides.flatMap((s) => [circle(s * 0.95, 0, 0, 0.13), [[s * 0.95, -0.3, 0], [s * 0.95, 0.3, 0]]])),
      ...(guess ? [say(26, '?', 0, 0.42, 0, 0.46, 1, 2, MOVE.sweep), balls(18, [[0, 0, 0, 0.15, 1]], MOVE.sweep)] : [balls(30, [[at, 0, 0, 0.2, 1]]), line(5, [[[at, 0.2, 0], [at, 0.62, 0]]], 1), say(12, c.mid.match(/[\d.,]+/)?.[0] ?? '', at, 0.78, 0, 0.2, 1)]),
      say(13, c.lo, -0.78, -0.5, 0, 0.17, 0, 0.85), say(13, c.hi, 0.7, -0.5, 0, 0.17, 0, 0.85),
    ], { yaw: -0.2, pivot: [0, 0, 0.8] });
  }
  if (c.kind === 'stack') {
    let y = -0.9;
    const s = 1.7 / 100, list = c.parts.map((p, i): Box => { const h = p.v * s; y += h; return [-0.12, y - h / 2, 0, 0.62, h - 0.03, 0.5, [0.35, 0.65, 1][i % 3]]; });
    return show(n, [
      boxes(56, list, 0.45),
      ...c.parts.map((p, i) => say(5, p.d, -0.12, list[i][1], 0.27, 0.13, 0)),
      line(15, c.marks.map((m) => rect(0, 0, 0, 1.5, 0.95).map(([a, b]) => [a, -0.9 + m.v * s, b]))),
      ...c.marks.map((m) => say(6, m.d, 0.98, -0.9 + m.v * s, 0.3, 0.13)),
      line(5, [rect(0, 0, 0, 0.95, 0.8).map(([a, b]) => [a - 0.12, -0.92, b])]),
    ], { pitch: 0.2, yaw: -0.42 });
  }
  if (c.kind === 'stats') {
    const m = c.rows.length, h = m === 2 ? 0.5 : 0.4;
    return show(n, c.rows.map((q, i) => say(q.v.length + 2, q.v, 0, ((m - 1) / 2 - i) * (h + 0.26), 0, h, i === m - 1 ? 1 : 0, 1.95)), { pitch: 0.08, yaw: -0.24 });
  }
  if (c.kind === 'groups') {
    const m = c.groups.length, step = 0.72, x = (i: number) => (i - (m - 1) / 2) * step;
    return show(n, [
      boxes(74, c.groups.flatMap((g, i) => g.items.map((_, k): Box => [x(i), -0.62 + k * 0.42, 0, 0.5, 0.34, 0.5, g.tone ? 1 : 0])), 0.55),
      line(14, [range(m, (i) => [x(i), -0.84, 0.4]), ...range(m, (i) => [[x(i), -0.84, 0.4], [x(i), -0.84, 0.25]])], 1),
      line(8, [rect(0, 0, 0, step * m + 0.1, 0.9).map(([a, b]) => [a, -0.86, b])]),
    ], { pitch: 0.24, yaw: -0.45 });
  }
  if (c.kind === 'waffle') {
    // everyone counts as one square, the same ones stand out as in the chart (CardChart.astro)
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), hit = new Set(range(c.n, (i) => [rnd(), i] as const).sort((a, b) => a[0] - b[0]).slice(0, c.k).map(([, i]) => i));
    const cols = Math.ceil(Math.sqrt(c.n)), rows = Math.ceil(c.n / cols), s = 1.9 / cols, many = c.n > 400;
    const at = (i: number): [number, number, number] => [((i % cols) - (cols - 1) / 2) * s, ((rows - 1) / 2 - Math.floor(i / cols)) * s, hit.has(i) ? 0.08 : 0];
    const out = [...hit];
    if (many) return show(n, [[1, (r, i) => { const k = r() < 0.3 ? out[i % out.length] : i % c.n, [x, y, z] = at(k); return [x + (r() - 0.5) * s * 0.55, y + (r() - 0.5) * s * 0.55, z, hit.has(k) ? 1 : 0]; }]], { pitch: 0.1, yaw: -0.4 });
    return show(n, [boxes(1, range(c.n, (i) => { const [x, y, z] = at(i); return [x, y, z, s * 0.68, s * 0.68, 0.08, hit.has(i) ? 1 : 0]; }), 0.5)], { pitch: 0.1, yaw: -0.4 });
  }
  const up = (v: number) => v * 1.8 - 0.9;
  return show(n, [
    balls(70, c.pts.map(([x, y], i) => [up(x), up(y), (random(i)() - 0.5) * 0.3, 0.032, 1])),
    line(16, [[[-0.95, 0.95, 0], [-0.95, -0.95, 0], [0.95, -0.95, 0]]]),
    line(8, range(16, (i) => [[-0.95 + i * 0.12, up(c.zero), 0], [-0.89 + i * 0.12, up(c.zero), 0]])),
  ], { pitch: 0.08, yaw: -0.28 });
};

// ── the pictures: the question, the problem, how it was built ──
type Picture = (n: number, figures: Figure[]) => Shape;
const pictures: Record<string, [Picture, Picture, Picture]> = {
  'jumo-laser-trimming': [
    // a target, and the shots that drift off it
    (n) => show(n, [
      line(38, [0.95, 0.7, 0.45, 0.2].flatMap((d) => [circle(0, 0, 0, d), circle(0, 0, 0, d - 0.02)])),
      line(8, [[[-1.05, 0, 0], [1.05, 0, 0]], [[0, -1, 0], [0, 1, 0]]]),
      [34, (r) => { const a = r() * TAU, d = Math.pow(r(), 0.9) * 0.24; return [0.2 + Math.cos(a) * d, 0.16 + Math.sin(a) * d, 0.18, 1, MOVE.sweep]; }],
    ], { yaw: -0.45, pivot: [0, 0, 0.32] }),
    // the line after the laser: at every station the sensor ends up further from where it was set
    (n) => {
      const xs = [-0.84, -0.28, 0.28, 0.84], off = [0, 0.12, 0.27, 0.46];
      return show(n, [
        line(30, xs.slice(1).flatMap((x) => [-0.32, 0.32].map((z) => [[x - 0.18, -0.75, z], [x - 0.18, 0.6, z], [x + 0.1, 0.6, z], [x + 0.1, -0.75, z]])).concat(xs.slice(1).flatMap((x) => [-0.18, 0.1].map((d) => [[x + d, 0.6, -0.32], [x + d, 0.6, 0.32]])))),
        line(16, [-0.36, 0.36].map((z) => [[-1.1, -0.75, z], [1.1, -0.75, z]]).concat(range(18, (i) => [[-1.08 + i * 0.127, -0.75, -0.36], [-1.08 + i * 0.127, -0.75, 0.36]]))),
        boxes(28, xs.map((x, i) => [x - 0.04, -0.45 + off[i], 0, 0.26, 0.05, 0.34, 1]), 0.7),
        line(8, range(20, (i) => [[-1.05 + i * 0.107, -0.45, 0], [-1 + i * 0.107, -0.45, 0]]), 0),
        line(9, [[[xs[0], 0.85, 0], [xs[0], -0.42, 0]]], 1, 0, 0.03),
        boxes(9, [[xs[0], 0.8, 0, 0.26, 0.22, 0.26]]),
      ], { pitch: 0.26, yaw: -0.5 });
    },
    // eight files, joined along one thread
    (n) => {
      const at = (i: number) => [-0.7 + i * 0.2, 0, 0.3 - i * 0.086], tall = (i: number) => 0.8 - i * 0.055; // each one holds fewer rows
      return show(n, [
        line(50, range(8, (i) => { const [x, y, z] = at(i), h = tall(i); return [[x, y - h, z - 0.36], [x, y + h, z - 0.36], [x, y + h, z + 0.36], [x, y - h, z + 0.36], [x, y - h, z - 0.36]]; }), 0, 0, 0.014),
        line(12, range(8, (i) => i).flatMap((i) => { const [x, y, z] = at(i); return range(3, (k) => [[x, y + tall(i) - 0.14 - k * 0.11, z - 0.26], [x, y + tall(i) - 0.14 - k * 0.11, z + 0.26]]); })),
        rope(22, [[[-0.98, 0, 0.42], ...range(8, at), [0.98, 0, -0.42]]], 0.045, 1),
        balls(16, range(8, (i) => { const [x, y, z] = at(i); return [x, y, z, 0.06, 1]; })),
      ], { pitch: 0.16, yaw: -0.62 });
    },
  ],
  'windmill-pitch-prediction': [
    // an eye with a rotor for an iris
    (n) => {
      const lid = (s: number, h: number) => trace((t) => { const x = t * 2 - 1; return [x * 1.05, s * h * Math.pow(1 - x * x, 0.8), 0]; }, 40);
      return show(n, [
        line(34, [lid(1, 0.6), lid(1, 0.63), lid(-1, 0.55), lid(-1, 0.58)]),
        line(8, range(9, (i) => { const x = -0.8 + i * 0.2, h = 0.6 * Math.pow(1 - (x / 1.05) ** 2, 0.8); return [[x, h + 0.05, 0], [x * 1.12, h + 0.2, 0]]; })),
        line(20, [circle(0, 0, 0.05, 0.52), circle(0, 0, 0.05, 0.5)]),
        balls(5, [[0, 0, 0.08, 0.07, 1]]),
        [33, (r, i) => { const a = (i % 3) * (TAU / 3) + Math.PI / 2, l = r(), u = (r() - 0.35) * 0.13 * (1 - l * 0.75); return [Math.cos(a) * l * 0.47 - Math.sin(a) * u, Math.sin(a) * l * 0.47 + Math.cos(a) * u, 0.08, 1, MOVE.spin]; }],
      ], { yaw: -0.3, pitch: 0.08 });
    },
    // the profile of a blade, and the few degrees it is out
    (n) => {
      const wing = (s: number) => trace((t) => { const x = t * t; return [x * 1.8 - 0.75, s * 1.55 * (0.2969 * t - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4) * 1.15 + 0.06 * Math.sin(Math.PI * x), 0]; }, 40);
      const solidWing = (colour: number): Part[] => [line(22, [-0.3, 0.3].flatMap((z) => [wing(1), wing(-1)].map((l) => l.map(([x, y]) => [x, y, z]))), colour), line(9, range(13, (i) => { const [x, y] = wing(i % 2 ? 1 : -1)[i * 3 + 2]; return [[x, y, -0.3], [x, y, 0.3]]; }), colour)];
      return show(n, [
        ...put(solidWing(0), 0, 0, 0, -0.08), ...put(solidWing(1), 0, 0, 0, -0.42),
        line(6, [trace((t) => { const a = -0.08 - t * 0.34; return [Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0.3]; })], 1, 0, 0.02),
        [24, (r, i) => { const g = i % 20, k = random(g + 3), y = 0.75 - (g / 19) * 1.5; return [((g * 0.37) % 2.8) - 1.4 + r() * 0.5, y, (k() - 0.5) * 0.9, 0.3, MOVE.wind]; }],
      ], { pitch: 0.18, yaw: -0.34 });
    },
    // 26 features feed one tree; a second, smaller one learns what the first got wrong
    (n) => {
      const tree = (x: number, y: number, w: number, h: number, deep: number): [Lines, Ball[]] => {
        const lines: Lines = [], nodes: Ball[] = [];
        const grow = (a: number, b: number, s: number, d: number) => { nodes.push([a, b, 0, 0.035 + d * 0.006]); if (d) for (const k of sides) { lines.push([[a, b, 0], [a + k * s, b - h, 0]]); grow(a + k * s, b - h, s / 2, d - 1); } };
        grow(x, y, w, deep);
        return [lines, nodes];
      };
      const [a, an] = tree(-0.32, 0.45, 0.36, 0.36, 3), [b, bn] = tree(0.68, -0.02, 0.18, 0.3, 2), dye = (l: Ball[]) => l.map(([x, y, z, q]): Ball => [x, y, z, q, 1]);
      return show(n, [
        balls(16, range(26, (i) => [-0.98 + i * 0.078, 0.92, 0, 0.028])),
        line(12, range(26, (i) => [[-0.98 + i * 0.078, 0.89, 0], [-0.32, 0.45, 0]]), 0, 0, 0.004),
        line(22, a), balls(20, an), line(14, b, 1), balls(14, dye(bn)),
        rope(6, [trace((t) => [-0.32 + t * 1.0, 0.45 - t * 0.47 + Math.sin(t * Math.PI) * 0.22, 0])], 0.03, 1),
      ], { yaw: -0.3, pitch: 0.1 });
    },
  ],
  'supply-chain-intelligence': [
    // the scales: one plain block outweighs a thicket
    (n) => {
      const L = [-0.75, 0.22], Q = [0.75, 0.62], pan = (x: number, y: number): Lines => [circle(x, y - 0.7, 0, 0.34, true), circle(x, y - 0.73, 0, 0.28, true), ...range(3, (i) => { const a = (i / 3) * TAU; return [[x, y, 0], [x + Math.cos(a) * 0.34, y - 0.7, Math.sin(a) * 0.34]]; })];
      const twigs: Lines = range(34, (i) => { const k = random(i + 5), a = k() * TAU, d = k() * 0.1; return [[Q[0] + Math.cos(a) * d, Q[1] - 0.68, Math.sin(a) * d], [Q[0] + (k() - 0.5) * 0.5, Q[1] - 0.5 + k() * 0.3, (k() - 0.5) * 0.5], [Q[0] + (k() - 0.5) * 0.55, Q[1] - 0.4 + k() * 0.35, (k() - 0.5) * 0.5]]; });
      return show(n, [
        rope(12, [[[L[0], L[1], 0], [0, 0.42, 0], [Q[0], Q[1], 0]]], 0.045), rope(10, [[[0, 0.62, 0], [0, -0.92, 0]]], 0.05), balls(4, [[0, 0.44, 0, 0.07]]),
        line(18, [pan(L[0], L[1]), pan(Q[0], Q[1])].flat()), line(8, [circle(0, -0.93, 0, 0.36, true), circle(0, -0.9, 0, 0.32, true)]),
        boxes(26, [[L[0], L[1] - 0.54, 0, 0.32, 0.32, 0.32, 1]], 0.55), line(22, twigs),
      ], { pitch: 0.2, yaw: -0.3 });
    },
    // tables that do not know about each other
    (n) => {
      const parts = range(7, (i) => { const k = random(i * 7 + 2), a = (i / 7) * TAU, w = 0.52 + k() * 0.2, h = 0.4 + k() * 0.16, d = i ? 0.68 : 0; return put([line(10, [...range(5, (j) => [[-w / 2, h / 2 - (j * h) / 4, 0], [w / 2, h / 2 - (j * h) / 4, 0]]), ...range(4, (j) => [[-w / 2 + (j * w) / 3, h / 2, 0], [-w / 2 + (j * w) / 3, -h / 2, 0]])], 0, 0, 0.008), rope(3, [[[-w / 2, h / 2, 0], [w / 2, h / 2, 0]]], 0.04, 1)], Math.cos(a) * d, Math.sin(a) * d * 0.95, (k() - 0.5) * 0.7, (k() - 0.5) * 0.9, (k() - 0.5) * 1.3); });
      return show(n, parts.flat(), { yaw: -0.2 });
    },
    // stock runs down and is filled up again; the marks are the moments to order
    (n) => {
      const saw = range(4, (i) => i).flatMap((i) => [[-1 + i * 0.5, 0.62], [-0.5 + i * 0.5 - 0.001, -0.62]]), ribbon = (z: number) => saw.map(([x, y]) => [x, y, z]);
      return show(n, [
        line(28, [ribbon(0.22), ribbon(-0.22)]),
        [30, (r) => { const i = Math.floor(r() * 4), t = r(), h = r(); return [-1 + i * 0.5 + t * 0.5, -0.85 + h * (1.47 - 1.24 * t), 0.22, 0]; }],
        line(10, range(16, (i) => [[-1.02 + i * 0.128, -0.31, 0.22], [-0.96 + i * 0.128, -0.31, 0.22]]), 1, 0, 0.02),
        balls(16, range(4, (i) => [-1 + i * 0.5 + 0.375, -0.31, 0.22, 0.07, 1])),
        line(8, [rect(0, 0, 0, 2.1, 0.6).map(([a, b]) => [a, -0.86, b])]),
      ], { yaw: -0.4, pitch: 0.2 });
    },
  ],
  'luxury-concierge': [
    // a price tag without a price
    (n) => show(n, put([
      line(34, [-0.05, 0.05].map((z) => [[-0.9, 0, z], [-0.55, 0.5, z], [0.9, 0.5, z], [0.9, -0.5, z], [-0.55, -0.5, z], [-0.9, 0, z]]), 0, 0, 0.02),
      line(6, [-0.05, 0.05].map((z) => circle(-0.56, 0, z, 0.09)), 0, 0, 0.014),
      [14, (r) => { const x = -0.55 + r() * 1.45; return [x, r() - 0.5, r() < 0.5 ? 0.05 : -0.05]; }],
      say(38, '?', 0.22, 0, 0.09, 0.66, 1),
      rope(8, [trace((t) => [-0.56 - 0.5 * t, 0.34 * Math.sin(t * Math.PI) + t * 0.3, 0.05])], 0.02),
    ], 0, 0, 0, -0.16), { yaw: -0.42 }),
    // a confident figure, said out of nowhere
    (n, f) => {
      const say1 = f[0].kind === 'range' ? f[0].lo : '?', w = 0.98, h = 0.52, rr = 0.2;
      const bubble = (z: number) => [...trace((t) => { const a = Math.PI + (t * Math.PI) / 2; return [-w + rr + Math.cos(a) * rr, 0.2 - h + rr + Math.sin(a) * rr, z]; }, 8), [-0.5, 0.2 - h, z], [-0.62, -0.82, z], [-0.14, 0.2 - h, z], ...trace((t) => { const a = -Math.PI / 2 + (t * Math.PI) / 2; return [w - rr + Math.cos(a) * rr, 0.2 - h + rr + Math.sin(a) * rr, z]; }, 8), ...trace((t) => { const a = (t * Math.PI) / 2; return [w - rr + Math.cos(a) * rr, 0.2 + h - rr + Math.sin(a) * rr, z]; }, 8), ...trace((t) => { const a = Math.PI / 2 + (t * Math.PI) / 2; return [-w + rr + Math.cos(a) * rr, 0.2 + h - rr + Math.sin(a) * rr, z]; }, 8), [-w, 0.2 - h + rr, z]];
      return show(n, [line(44, [bubble(0.08), bubble(-0.08)], 0, 0, 0.018), say(46, say1, 0, 0.2, 0.08, 0.34, 1, 1.65, MOVE.wave), balls(9, [[-0.78, -0.95, 0, 0.07], [-0.92, -1.08, 0, 0.04]])], { yaw: -0.3 });
    },
    // the page a price comes from: the line is found, and checked
    (n) => show(n, [
      line(24, [rect(-0.15, 0, 0, 1.25, 1.8), rect(-0.15, 0, -0.04, 1.25, 1.8)], 0, 0, 0.016), line(22, writing(-0.15, 0, 0, 1.25, 1.8, 11, 3)),
      [10, (r) => [-0.62 + r() * 0.86, 0.14 + (r() - 0.5) * 0.14, 0.01, 1]],
      line(20, [0.36, 0.385, 0.41].map((d) => circle(0.12, 0.14, 0.3, d)), 1), rope(9, [[[0.4, -0.14, 0.3], [0.86, -0.62, 0.34]]], 0.075, 1),
      rope(13, [tick(0.62, 0.68, 0.3, 0.22)], 0.07, 1),
    ], { yaw: -0.4 }),
  ],
  'airline-analytics': [
    // a bell: whom to remind?
    (n) => show(n, [
      lathe(66, [[0.7, 0.05], [0.66, 0.16], [0.5, 0.3], [0.1, 0.38], [-0.3, 0.48], [-0.55, 0.72], [-0.6, 0.74], [-0.64, 0.7]]),
      line(8, [circle(0, 0.81, 0, 0.1), circle(0, 0.81, 0, 0.12)]), balls(12, [[0, -0.74, 0, 0.14, 1]]),
      line(16, sides.flatMap((s) => [0.85, 1.02].map((d) => circle(0, 0, 0, d, false, s > 0 ? -0.42 : Math.PI - 0.42, s > 0 ? 0.42 : Math.PI + 0.42))), 1, 0, 0.022),
    ], { pitch: 0.16, yaw: -0.2 }),
    // many go in, 15 in 100 come out
    (n) => show(n, [
      lathe(30, [[0.35, 0.95], [-0.25, 0.2], [-0.62, 0.16]]), line(14, [circle(0, 0.35, 0, 0.95, true), circle(0, 0.33, 0, 0.93, true), circle(0, -0.62, 0, 0.16, true)]),
      balls(46, range(100, (i) => { const k = random(i + 9), a = k() * TAU, d = Math.sqrt(k()) * 0.82; return [Math.cos(a) * d, 0.42 + k() * 0.5, Math.sin(a) * d * 0.9, 0.034, i < 15 ? 1 : 0]; }), MOVE.wave),
      balls(12, range(15, (i) => { const k = random(i + 40), a = k() * TAU, d = Math.sqrt(k()) * 0.3; return [Math.cos(a) * d, -0.72 - k() * 0.24, Math.sin(a) * d, 0.036, 1]; })),
    ], { pitch: 0.26 }),
    // the part being scored is always kept away from the model
    (n) => {
      const cell = (x: number, y: number, z: number, c: number): Box => [x, y, z, 0.2, 0.2, 0.2, c], grid = range(25, (i) => [(i % 5) * 0.25 - 0.5, 0.5 - Math.floor(i / 5) * 0.25]);
      return show(n, [boxes(62, [0, 1, 2].flatMap((k) => grid.map(([z, y]) => cell(-0.72 + k * 0.25, y, z, 0))), 0.75), boxes(30, grid.map(([z, y]) => cell(0.62, y, z, 1)), 0.7), line(7, [-0.55, 0, 0.55].map((z) => [[-0.02, 0, z], [0.44, 0, z]]).concat([[[0.34, 0.08, 0], [0.44, 0, 0], [0.34, -0.08, 0]]]), 1, 0, 0.02)], { pitch: 0.24, yaw: -0.52 });
    },
  ],
  'powerco-churn': [
    // the telephone
    (n) => {
      const cup: Part = lathe(17, [[0.2, 0.1], [0.14, 0.24], [-0.1, 0.3], [-0.16, 0.27], [-0.17, 0.04]]);
      return show(n, put([
        [40, (r) => { const t = r() * 2 - 1, a = r() * TAU, w = 0.12 + 0.05 * Math.abs(t) ** 3; return [t * 0.72, 0.4 - 0.2 * t * t + Math.cos(a) * w, Math.sin(a) * w * 1.15]; }],
        ...sides.flatMap((s) => put([cup], s * 0.68, 0.02, 0, s * 0.12)),
        line(20, [0.4, 0.56, 0.72].map((d) => circle(0.62, 0.02, 0, d, false, -2.0, -1.1)), 1, 0, 0.028),
      ], -0.04, 0.06, 0, 0.55, 0, 0.92), { yaw: -0.35, pitch: 0.1 });
    },
    // 144 customers, and the 10 who slip away unseen: 6.9 in 100, as in the data
    (n) => {
      const gone = new Set([7, 22, 41, 53, 68, 75, 94, 109, 120, 138]), at = range(144, (i): [number, number, number, number, number] => [((i % 12) - 5.5) * 0.145, gone.has(i) ? -0.66 : 0.12, (Math.floor(i / 12) - 5.5) * 0.12, 0.2, gone.has(i) ? 1 : 0]);
      return show(n, [person(72, at.filter((p) => !p[4])), person(16, at.filter((p) => p[4])), line(8, [rect(0, 0, 0, 1.8, 1.5).map(([a, b]) => [a, 0.1, b])]), line(6, at.filter((p) => p[4]).map(([x, , z]) => [[x, 0.1, z], [x, -0.46, z]]), 1, 0, 0.004)], { pitch: 0.46, yaw: -0.45 });
    },
    // the forest: 200 trees
    (n) => {
      const list = range(200, (i) => { const k = random(i + 77), a = i * 2.39996, d = Math.sqrt((i + 0.5) / 200); return { x: Math.cos(a) * d * 1.05, z: Math.sin(a) * d * 0.85, h: 0.2 + k() * 0.08, c: k() < 0.2 ? 1 : 0 }; });
      return show(n, [[92, (r, i) => { const { x, z, h, c } = list[i % 200]; if (r() < 0.1) return [x, -0.4 + r() * h * 0.3, z, 0]; const t = r() < 0.3 ? 0 : r(), a = r() * TAU, w = 0.052 * (1 - t); return [x + Math.cos(a) * w, -0.4 + h * (0.28 + t * 0.9), z + Math.sin(a) * w, c]; }], ground(8, -0.41, 1.15, 0.95)], { pitch: 0.72, yaw: -0.3 });
    },
  ],
  'financial-chatbot': [
    // profit goes up, cash goes down
    (n) => {
      const arrow = (s: number, c: number): Part[] => { const shape = [[-0.14, -0.7], [0.14, -0.7], [0.14, 0.12], [0.36, 0.12], [0, 0.72], [-0.36, 0.12], [-0.14, 0.12], [-0.14, -0.7]]; return [line(30, [0.1, -0.1].map((z) => shape.map(([x, y]) => [x, y * s, z])).concat(shape.map(([x, y]) => [[x, y * s, 0.1], [x, y * s, -0.1]])), c, 0, 0.018), [12, (r) => { const up = r() < 0.6, y = up ? -0.7 + r() * 0.82 : 0.12 + (1 - Math.sqrt(r())) * 0.6, w = up ? 0.14 : 0.36 * (1 - (y - 0.12) / 0.6); return [(r() * 2 - 1) * w, y * s, 0.1, c]; }]]; };
      return show(n, [...put(arrow(1, 0), -0.48, 0.12), ...put(arrow(-1, 1), 0.48, -0.12)], { yaw: -0.4 });
    },
    // a pile of paper, and the one line the answer is in
    (n) => show(n, [
      line(62, range(17, (i) => { const k = random(i + 3), a = (k() - 0.5) * 0.24, x = (k() - 0.5) * 0.08, y = -0.8 + i * 0.09, c = Math.cos(a), s = Math.sin(a), out = i === 10 ? 0.3 : 0; return [[-0.8, -0.5], [0.8, -0.5], [0.8, 0.5], [-0.8, 0.5], [-0.8, -0.5]].map(([u, v]) => [x + out + u * c - v * s, y, out + u * s + v * c]); }).filter((_, i) => i !== 10), 0, 0, 0.014),
      line(24, [[[-0.5, 0.1, -0.2], [1.1, 0.1, -0.2], [1.1, 0.1, 0.8], [-0.5, 0.1, 0.8], [-0.5, 0.1, -0.2]]], 1, 0, 0.026),
      line(14, range(7, (i) => [[-0.55, 0.65, -0.36 + i * 0.12], [0.2 + random(i)() * 0.4, 0.65, -0.36 + i * 0.12]])),
    ], { pitch: 0.36, yaw: -0.5 }),
    // five measures, three companies, three years: 45 answers
    (n) => show(n, [boxes(100, range(45, (i) => { const x = i % 5, y = Math.floor(i / 5) % 3, z = Math.floor(i / 15); return [(x - 2) * 0.4, (y - 1) * 0.42, (z - 1) * 0.42, 0.26, 0.26, 0.26, x === 1 && y === 2 && z === 2 ? 1 : y === 2 ? 0.45 : 0]; }), 0.72)], { pitch: 0.3, yaw: -0.5 }),
  ],
  'mcp-document-chat': [
    // a folder with a lock on it
    (n) => show(n, [
      line(34, [0.1, -0.1].map((z) => [[-0.9, -0.62, z], [0.9, -0.62, z], [0.9, 0.42, z], [-0.05, 0.42, z], [-0.2, 0.62, z], [-0.9, 0.62, z], [-0.9, -0.62, z]]), 0, 0, 0.02),
      [18, (r) => [-0.9 + r() * 1.8, -0.62 + r() * 1.04, 0.1]],
      line(12, [rect(0.25, 0.36, -0.02, 1.0, 1.0), ...writing(0.25, 0.5, -0.02, 1.0, 0.6, 5, 4)]),
      [16, (r) => { const a = r() * TAU, d = Math.sqrt(r()) * 0.17; return [Math.cos(a) * d, 0.04 + Math.sin(a) * d, 0.13, 1]; }], [12, (r) => { const t = r(); return [(r() * 2 - 1) * (0.05 + t * 0.09), -0.02 - t * 0.36, 0.13, 1]; }],
    ], { yaw: -0.42 }),
    // three apps, three tools, nine separate cables
    (n) => {
      const y = [0.68, 0, -0.68], cables = y.flatMap((a) => y.map((b) => trace((t) => { const e = t * t * (3 - 2 * t); return [-0.7 + t * 1.4, a + (b - a) * e, Math.sin(t * Math.PI) * (a - b) * 0.25]; })));
      return show(n, [boxes(28, y.map((v) => [-0.88, v, 0, 0.34, 0.34, 0.34]), 0.6), balls(26, y.map((v) => [0.88, v, 0, 0.2])), rope(46, cables, 0.022, 1)], { yaw: -0.3 });
    },
    // one plug with three pins: tools, documents, commands
    (n) => {
      const pins = [[0, 0.17], [-0.16, -0.12], [0.16, -0.12]], ring = (x: number, d: number) => circle(0, 0, 0, d).map(([a, b]) => [x, a, b]);
      const tube = (x0: number, x1: number, d: number, c: number, share: number): Part => [share, (r) => { const a = r() * TAU, x = r() < 0.4 ? (r() < 0.5 ? x0 : x1) : x0 + r() * (x1 - x0); return [x, Math.cos(a) * d, Math.sin(a) * d, c]; }];
      return show(n, [
        tube(-0.72, -0.24, 0.36, 0, 24), line(5, [ring(-0.24, 0.33), ring(-0.72, 0.2)]), rope(9, [trace((t) => [-0.72 - t * 0.5, -0.24 * t * t, 0])], 0.09),
        [16, (r, i) => { const [z, y] = pins[i % 3], a = r() * TAU; return [-0.24 + r() * 0.36, y + Math.cos(a) * 0.045, z + Math.sin(a) * 0.045, 1]; }],
        tube(0.34, 0.84, 0.42, 0, 26), line(16, pins.flatMap(([z, y]) => [0.06, 0.075].map((d) => circle(0, 0, 0, d).map(([a, b]) => [0.34, y + a, z + b]))), 1), rope(9, [trace((t) => [0.84 + t * 0.4, 0.2 * t * t, 0])], 0.09),
      ], { pitch: 0.2, yaw: -0.55 });
    },
  ],
  fleetproof: [
    // three jobs in line, and nobody at the gate
    (n) => show(n, [
      boxes(42, range(3, (i) => [-0.98 + i * 0.5, -0.36, 0, 0.36, 0.36, 0.36, 1]), 0.62), line(12, [[[-1.25, -0.56, 0.26], [1.2, -0.56, 0.26]], [[-1.25, -0.56, -0.26], [1.2, -0.56, -0.26]], ...range(9, (i) => [[-1.2 + i * 0.3, -0.56, -0.26], [-1.2 + i * 0.3, -0.56, 0.26]])]),
      rope(18, [[[0.62, -0.56, -0.3], [0.62, 0.3, -0.3]], [[0.62, -0.12, -0.34], [0.62, -0.12, 0.4]]], 0.05), say(22, '?', 0.72, 0.5, 0, 0.5, 1),
    ], { yaw: -0.5, pitch: 0.2 }),
    // a server that waits all day, and what that costs
    (n) => show(n, [
      boxes(46, [[-0.42, -0.1, 0, 0.8, 1.5, 0.7]], 0.4), line(14, range(6, (i) => [[-0.74, 0.5 - i * 0.24, 0.36], [-0.2, 0.5 - i * 0.24, 0.36]])),
      ...range(4, (i): Part => [7, (r) => { const a = r() * TAU, edge = r() < 0.6, d = edge ? 0.27 : Math.sqrt(r()) * 0.27; return [0.62 + (i % 2) * 0.05 + Math.cos(a) * d, -0.78 + i * 0.13 + r() * 0.07, Math.sin(a) * d, 1]; }]),
      say(18, '€', 0.64, 0.22, 0, 0.5, 1),
    ], { yaw: -0.4 }),
    // the controller in the middle: a runner for each job, and room for more
    (n) => {
      const spots = range(8, (i) => { const a = (i / 8) * TAU + 0.2; return [Math.cos(a) * 0.98, Math.sin(a) * 0.72]; }), on = [0, 3, 5];
      return show(n, [
        balls(22, [[0, 0, 0, 0.27, 0]]), line(6, [circle(0, 0, 0, 0.36)]),
        boxes(40, on.map((i): Box => [spots[i][0], spots[i][1], 0, 0.3, 0.3, 0.3, 1]), 0.6), rope(14, on.map((i) => [[spots[i][0] * 0.38, spots[i][1] * 0.45, 0], [spots[i][0] * 0.78, spots[i][1] * 0.72, 0]]), 0.025, 1),
        line(18, spots.filter((_, i) => !on.includes(i)).map(([x, y]) => rect(x, y, 0, 0.28, 0.28))),
      ], { yaw: -0.3 });
    },
  ],
  'finguard-payops': [
    // money behind bars
    (n) => show(n, [
      line(18, [0.07, -0.07].flatMap((z) => [0.72, 0.62].map((d) => circle(0, 0, z, d))), 0, 0, 0.016), say(30, '€', 0, 0, 0.05, 0.72, 0),
      [8, (r) => { const a = r() * TAU; return [Math.cos(a) * 0.72, Math.sin(a) * 0.72, (r() - 0.5) * 0.14]; }],
      rope(34, range(5, (i) => [[-0.84 + i * 0.42, -0.95, 0.42], [-0.84 + i * 0.42, 0.95, 0.42]]), 0.06, 1), rope(12, [-0.82, 0.82].map((y) => [[-0.98, y, 0.42], [0.98, y, 0.42]]), 0.06, 1),
    ], { yaw: -0.4 }),
    // a black box: payments go in and come out, and nobody sees why
    (n) => show(n, [
      boxes(56, [[0, 0, 0, 0.95, 0.95, 0.95]], 0.4), say(14, '?', 0, 0, 0.5, 0.46, 1),
      [30, (r, i) => { const g = i % 18, k = random(g + 21), y = (k() - 0.5) * 0.56, z = (k() - 0.5) * 0.56; return [((g * 0.37) % 2.8) - 1.4 + r() * 0.13, y + (r() - 0.5) * 0.05, z, g % 3 ? 0.4 : 1, MOVE.wind]; }],
    ], { pitch: 0.24, yaw: -0.55 }),
    // seven rules, then a person decides, and every step is written down
    (n) => show(n, [
      boxes(30, range(7, (i) => [-0.92 + i * 0.13, 0.42, 0, 0.05, 0.62, 0.5, i % 3 === 2 ? 1 : 0]), 0.55), rope(9, [[[-1.15, 0.42, 0], [0.12, 0.42, 0]]], 0.03, 1),
      person(16, [[0.32, 0.1, 0, 0.62]]), rope(8, [[[0.48, 0.45, 0], [0.72, 0.78, 0]], [[0.48, 0.4, 0], [0.72, 0.08, 0]]], 0.025),
      rope(10, [tick(0.9, 0.82, 0, 0.14)], 0.05, 1), rope(9, cross(0.9, 0.04, 0, 0.11), 0.05),
      line(18, [rect(0, -0.58, 0, 1.95, 0.62), ...range(4, (i) => [[-0.86, -0.4 - i * 0.13, 0], [0.86 - random(i + 2)() * 0.5, -0.4 - i * 0.13, 0]])]),
    ], { yaw: -0.3 }),
  ],
  'defi-farmer-platform': [
    // a contract with a seal, and what it is about
    (n) => show(n, [
      line(26, [rect(-0.12, 0, 0, 1.3, 1.85), rect(-0.12, 0, -0.04, 1.3, 1.85)], 0, 0, 0.016), line(16, writing(-0.12, 0.28, 0, 1.3, 1.1, 7, 6)),
      rope(6, [trace((t) => [-0.6 + t * 0.55, -0.62 + Math.sin(t * 19) * 0.07 * (1 - t * 0.5), 0.02], 40)], 0.012, 1),
      [24, (r) => { const a = r() * TAU, d = Math.sqrt(r()) * (0.24 + 0.025 * Math.cos(a * 14)); return [0.42 + Math.cos(a) * d, -0.55 + Math.sin(a) * d, 0.08, 1]; }],
      line(8, [circle(0.42, -0.55, 0.1, 0.17), [[0.42, -0.66, 0.12], [0.42, -0.44, 0.12]], trace((t) => [0.42 + t * 0.11, -0.56 + Math.sin(t * 2.4) * 0.09, 0.12]), trace((t) => [0.42 - t * 0.11, -0.52 + Math.sin(t * 2.4) * 0.09, 0.12])]),
    ], { yaw: -0.4 }),
    // a chain with a link missing
    (n) => {
      const link = (x: number, y: number, flat: boolean, turn = 0, open = 0): Part[] => put([[10, (r) => {
        // once around a link: two straight sides and two half circles, or not quite around when it is broken
        const q = open + r() * (1 - 2 * open), side = 0.2, bend = Math.PI * 0.14, all = 2 * side + 2 * bend, b = r() * TAU, e = 0.14 + Math.cos(b) * 0.05, z = Math.sin(b) * 0.05;
        let k = (q * all + bend / 2) % all, u = 0, v = 0;
        if (k < bend) { const a = -Math.PI / 2 + (k / bend) * Math.PI; u = 0.1 + Math.cos(a) * e; v = Math.sin(a) * e; }
        else if ((k -= bend) < side) { u = 0.1 - k; v = e; }
        else if ((k -= side) < bend) { const a = Math.PI / 2 + (k / bend) * Math.PI; u = -0.1 + Math.cos(a) * e; v = Math.sin(a) * e; }
        else { u = -0.1 + (k - bend); v = -e; }
        return flat ? [u, z, v] : [u, v, z];
      }]], x, y, 0, turn);
      const dye = (p: Part[]): Part[] => p.map(([s, at]) => [s, (r, i) => { const d = at(r, i); return [d[0], d[1], d[2], 1] as Dot; }]);
      return show(n, [...link(-0.92, 0.2, false, -0.15), ...link(-0.6, 0.15, true, -0.15), ...dye(link(-0.27, 0.06, false, -0.5, 0.13)), ...dye(link(0.3, -0.12, false, Math.PI + 0.35, 0.13)), ...link(0.62, 0.02, true, 0.2), ...link(0.94, 0.08, false, 0.15)], { pitch: 0.24, yaw: -0.2 });
    },
    // the contracts live on Ethereum
    (n) => {
      const P = (y: number, i: number, d: number) => { const a = (i / 4) * TAU; return [Math.cos(a) * d, y, Math.sin(a) * d]; }, cone = (tip: number, y: number, d: number): Lines => range(4, (i) => i).flatMap((i) => [[P(y, i, d), P(y, i + 1, d)], [P(y, i, d), [0, tip, 0]]]);
      const face = (tip: number, y: number, d: number, c: number, share: number): Part => [share, (r) => { const i = Math.floor(r() * 4), a = P(y, i, d), b = P(y, i + 1, d); let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } return [a[0] + (b[0] - a[0]) * u - a[0] * v, y + (tip - y) * v, a[2] + (b[2] - a[2]) * u - a[2] * v, c, MOVE.turn]; }];
      return show(n, [line(28, [...cone(0.98, 0.08, 0.6), ...cone(-0.24, 0.08, 0.6)], 1, MOVE.turn, 0.018), face(0.98, 0.08, 0.6, 1, 22), line(20, cone(-0.98, -0.2, 0.58), 0, MOVE.turn, 0.018), face(-0.98, -0.2, 0.58, 0, 18)], { pitch: 0.12, pivot: [0, 0, 0.5] });
    },
  ],
  'aviation-delay-ontology': [
    // two clocks: 13.6 minutes late in Atlanta, 21.1 in Chicago
    (n) => {
      const clock = (late: number, c: number): Part[] => { const a = Math.PI / 2 - (late / 60) * TAU; return [line(22, [0.05, -0.05].flatMap((z) => [0.44, 0.47].map((d) => circle(0, 0, z, d)))), line(5, range(12, (i) => { const b = (i / 12) * TAU; return [[Math.cos(b) * 0.35, Math.sin(b) * 0.35, 0.05], [Math.cos(b) * 0.41, Math.sin(b) * 0.41, 0.05]]; })), rope(7, [[[0, 0, 0.06], [Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.06]]], 0.03, c), [14, (r) => { const b = Math.PI / 2 - r() * (late / 60) * TAU, d = Math.sqrt(r()) * 0.33; return [Math.cos(b) * d, Math.sin(b) * d, 0.04, c]; }]]; };
      return show(n, [...put(clock(13.6, 0), -0.52, 0.32), ...put(clock(21.1, 1), 0.52, -0.32, 0, 0, 0, 1.12)], { yaw: -0.34 });
    },
    // raw records on the left, in order on the right
    (n) => {
      const list = range(120, (i): Box => { const k = random(i + 31), x = (i % 12) / 11, y = Math.floor(i / 12), mess = Math.max(0, 1 - x * 1.7) ** 1.2; return [x * 1.9 - 0.95 + (k() - 0.5) * mess * 0.35, 0.72 - y * 0.16 + (k() - 0.5) * mess * 0.75, (k() - 0.5) * mess * 1.5, 0.12, 0.07, 0.07, mess < 0.02 ? 1 : 0]; });
      return show(n, [boxes(100, list, 0.6)], { yaw: -0.36 });
    },
    // every flight is linked to its airport
    (n) => {
      const hubs = [[-0.42, -0.28, 0.1], [0.48, -0.28, -0.1]], ends = range(34, (i) => { const k = random(i + 12), a = i * 2.39996, d = 0.55 + k() * 0.5; return { h: i % 2, p: [Math.cos(a) * d * 1.05, -0.28, Math.sin(a) * d * 0.95] }; });
      return show(n, [
        line(42, ends.map(({ h, p }) => { const q = hubs[h]; return trace((t) => [q[0] + (p[0] - q[0]) * t, -0.28 + Math.sin(t * Math.PI) * (0.06 + Math.hypot(p[0] - q[0], p[2] - q[2]) * 0.3), q[2] + (p[2] - q[2]) * t]); }), 0.4, 0, 0.008),
        balls(16, ends.map(({ p }) => [p[0], p[1], p[2], 0.03])), balls(24, hubs.map((q, i) => [q[0], q[1], q[2], 0.13, i])), line(10, hubs.flatMap((q) => [0.2, 0.26].map((d) => circle(q[0], q[1], q[2], d, true))), 1), ground(8, -0.29, 1.15, 1.05),
      ], { pitch: 0.7, yaw: -0.35 });
    },
  ],
  'silverstone-telemetry': [
    // a tyre with the battery's flash in it
    (n) => {
      const bolt = [[0.1, 0.36], [-0.2, -0.05], [-0.02, -0.05], [-0.1, -0.38], [0.2, 0.06], [0.03, 0.06], [0.1, 0.36]], half = 0.26;
      const inside = (x: number, y: number) => { let on = false; for (let i = 1; i < bolt.length; i++) { const [a, b] = bolt[i - 1], [c, d] = bolt[i]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; };
      return show(n, [
        line(34, [half, -half].flatMap((z) => [0.92, 0.9, 0.56, 0.54].map((d) => circle(0, 0, z, d)))),
        [22, (r) => { const a = (Math.floor(r() * 40) / 40) * TAU + r() * 0.07; return [Math.cos(a) * 0.95, Math.sin(a) * 0.95, (r() * 2 - 1) * half, 0, MOVE.spin]; }],
        [16, (r) => { const a = r() * TAU, d = 0.56 + r() * 0.34; return [Math.cos(a) * d, Math.sin(a) * d, half]; }],
        [22, (r) => { for (;;) { const x = r() * 0.4 - 0.2, y = r() * 0.74 - 0.38; if (inside(x, y)) return [x, y, half, 1]; } }], line(6, [bolt.map(([x, y]) => [x, y, half])], 1),
      ], { yaw: -0.6, pitch: 0.12 });
    },
    // the charge nobody publishes
    (n) => show(n, [
      line(40, [0.24, -0.24].map((z) => rect(-0.06, 0, z, 1.75, 0.95)).concat(sides.flatMap((s) => sides.map((k) => [[-0.06 + s * 0.875, k * 0.475, -0.24], [-0.06 + s * 0.875, k * 0.475, 0.24]]))), 0, 0, 0.026),
      boxes(12, [[0.9, 0, 0, 0.14, 0.38, 0.26]]), say(38, '?', -0.06, 0, 0.1, 0.58, 1), [10, (r) => [-0.93 + r() * 1.75, r() * 0.95 - 0.475, 0.24]],
    ], { yaw: -0.4, pitch: 0.18 }),
    // one lap as a ring of 5,891 m; the four straights stand where the project's config has them
    (n) => {
      const straights = [[0, 680], [760, 1220], [1780, 2520], [3820, 4680]], a = (m: number) => Math.PI / 2 - (m / 5891) * TAU, arc = (m0: number, m1: number, d: number, y: number) => trace((t) => { const b = a(m0 + (m1 - m0) * t); return [Math.cos(b) * d, y, Math.sin(b) * d * -1]; }, 30);
      return show(n, [
        line(26, [0.98, 0.94, 0.82, 0.78].map((d) => arc(0, 5891, d, -0.35))),
        [44, (r) => { const s = straights[Math.floor(r() * 4)], t = r(), b = a(s[0] + (s[1] - s[0]) * t), h = 0.18 + 0.5 * Math.pow(t, 0.5); return [Math.cos(b) * 0.88, -0.35 + (r() < 0.4 ? 1 : r()) * h, -Math.sin(b) * 0.88, 1]; }],
        line(6, [[[0, -0.35, -0.72], [0, -0.35, -1.04]]], 0, 0, 0.03), ground(6, -0.36, 0.72, 0.72),
      ], { pitch: 0.55, yaw: -0.3 });
    },
  ],
  'employee-attrition': [
    // an empty chair
    (n) => show(n, [
      boxes(26, [[0, -0.12, 0, 0.82, 0.12, 0.76, 1]], 0.5), ...put([boxes(26, [[0, 0.46, -0.4, 0.74, 0.86, 0.1, 1]], 0.5)], 0, 0),
      rope(7, [[[0, -0.18, 0], [0, -0.68, 0]]], 0.07), rope(14, range(5, (i) => { const a = (i / 5) * TAU + 0.3; return [[0, -0.68, 0], [Math.cos(a) * 0.55, -0.8, Math.sin(a) * 0.55]]; }), 0.045),
      balls(10, range(5, (i) => { const a = (i / 5) * TAU + 0.3; return [Math.cos(a) * 0.55, -0.88, Math.sin(a) * 0.55, 0.07]; })),
      rope(14, sides.map((s) => [[s * 0.44, -0.12, -0.1], [s * 0.5, 0.18, -0.1], [s * 0.5, 0.2, 0.26]]), 0.05),
    ], { pitch: 0.24, yaw: -0.6 }),
    // looking for the one at risk
    (n) => {
      const all = range(35, (i): [number, number, number, number, number] => [((i % 7) - 3) * 0.3, 0.52 - Math.floor(i / 7) * 0.36, 0, 0.27, i === 17 ? 1 : 0]);
      return show(n, [person(56, all.filter((p) => !p[4])), person(9, all.filter((p) => p[4])), line(24, [0.34, 0.36, 0.38].map((d) => circle(0, -0.07, 0.25, d)), 1), rope(11, [[[0.26, -0.34, 0.25], [0.72, -0.84, 0.3]]], 0.08, 1)], { yaw: -0.35, pitch: 0.1 });
    },
    // one person, and what the analysis found around them: overtime, pay, the job
    (n) => {
      const spots = [[-0.78, 0.4], [0.78, 0.4], [0.72, -0.55]];
      return show(n, [
        person(30, [[0, -0.75, 0, 1.4]]),
        line(16, [circle(spots[0][0], spots[0][1], 0, 0.27), circle(spots[0][0], spots[0][1], 0, 0.25), [[spots[0][0], spots[0][1] + 0.19, 0], [spots[0][0], spots[0][1], 0], [spots[0][0] + 0.13, spots[0][1] - 0.08, 0]]], 1, 0, 0.018),
        line(9, [0.05, -0.05].map((z) => circle(spots[1][0], spots[1][1], z, 0.27)), 1, 0, 0.016), say(9, '$', spots[1][0], spots[1][1], 0.03, 0.26, 1),
        boxes(16, [[spots[2][0], spots[2][1], 0, 0.5, 0.34, 0.16, 1]], 0.65), line(4, [[[0.6, -0.38, 0], [0.6, -0.28, 0], [0.84, -0.28, 0], [0.84, -0.38, 0]]], 1, 0, 0.02),
        line(7, [[[-0.52, 0.33, 0], [-0.24, 0.16, 0]], [[0.52, 0.33, 0], [0.24, 0.16, 0]], [[0.46, -0.45, 0], [0.24, -0.3, 0]]]),
      ], { yaw: -0.3 });
    },
  ],
};

/** press play: the whole story is one click away */
const play: Picture = (n) => {
  const p = [[-0.3, 0.46], [0.5, 0], [-0.3, -0.46], [-0.3, 0.46]];
  return show(n, [
    line(40, [0.07, -0.07].flatMap((z) => [0.95, 0.92].map((d) => circle(0, 0, z, d))), 0, 0, 0.016), [10, (r) => { const a = r() * TAU; return [Math.cos(a) * 0.95, Math.sin(a) * 0.95, (r() - 0.5) * 0.14]; }],
    line(20, [0.12, -0.12].map((z) => p.map(([x, y]) => [x, y, z])).concat(p.map(([x, y]) => [[x, y, 0.12], [x, y, -0.12]])), 1, 0, 0.018),
    [30, (r) => { const t = r() ** 0.5, y = (r() * 2 - 1) * 0.46 * t; return [0.5 - 0.8 * t, y, r() < 0.8 ? 0.12 : -0.12, 1]; }],
  ], { yaw: -0.4 });
};

export const sceneOf = async (slug: string, step: number, figures: Figure[], n: number): Promise<Shape> => {
  if (step === 1) return badge(slug, n);
  if (step === 4 || step === 6) { await document.fonts?.ready; return chart(n, figures[step === 4 ? 0 : 1]); }
  if (step === 7 || !pictures[slug]) return play(n, figures);
  return pictures[slug][step === 2 ? 0 : step === 3 ? 1 : 2](n, figures);
};
