// The objects of ten projects, made of dots. Each one shows what the project is about, and where a number is behind it
// the number is right: the bars in the open report, the share of lit windows on the airliner.
import { MOVE, TAU, circle, curve, make, random, solid, trace, wires, type Dot, type P3, type Shape } from './dots';

type R = () => number;
const sides = [-1, 1];

/** the car nobody may invent a price for, on a turntable */
const car = (n: number) => {
  const belt = curve([[-0.97, -0.13], [-0.9, 0.0], [-0.55, 0.05], [0, 0.03], [0.45, 0], [0.8, -0.07], [0.95, -0.17]]);
  const roof = curve([[-0.8, 0.03], [-0.5, 0.17], [-0.2, 0.235], [0.08, 0.215], [0.5, 0]]);
  const half = (x: number) => 0.4 * (1 - 0.24 * Math.pow(Math.abs(x), 6)), SILL = -0.31, W = 0.61, AXLE = -0.285, ARCH = 0.215;
  const inner = (x: number) => half(x) - 0.03 - 0.36 * Math.max(0, roof(x) - belt(x));
  const lift = ([x, y, z]: P3, c: number): Dot => [x * 1.14, y * 1.08, z * 1.08, c, MOVE.turn];
  const body = wires(sides.flatMap((s) => [
    trace((t) => { const x = -0.97 + t * 1.92; return [x, belt(x), s * half(x)]; }, 50),
    [[-W + ARCH, SILL, s * 0.39], [W - ARCH, SILL, s * 0.39]], [[W + ARCH, SILL, s * 0.38], [0.95, -0.28, s * 0.32], [0.95, belt(0.95), s * half(0.95)]], [[-W - ARCH, SILL, s * 0.38], [-0.96, -0.26, s * 0.33], [-0.97, belt(-0.97), s * half(-0.97)]],
    ...sides.map((k) => circle(k * W, AXLE, s * 0.4, ARCH, false, 0, Math.PI)),
    // the crease along the side, and the door
    trace((t) => [-0.8 + t * 1.62, -0.09 - 0.03 * t, s * 0.405]), [[0.3, belt(0.3), s * 0.4], [0.27, SILL, s * 0.4]], [[-0.27, belt(-0.27), s * 0.4], [-0.24, SILL, s * 0.4]],
  ]).concat([-0.97, 0.95].flatMap((x) => [[[x, belt(x), -half(x)], [x, belt(x), half(x)]], [[x, -0.27, -0.32], [x, -0.27, 0.32]]]), [[[0.6, belt(0.6), -0.3], [0.94, -0.16, -0.22]], [[0.6, belt(0.6), 0.3], [0.94, -0.16, 0.22]]]), 0.008);
  const glass = wires(sides.flatMap((s) => [
    trace((t) => { const x = -0.8 + t * 1.3; return [x, roof(x), s * inner(x)]; }, 40),
    trace((t) => { const x = -0.6 + t * 1.0; return [x, belt(x) + 0.02, s * (half(x) - 0.02)]; }),
    [[-0.16, roof(-0.16), s * inner(-0.16)], [-0.2, belt(-0.2), s * 0.38]],
  ]).concat([-0.5, 0.1, 0.5].map((x) => [[x, roof(x), -inner(x)], [x, roof(x), inner(x)]])), 0.007);
  const wheel = wires(sides.flatMap((s) => sides.flatMap((k) => [circle(k * W, AXLE, s * 0.38, 0.185), circle(k * W, AXLE, s * 0.38, 0.17), circle(k * W, AXLE, s * 0.39, 0.135), ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * TAU + 0.3; return [[k * W, AXLE, s * 0.39], [k * W + Math.cos(a) * 0.135, AXLE + Math.sin(a) * 0.135, s * 0.39]]; })])), 0.012);
  const stand = wires([circle(0, -0.51, 0, 1.13, true), circle(0, -0.51, 0, 1.09, true), circle(0, -0.58, 0, 1.13, true), ...Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * TAU; return [[Math.cos(a) * 1.13, -0.51, Math.sin(a) * 1.13], [Math.cos(a) * 1.13, -0.58, Math.sin(a) * 1.13]]; })]);
  return make(n, [
    [30, (r) => lift(body(r), 1)],
    [17, (r) => { // the sides, without the wheel arches
      for (;;) { const x = -0.95 + r() * 1.88, y = SILL + r() * (belt(x) - SILL); if (sides.every((k) => Math.hypot(x - k * W, y - AXLE) > ARCH)) return lift([x, y, (r() < 0.5 ? -1 : 1) * half(x)], 1); }
    }],
    [10, (r) => { const front = r() < 0.7, x = front ? 0.5 + r() * 0.44 : -0.95 + r() * 0.14, z = r() * 2 - 1; return lift([x, belt(x) + 0.025 * (1 - z * z), z * half(x)], 1); }],
    [9, (r) => { const x = -0.52 + r() * 0.66, z = r() * 2 - 1; return lift([x, roof(x) + 0.015 * (1 - z * z), z * inner(x)], 1); }],
    [12, (r) => lift(glass(r), 0)],
    [13, (r) => lift(wheel(r), 0)],
    [3, (r) => { const s = r() < 0.5 ? -1 : 1; return lift([0.93 + r() * 0.02, -0.14 - r() * 0.05, s * (0.2 + r() * 0.13)], 0); }],
    [2, (r) => lift([-0.96, -0.06 - r() * 0.03, (r() - 0.5) * 0.7], 0)],
    [13, (r) => { const [x, y, z] = stand(r); return [x, y, z, 0, MOVE.turn]; }],
  ], { pitch: 0.24, yaw: -0.5, pivot: [0, 0, 0.32] });
};

/** One dot of an airliner that flies towards -x. The number behind the place: 0 body, 1 fin and wing tips, 2 a window. */
const plane = () => {
  const bulk = (x: number) => 0.125 * (x < -0.7 ? Math.sqrt(Math.max(0, 1 - ((-0.7 - x) / 0.3) ** 2)) : x > 0.35 ? 1 - 0.86 * ((x - 0.35) / 0.65) ** 1.3 : 1);
  const rise = (x: number) => (x > 0.35 ? 0.085 * ((x - 0.35) / 0.65) : 0);
  // a wing: its front and back edge at the root and at the tip
  const wing = (r: R, [a, b, y0, z0]: number[], [c, d, y1, z1]: number[]): P3 => {
    const e = r(); let u = r(), v = r();
    if (e < 0.3) u = 0; else if (e < 0.5) u = 1; else if (e < 0.55) v = 1; else if (e < 0.68) u = 0.72;
    return [a + (b - a) * u + (c - a + (d - c - b + a) * u) * v, y0 + (y1 - y0) * v, z0 + (z1 - z0) * v];
  };
  return (r: R): [...P3, number] => {
    const k = r(), s = r() < 0.5 ? -1 : 1;
    if (k < 0.33) { const x = r() < 0.12 ? -1 + r() * 0.3 : -1 + r() * 2, a = r() * TAU, w = bulk(x); return [x, rise(x) + Math.sin(a) * w, Math.cos(a) * w, 0]; }
    if (k < 0.38) { const x = [-0.72, -0.3, 0.35, 0.7][Math.floor(r() * 4)], a = r() * TAU, w = bulk(x); return [x, rise(x) + Math.sin(a) * w, Math.cos(a) * w, 0]; }
    if (k < 0.5) { const i = Math.floor(r() * 50), x = -0.72 + i * 0.027; return [x + r() * 0.011, rise(x) + 0.035 + r() * 0.018, s * bulk(x) * 0.965, random(i * 13 + s * 5 + 60)() < 0.15 ? 2 : 3]; }
    if (k < 0.72) return [...wing(r, [-0.24, 0.24, -0.06, 0.1], [0.36, 0.48, 0.05, 1.02]).map((v, i) => (i === 2 ? v * s : v)) as P3, 0];
    if (k < 0.75) { const v = r(); return [0.36 + r() * 0.12 + v * 0.08, 0.05 + v * 0.13, s * (1.02 + v * 0.03), 1]; }
    if (k < 0.82) return [...wing(r, [0.74, 0.95, 0.07, 0.03], [0.95, 1.04, 0.1, 0.37]).map((v, i) => (i === 2 ? v * s : v)) as P3, 0];
    if (k < 0.93) { const [x, y, z] = wing(r, [0.6, 0.95, 0, 0.12], [0.92, 1.07, 0, 0.5]); return [x, z, y + (r() - 0.5) * 0.014, 1]; }
    const a = r() * TAU, on = r() < 0.5; return [on ? -0.2 : -0.2 + r() * 0.25, -0.12 + Math.sin(a) * 0.062, s * 0.37 + Math.cos(a) * 0.062, 0];
  };
};

/** gusts passing by, as around the turbine */
const wind = (share: number, colour: number, height: [number, number], depth = 1.5): [number, (r: R, i: number) => Dot] => [share, (r, i) => {
  const g = i % 24, k = random(g + 71), y = height[0] + k() * (height[1] - height[0]), z = (k() - 0.5) * depth;
  return [((g * 0.37) % 2.8) - 1.4 + r() * 0.4, y + (r() - 0.5) * 0.008, z, colour, MOVE.wind];
}];

/** an airliner; 15 in 100 windows are lit, as many as booking attempts that end in a ticket */
const airliner = (n: number) => {
  const at = plane(), bank = -0.34, c = Math.cos(bank), s = Math.sin(bank);
  return make(n, [
    [86, (r) => { const [x, y, z, k] = at(r), h = y * c + z * s, d = z * c - y * s; return [x * 1.04, h - x * 0.14, d * 1.04, k === 1 || k === 2 ? 1 : k === 3 ? 0.25 : 0]; }],
    wind(14, 0.35, [-0.75, 0.8]),
  ], { pitch: 0.24, yaw: 0.6, pivot: [0, 0, 0] });
};

/** a power line with the current running through it, and the homes it feeds: one of them should get a call */
const pylon = (n: number) => {
  const wide = curve([[-0.92, 0.27], [-0.4, 0.15], [0.12, 0.075], [0.98, 0.03]]), levels = [-0.92, -0.62, -0.36, -0.13, 0.07, 0.24, 0.4, 0.55, 0.7, 0.84], arms = [[0.24, 0.62], [0.52, 0.52], [0.8, 0.4]], SAG = 0.3;
  const corner = (y: number, i: number) => { const w = wide(y); return [i === 0 || i === 3 ? -w : w, y, i < 2 ? -w : w]; };
  const lattice: number[][][] = [];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    lattice.push([...levels.map((y) => corner(y, i)), [0, 0.98, 0]]);
    levels.forEach((y, k) => { if (k) { lattice.push([corner(levels[k - 1], i), corner(y, j)], [corner(levels[k - 1], j), corner(y, i)]); if (k % 2 === 0) lattice.push([corner(y, i), corner(y, j)]); } });
  }
  const beams = wires(arms.flatMap(([y, l]) => sides.flatMap((s) => [
    [[-wide(y), y, s * wide(y)], [0, y + 0.015, s * l]], [[wide(y), y, s * wide(y)], [0, y + 0.015, s * l]], [[0, y + 0.1, s * wide(y + 0.1)], [0, y + 0.015, s * l]],
    ...[0.35, 0.65].map((k) => [[wide(y) * (1 - k), y, s * (wide(y) + (l - wide(y)) * k)], [0, y + 0.1 - 0.085 * k, s * (wide(y) + (l - wide(y)) * k)]]),
  ])));
  const frame = wires(lattice), hang = wires(arms.flatMap(([y, l]) => sides.map((s) => [[0, y + 0.01, s * l], [0, y - 0.09, s * l]])), 0.022);
  const homes: [number, number, number][] = [[-0.95, 0.1, 0], [-0.62, 0.5, 0], [0.42, 0.55, 1], [0.9, -0.1, 0], [-0.75, -0.55, 0], [0.95, 0.42, 0]];
  return make(n, [
    [37, (r) => frame(r)],
    [14, (r) => beams(r)],
    [4, (r) => [...hang(r), 1]],
    // the cables, and short pulses on them
    [12, (r, i) => { const [y, l] = arms[i % 3]; return [r() * 2.8 - 1.4, y - 0.09, (i % 2 ? 1 : -1) * l, 0.3, MOVE.current]; }],
    [13, (r, i) => { const [y, l] = arms[i % 3], p = i % 24, k = Math.pow(r(), 2); return [((p * 0.61) % 2.8) - 1.4 - k * 0.22, y - 0.09 + (r() - 0.5) * 0.02 * (1 - k), (i % 2 ? 1 : -1) * l, 1, MOVE.current]; }],
    [13, (r, i) => {
      const [x, z, c] = homes[i % homes.length], roofed = r();
      if (roofed < 0.55) return [...solid(r, x, -0.84, z, 0.2, 0.14, 0.2, 0.6), c];
      const t = r(), e = r(), u = e < 0.3 ? 0 : e < 0.6 ? 1 : r(); // the roof: ridge along x
      return [x + (r() < 0.25 ? (r() < 0.5 ? -1 : 1) : r() * 2 - 1) * 0.115, -0.77 + 0.1 * u, z + (t < 0.8 ? 1 : -1) * 0.12 * (1 - u), c];
    }],
    [7, (r) => { const a = r() * TAU, d = Math.sqrt(r()); return [Math.cos(a) * d * 1.25, -0.92, Math.sin(a) * d * 0.95]; }],
  ], { pitch: 0.13, yaw: -0.78, pivot: [0, 0, SAG] });
};

/** An open annual report. The bars are revenue in 2023, 2024 and 2025: Tesla in front, then Microsoft, then Apple,
    in billions of dollars, from GFC_Financials.csv of the project (Item 8 of each 10-K). */
const report = (n: number) => {
  const bend = (u: number) => -0.6 + 0.15 * Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1 - u * 0.55), D = 0.66;
  const sales = [[96.8, 97.7, 94.8], [211.9, 245.1, 281.7], [383.3, 391, 416.2]];
  const edge = wires([0, 0.03, 0.06].flatMap((down) => sides.flatMap((s) => [
    trace((t) => [s * (0.01 + t * 0.98), bend(t) - down, D]), ...(down ? [] : [trace((t) => [s * (0.01 + t * 0.98), bend(t), -D])]), [[s * 0.99, bend(1) - down, -D], [s * 0.99, bend(1) - down, D]],
  ])).concat([[[0, bend(0), -D], [0, bend(0), D]]]), 0.005);
  const text = wires(Array.from({ length: 15 }, (_, i) => { const k = random(i + 5), z = -0.54 + i * 0.077, to = i === 0 ? 0.45 : i % 5 === 4 ? 0.5 : 0.8 + k() * 0.12; return trace((t) => { const u = 0.92 - t * (to - 0.08); return [-u, bend(u) + 0.004, z]; }, 12); }), 0.012);
  return make(n, [
    [17, (r) => edge(r)],
    [15, (r) => text(r)],
    [8, (r) => { const s = r() < 0.5 ? -1 : 1, u = r(); return [s * (0.01 + u * 0.98), bend(u), (r() * 2 - 1) * D]; }],
    [54, (r, i) => {
      const k = i % 24, c = k < 3 ? 0 : k < 11 ? 1 : 2, y = (k * 7 + Math.floor(i / 24)) % 3, h = (sales[c][y] / 416.2) * 1.22, u = 0.2 + y * 0.29;
      return [...solid(r, u, bend(u) + h / 2, 0.42 - c * 0.42, 0.2, h, 0.2, 0.62), [0.12, 0.45, 1][y]];
    }],
    // it reads the page line by line
    [6, (r) => [-0.5 + (r() - 0.5) * 0.014, -0.44 + Math.pow(r(), 1.6) * 0.3, (r() * 2 - 1) * 0.6, 1, MOVE.sweep]],
  ], { pitch: 0.4, yaw: -0.46, pivot: [0, 0, 0.36] });
};

/** a filing cabinet that opens for the one who asks, with the pages on their way out */
const cabinet = (n: number) => {
  const W = 0.78, H = 0.42, D = 0.62, X = -0.12, ys = [-0.74, -0.3, 0.14], OUT = 0.5;
  const handles = wires(ys.flatMap((y, i) => { const z = D / 2 + 0.012 + (i === 2 ? OUT : 0); return [[[X - 0.12, y - 0.02, z + 0.03], [X + 0.12, y - 0.02, z + 0.03]], [[X - 0.12, y - 0.02, z], [X - 0.12, y - 0.02, z + 0.03]], [[X + 0.12, y - 0.02, z], [X + 0.12, y - 0.02, z + 0.03]], [[X - 0.1, y + 0.13, z], [X + 0.1, y + 0.13, z], [X + 0.1, y + 0.06, z], [X - 0.1, y + 0.06, z], [X - 0.1, y + 0.13, z]]]; }), 0.01);
  const sheets = [{ x: -0.2, y: 0.62, z: 0.42, a: 0.2, b: -0.12 }, { x: 0.36, y: 0.88, z: 0.3, a: -0.35, b: 0.2 }, { x: 0.78, y: 0.42, z: 0.36, a: -0.7, b: 0.34 }];
  const page = (s: (typeof sheets)[number], u: number, v: number): P3 => { const p = u * 0.19, q = v * 0.25, x = p * Math.cos(s.b) - q * Math.sin(s.b), y = p * Math.sin(s.b) + q * Math.cos(s.b); return [s.x + x * Math.cos(s.a), s.y + y, s.z + x * Math.sin(s.a) + 0.05 * v * v]; };
  const lines = wires(sheets.flatMap((s) => [[page(s, -1, -1), page(s, 1, -1), page(s, 1, 1), page(s, -1, 1), page(s, -1, -1)], ...Array.from({ length: 7 }, (_, i) => [page(s, -0.75, 0.72 - i * 0.23), page(s, i === 0 ? 0.1 : i === 6 ? 0.3 : 0.75, 0.72 - i * 0.23)])]), 0.007);
  return make(n, [
    [31, (r, i) => { const y = ys[i % 2]; return solid(r, X, y, 0, W, H, D, 0.6); }],
    [10, (r) => { const [x, y, z] = solid(r, X, 0.14, 0, W, H, D, 0.75); return [x, y, z]; }],
    // the open drawer: front, side, and what is in it
    [15, (r) => { const k = r(); return k < 0.6 ? solid(r, X, 0.14, D / 2 + OUT, W - 0.02, H - 0.02, 0.02, 0.5) : [X + (r() < 0.8 ? 1 : -1) * (W / 2 - 0.03), 0.14 - 0.19 + (r() < 0.45 ? 1 : r()) * 0.34, D / 2 + r() * OUT, 0]; }],
    [15, (r, i) => { const f = i % 7, z = D / 2 + 0.05 + f * 0.062, e = r(), tab = X - 0.24 + (f % 4) * 0.15, x = r() * 2 - 1; return e < 0.55 ? [X + x * 0.33, 0.33 + r() * 0.008, z, 1] : e < 0.75 ? [tab + r() * 0.12, 0.33 + (r() < 0.5 ? 0.05 : r() * 0.05), z, 1] : [X + x * 0.33, 0.33 - r() * 0.1, z, 1]; }],
    [5, (r) => [...handles(r), 1]],
    [21, (r) => [...lines(r), 1, MOVE.wave]],
    [5, (r) => { const a = r() * TAU, d = Math.sqrt(r()); return [Math.cos(a) * d * 1.05 + 0.05, -0.955, Math.sin(a) * d * 0.95 + 0.15]; }],
  ], { pitch: 0.26, yaw: -0.52, pivot: [0, 0, 0] });
};

/** a vault door with its wheel turning */
const vault = (n: number) => {
  const T = 0.13, ring = (rad: number, z: number) => circle(0, 0, z, rad);
  const steel = wires([ring(0.8, T), ring(0.785, T), ring(0.68, T), ring(0.8, -T), ring(0.5, T + 0.02), ring(0.49, T + 0.02), ring(0.9, -T), ring(1.0, -T), ring(0.985, -T)], 0.008);
  const bolts = Array.from({ length: 12 }, (_, i) => (i / 12) * TAU + TAU / 24);
  const wheel = wires([circle(0, 0, T + 0.17, 0.33), circle(0, 0, T + 0.17, 0.305), circle(0, 0, T + 0.17, 0.09), ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * TAU + Math.PI / 2; return [[Math.cos(a) * 0.05, Math.sin(a) * 0.05, T + 0.17], [Math.cos(a) * 0.46, Math.sin(a) * 0.46, T + 0.17]]; })], 0.02);
  return make(n, [
    [26, (r) => steel(r)],
    [12, (r) => { const a = r() * TAU, d = 0.5 + r() * 0.3; return [Math.cos(a) * d, Math.sin(a) * d, T]; }],
    [7, (r) => { const a = r() * TAU; return [Math.cos(a) * 0.8, Math.sin(a) * 0.8, -T + r() * 2 * T]; }],
    // the bolts that hold it shut, all the way round
    [16, (r, i) => { const a = bolts[i % 12], l = r(), b = r() * TAU, w = 0.036; const d = (r() < 0.4 ? 1 : l) * 0.14 + 0.8; return [Math.cos(a) * d - Math.sin(a) * Math.cos(b) * w, Math.sin(a) * d + Math.cos(a) * Math.cos(b) * w, Math.sin(b) * w, 1]; }],
    [5, (r, i) => { const a = ((i % 24) / 24) * TAU, b = r() * TAU; return [Math.cos(a) * 0.74 + Math.cos(b) * 0.017, Math.sin(a) * 0.74 + Math.sin(b) * 0.017, T + 0.01]; }],
    [22, (r) => [...wheel(r), 1, MOVE.spin]],
    [5, (r, i) => { const a = ((i % 5) / 5) * TAU + Math.PI / 2, b = r() * TAU, c = Math.acos(2 * r() - 1); return [Math.cos(a) * 0.47 + Math.cos(b) * Math.sin(c) * 0.045, Math.sin(a) * 0.47 + Math.sin(b) * Math.sin(c) * 0.045, T + 0.17 + Math.cos(c) * 0.045, 1, MOVE.spin]; }],
    // the hinges
    [7, (r, i) => solid(r, -0.93, i % 2 ? 0.42 : -0.42, 0.02, 0.22, 0.2, 0.2, 0.6)],
  ], { pitch: 0.12, yaw: -0.5, pivot: [0, 0, 0] });
};

/** three blocks of a chain, with a maize plant growing out of them */
const field = (n: number) => {
  const xs = [-0.78, 0, 0.78], S = 0.46, Y = -0.66, TOP = Y + S / 2;
  const links = wires([-0.39, 0.39].flatMap((x) => [-0.09, 0, 0.09].map((d, i) => trace((t) => { const a = t * TAU; return i % 2 ? [x + d + Math.cos(a) * 0.075, Y, Math.sin(a) * 0.05] : [x + d + Math.cos(a) * 0.075, Y + Math.sin(a) * 0.05, 0]; }, 20))), 0.016);
  // a leaf: where it leaves the stem, which way it goes, how long it is
  type Leaf = { x: number; y: number; a: number; l: number; up: number };
  const leaves: Leaf[] = [...Array.from({ length: 8 }, (_, i) => ({ x: 0, y: -0.26 + i * 0.125, a: i * 2.62 + 0.35, l: 0.62 - Math.abs(i - 3) * 0.055, up: 0.5 + i * 0.05 })), ...sides.flatMap((s) => Array.from({ length: 4 }, (_, i) => ({ x: s * 0.78, y: TOP + 0.06 + i * 0.07, a: i * 2.6 + s, l: 0.25 - i * 0.025, up: 0.6 })))];
  const area = leaves.map((v) => v.l), total = area.reduce((a, b) => a + b, 0);
  const leaf = (r: R): Dot => {
    let k = r() * total, i = 0; while (k > area[i]) k -= area[i++];
    const { x, y, a, l, up } = leaves[i], t = Math.pow(r(), 0.8), e = r(), side = e < 0.35 ? -1 : e < 0.7 ? 1 : e < 0.85 ? 0 : r() * 2 - 1, w = 0.085 * l * Math.sin(Math.PI * Math.pow(t, 0.7)) * 1.25 * side;
    const d = l * t * 0.92, h = l * (up * 1.7 * t - 1.35 * t * t);
    return [x + Math.cos(a) * d - Math.sin(a) * w, y + h - Math.abs(w) * 0.4, Math.sin(a) * d + Math.cos(a) * w, 1, MOVE.sway];
  };
  return make(n, [
    [30, (r, i) => solid(r, xs[i % 3], Y, 0, S, S, S, 0.68)],
    // what is written in a block
    [6, (r, i) => { const b = i % 3, row = Math.floor(r() * 5), k = random(b * 9 + row), w = 0.12 + k() * 0.2; return [xs[b] - 0.17 + r() * w, Y + 0.13 - row * 0.065, S / 2 + 0.004, 0.6]; }],
    [7, (r) => [...links(r), 1]],
    [7, (r) => { const h = r(), a = r() * TAU, w = 0.022 * (1 - h * 0.5); return [Math.cos(a) * w, TOP + h * 1.2, Math.sin(a) * w, 0.6, MOVE.sway]; }],
    [3, (r, i) => { const h = r(), a = r() * TAU; return [(i % 2 ? 1 : -1) * 0.78 + Math.cos(a) * 0.012, TOP + h * 0.36, Math.sin(a) * 0.012, 0.6, MOVE.sway]; }],
    [36, leaf],
    // the cob and the tassel on top
    [5, (r) => { const h = r(), a = r() * TAU, w = 0.055 * Math.sin(Math.PI * Math.pow(h, 0.8)) + 0.008; return [0.07 + h * 0.07 + Math.cos(a) * w, 0.16 + h * 0.27, Math.sin(a) * w + 0.03, 0, MOVE.sway]; }],
    [5, (r, i) => { const k = i % 7, a = k * 0.9, t = r(), o = k ? 0.13 : 0; return [Math.cos(a) * o * t, TOP + 1.18 + t * (k ? 0.16 : 0.24) - o * t * t * 0.4, Math.sin(a) * o * t, 0, MOVE.sway]; }],
    [4, (r) => { const p = [r() * 2 - 1, r() * 2 - 1]; return [p[0] * S * 0.46, TOP + r() * 0.035, p[1] * S * 0.46, 0]; }],
  ], { pitch: 0.24, yaw: -0.5, pivot: [0, TOP, 0] });
};

/** a control tower, with planes that have to wait their turn; one of them is the late one */
const tower = (n: number) => {
  const at = plane(), wide = curve([[-0.95, 0.17], [-0.4, 0.105], [0.18, 0.1], [0.3, 0.2]]), ORBIT = 1.02;
  const flights = [{ a: 0.4, y: 0.16, c: 1 }, { a: 0.4 + TAU / 3, y: 0.42, c: 0 }, { a: 0.4 + (TAU / 3) * 2, y: -0.12, c: 0 }], S = 0.27;
  const eight = (y: number, rad: number) => Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * TAU + TAU / 16; return [Math.cos(a) * rad, y, Math.sin(a) * rad]; });
  const cab = wires([eight(0.3, 0.27), eight(0.32, 0.27), eight(0.52, 0.34), eight(0.54, 0.37), eight(0.6, 0.37), eight(0.66, 0.24), ...Array.from({ length: 8 }, (_, i) => [eight(0.32, 0.27)[i], eight(0.52, 0.34)[i]]), ...Array.from({ length: 8 }, (_, i) => [eight(0.6, 0.37)[i], eight(0.66, 0.24)[i]])], 0.008);
  const mast = wires([[[0, 0.66, 0], [0, 1.0, 0]], [[-0.07, 0.8, 0], [0.07, 0.8, 0]], [[-0.05, 0.88, 0], [0.05, 0.88, 0]], [[0.12, 0.65, 0.05], [0.12, 0.82, 0.05]]], 0.012);
  const ground = wires([circle(0, -0.95, 0, 0.42, true), ...sides.map((s) => [[-1.2, -0.95, 0.5 + s * 0.12], [1.1, -0.95, 0.5 + s * 0.12]]), ...Array.from({ length: 9 }, (_, i) => [[-1.15 + i * 0.26, -0.95, 0.5], [-1.03 + i * 0.26, -0.95, 0.5]])], 0.01);
  return make(n, [
    [16, (r) => { const y = -0.95 + r() * 1.25, a = r() < 0.6 ? (Math.floor(r() * 8) / 8) * TAU + TAU / 16 : r() * TAU, w = wide(y); return [Math.cos(a) * w, y, Math.sin(a) * w]; }],
    [5, (r) => { const y = -0.8 + Math.floor(r() * 8) * 0.14, a = r() * TAU, w = wide(y); return [Math.cos(a) * w, y, Math.sin(a) * w]; }],
    [16, (r) => [...cab(r), 0]],
    [9, (r) => { const t = r(), a = r() * TAU, w = 0.26 + t * 0.07; return [Math.cos(a) * w, 0.33 + t * 0.18, Math.sin(a) * w, 1]; }],
    [4, (r) => mast(r)],
    [8, (r) => ground(r)],
    [36, (r, i) => {
      const f = flights[i % 3], [x, y, z, k] = at(r), d = ORBIT + z * S, along = x * S; // wings point to the tower
      const bx = Math.cos(f.a) * d + Math.sin(f.a) * along, bz = Math.sin(f.a) * d - Math.cos(f.a) * along;
      return [bx, f.y + y * S - z * S * 0.3, bz, f.c ? 1 : k === 1 ? 0.6 : 0, MOVE.turn];
    }],
    // the way they came
    [6, (r, i) => { const f = flights[i % 3], a = f.a - 0.3 - Math.pow(r(), 1.5) * 1.35; return [Math.cos(a) * ORBIT, f.y + (r() - 0.5) * 0.008, Math.sin(a) * ORBIT, f.c, MOVE.turn]; }],
  ], { pitch: 0.26, yaw: -0.4, pivot: [0, 0, -0.3] });
};

/** a Formula 1 car at speed, nose towards you */
const racer = (n: number) => {
  const FX = 0.66, AXLE = -0.27, R0 = 0.205, back = curve([[-0.05, 0.16], [0.12, 0.2], [0.4, 0.08], [0.85, -0.06]]);
  const nose = curve([[-1.08, -0.31], [-0.7, -0.2], [-0.35, -0.08], [-0.1, -0.03]]), slim = curve([[-1.08, 0.045], [-0.7, 0.075], [-0.35, 0.125], [0.1, 0.15]]), pod = curve([[-0.12, 0.17], [0.02, 0.34], [0.3, 0.33], [0.62, 0.17], [0.85, 0.09]]);
  const lines = wires(sides.flatMap((s) => [
    trace((t) => { const x = -1.08 + t * 0.98; return [x, nose(x), s * slim(x)]; }), trace((t) => { const x = -1.08 + t * 0.98; return [x, nose(x) - 0.07 - t * 0.17, s * slim(x)]; }),
    trace((t) => { const x = -0.12 + t * 0.97; return [x, -0.1 - 0.13 * t * t, s * pod(x)]; }), trace((t) => { const x = -0.12 + t * 0.97; return [x, -0.35 + 0.02 * t, s * pod(x)]; }),
    [[-0.1, -0.1, s * 0.17], [-0.02, -0.1, s * 0.33], [-0.02, -0.34, s * 0.33]],
    trace((t) => { const x = -0.05 + t * 0.9; return [x, back(x), s * 0.045 * (1 - t * 0.6)]; }),
    // the edge of the floor
    [[-0.38, -0.37, s * 0.2], [-0.1, -0.37, s * 0.42], [0.42, -0.37, s * 0.42], [0.5, -0.37, s * 0.3], [0.95, -0.3, s * 0.3]],
    // the halo
    trace((t) => [-0.4 + t * 0.46, 0.1 + 0.045 * Math.sin(t * 2.4), s * 0.12 * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2)]),
  ]).concat([[[-0.4, 0.1, 0], [-0.44, -0.07, 0]], [[-1.08, -0.31, -0.045], [-1.08, -0.31, 0.045]]]), 0.008);
  const front = wires([0, 0.06, 0.12].flatMap((d, i) => [trace((t) => { const z = t * 2 - 1; return [-1.13 + d + z * z * 0.09, -0.37 + i * 0.022 + z * z * 0.02, z * 0.46]; })]).concat(sides.flatMap((s) => [[[-1.08, -0.4, s * 0.46], [-0.84, -0.4, s * 0.47], [-0.86, -0.27, s * 0.47], [-1.0, -0.28, s * 0.46], [-1.08, -0.4, s * 0.46]]])), 0.012);
  const rear = wires([[0.86, 0.19], [0.93, 0.215], [0.99, 0.25], [1.02, 0.2]].map(([x, y]) => [[x, y, -0.36], [x, y, 0.36]]).concat(sides.flatMap((s) => [[[0.82, 0.26, s * 0.36], [1.05, 0.26, s * 0.36], [1.05, 0.05, s * 0.36], [0.98, -0.22, s * 0.33], [0.88, -0.22, s * 0.33], [0.82, 0.06, s * 0.36], [0.82, 0.26, s * 0.36]]]), [[[0.92, 0.2, 0], [0.86, -0.1, 0]]]), 0.012);
  const rods = wires(sides.flatMap((s) => [[[-0.5, -0.13, s * 0.1], [-FX, AXLE + 0.07, s * 0.36]], [[-0.76, -0.2, s * 0.07], [-FX, AXLE + 0.07, s * 0.36]], [[-0.5, -0.28, s * 0.1], [-FX, AXLE - 0.07, s * 0.36]], [[0.52, -0.12, s * 0.12], [FX, AXLE + 0.05, s * 0.34]], [[0.8, -0.14, s * 0.08], [FX, AXLE + 0.05, s * 0.34]]]));
  const up = ([x, y, z]: P3): P3 => [x * 1.03, y * 1.03 - 0.02, z * 1.03];
  return make(n, [
    [22, (r) => [...up(lines(r)), 1]],
    [15, (r) => { // skin: nose, side pods, engine cover
      const k = r(), s = r() * 2 - 1;
      if (k < 0.34) { const x = -1.08 + r() * 0.98; return [...up([x, nose(x) + 0.015 * (1 - s * s), s * slim(x)]), 1]; }
      if (k < 0.72) { const t = r(), x = -0.05 + t * 0.9, y = r(); return [...up([x, -0.1 - 0.13 * t * t - y * (0.24 - 0.12 * t), (s < 0 ? -1 : 1) * pod(x)]), 1]; }
      const x = -0.05 + r() * 0.88, h = r(); return [...up([x, back(x) - h * (back(x) + 0.13), (s < 0 ? -1 : 1) * (0.04 + h * h * 0.13)]), 1];
    }],
    [7, (r) => [...up(front(r)), 0]],
    [9, (r) => [...up(rear(r)), 0]],
    [4, (r) => [...up(rods(r)), 0]],
    // four wheels: two edges, the tread, the rim
    [27, (r) => {
      const s = r() < 0.5 ? -1 : 1, f = r() < 0.5 ? -1 : 1, a = r() * TAU, w = f < 0 ? 0.075 : 0.1, zc = 0.45, k = r(), rad = R0;
      const [d, z] = k < 0.42 ? [rad, (r() < 0.5 ? -1 : 1) * w] : k < 0.6 ? [rad, (r() * 2 - 1) * w] : k < 0.78 ? [rad * 0.6, w * s] : [rad * r() * 0.6, w * s], b = k < 0.78 ? a : (Math.floor(r() * 5) / 5) * TAU + (r() - 0.5) * 0.05;
      const p = up([f * FX, AXLE, 0]); return [p[0] + Math.cos(b) * d * 1.03, p[1] + Math.sin(b) * d * 1.03, (s * zc + z) * 1.03, k > 0.42 && k < 0.6 ? 0 : k >= 0.6 && k < 0.78 ? 1 : 0, MOVE.wheels];
    }],
    [3, (r) => { const a = r() * TAU, c = Math.acos(2 * r() - 1); return [...up([-0.17 + Math.cos(a) * Math.sin(c) * 0.075, 0.06 + Math.cos(c) * 0.075, Math.sin(a) * Math.sin(c) * 0.065]), 0]; }],
    wind(9, 0.5, [-0.45, 0.55], 1.9),
    [4, (r) => { const s = r() < 0.5 ? -1 : 1; return [r() * 2.8 - 1.4, -0.5, s * 0.78 + (r() - 0.5) * 0.02, 0, MOVE.wind]; }],
  ], { pitch: 0.34, yaw: 0.62, pivot: [FX * 1.03, AXLE * 1.03 - 0.02, 0] });
};

/** a team, and the one who is halfway to the door */
const people = (n: number) => {
  const FLOOR = -0.76, team: [number, number][] = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < (row === 2 ? 3 : 2); i++) team.push([-1.12 + i * 0.5 + (row === 1 ? 0.25 : 0), -0.72 + row * 0.6]);
  const torso = curve([[0, 0.085], [0.12, 0.08], [0.3, 0.115], [0.4, 0.135], [0.455, 0.095], [0.48, 0.03]]);
  // one dot of a person, feet at 0
  const person = (r: R, x: number, z: number, h: number, step = 0): P3 => {
    const k = r(), a = r() * TAU;
    if (k < 0.24) { const c = Math.acos(2 * r() - 1); return [x + Math.cos(a) * Math.sin(c) * 0.074 * h, FLOOR + (0.95 + Math.cos(c) * 0.088) * h, z + Math.sin(a) * Math.sin(c) * 0.074 * h]; }
    if (k < 0.66) { const t = r() * 0.48, w = torso(t); return [x + Math.cos(a) * w * h, FLOOR + (0.36 + t) * h, z + Math.sin(a) * w * 0.62 * h]; }
    const s = r() < 0.5 ? -1 : 1, t = r();
    if (k < 0.86) return [x + (s * 0.045 + Math.cos(a) * 0.03 + s * step * 0.13 * (1 - t)) * h, FLOOR + t * 0.38 * h, z + Math.sin(a) * 0.03 * h];
    return [x + (s * (0.155 + 0.012 * (1 - t)) + Math.cos(a) * 0.018 - s * step * 0.05 * (1 - t)) * h, FLOOR + (0.42 + t * 0.36) * h, z + Math.sin(a) * 0.018 * h];
  };
  const X = 0.86, Z = 0.05, DW = 0.3, DH = 1.42;
  const door = wires([[[X, FLOOR, Z - DW], [X, FLOOR + DH, Z - DW], [X, FLOOR + DH, Z + DW], [X, FLOOR, Z + DW]], [[X, FLOOR, Z - DW - 0.05], [X, FLOOR + DH + 0.05, Z - DW - 0.05], [X, FLOOR + DH + 0.05, Z + DW + 0.05], [X, FLOOR, Z + DW + 0.05]], [[X, FLOOR, Z - DW], [X + 0.2, FLOOR, Z - DW - 0.36], [X + 0.2, FLOOR + DH, Z - DW - 0.36], [X, FLOOR + DH, Z - DW]]], 0.012);
  return make(n, [
    [66, (r, i): Dot => { const [x, z] = team[i % team.length]; return person(r, x, z, 0.94 + random(i % team.length)() * 0.14); }],
    [11, (r) => [...person(r, 0.4, 0.05, 1.02, 1), 1, MOVE.sweep]],
    [11, (r) => [...door(r), 0.0]],
    // light falling in through the door
    [7, (r) => { const t = Math.pow(r(), 0.8); return [X - t * 0.85, FLOOR + 0.002, Z + (r() * 2 - 1) * (DW + t * 0.24), 1]; }],
    [5, (r) => { const a = r() * TAU, d = Math.sqrt(r()); return [Math.cos(a) * d * 1.35, FLOOR - 0.01, Math.sin(a) * d * 0.9]; }],
  ], { pitch: 0.2, yaw: -0.72, pivot: [0, 0, 0.07] });
};

const wiresAt = (lines: number[][][], colour: number) => { const at = wires(lines, 0.012); return (r: R): Dot => [...at(r), colour]; };
/** two servers, and above them the three runners that come and go, one lit for every job */
const fleet = (n: number) => {
  const racks = [-0.5, 0.5], pods = [-0.72, 0, 0.72];
  return make(n, [
    [34, (r) => [...solid(r, racks[Math.floor(r() * 2)], -0.68, 0, 0.92, 0.5, 0.8, 0.5), 0]],
    // the slots at the front, with their lamps
    [11, wiresAt(racks.flatMap((x) => [-0.8, -0.68, -0.56].map((y) => [[x - 0.38, y, 0.41], [x + 0.22, y, 0.41]])), 0)],
    [4, (r) => { const a = r() * TAU, d = Math.sqrt(r()) * 0.025; return [racks[Math.floor(r() * 2)] + 0.35 + Math.cos(a) * d, [-0.8, -0.68, -0.56][Math.floor(r() * 3)] + Math.sin(a) * d, 0.42, 1]; }],
    [42, (r, i) => [...solid(r, pods[i % 3], 0.42, 0, 0.46, 0.46, 0.46, 0.66), 1]],
    // what each of them gets from the servers
    [9, (r, i) => { const x = pods[i % 3], t = Math.floor(r() * 9) / 9; return [x + (r() - 0.5) * 0.02, -0.4 + t * 0.56 + r() * 0.03, (r() - 0.5) * 0.02, 0.5]; }],
  ], { pitch: 0.24, yaw: -0.45, pivot: [0, 0, 0] });
};

export const objects: Record<string, (n: number) => Shape> = {
  fleetproof: fleet, 'luxury-concierge': car, 'airline-analytics': airliner, 'powerco-churn': pylon, 'financial-chatbot': report, 'mcp-document-chat': cabinet,
  'finguard-payops': vault, 'defi-farmer-platform': field, 'aviation-delay-ontology': tower, 'silverstone-telemetry': racer, 'employee-attrition': people,
};
