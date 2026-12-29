// Draws the certificates as medals. A medal is the company's logo itself: a solid 3D logo on a gold plate that follows
// its outline, hanging from a ribbon. They swing when the page moves. It runs in a worker, so the page stays smooth
// while the graphics are set up. scripts/medals.ts talks to it.
import {
  BufferAttribute, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, Shape, type ShapePath, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type ToMedals =
  | { canvas: OffscreenCanvas; medals: { logo: string; colour: string; /** certificates of this company */ count: number }[] }
  | { w: number; h: number; ratio: number; /** width of one place on the rail */ col: number; /** where each medal hangs, from the middle of the canvas */ at: number[] }
  | { active: boolean }
  | { pick: number }
  | { /** how far the row has slid sideways */ slide: number }
  | { hover: number }
  | { kick: number }
  | { px: number };

const files: Record<string, string> = { ba: '3d/ba.svg', bcgx: '3d/bcgx.svg' };
// the blue half of the British Airways ribbon runs from deep blue to almost white
const RIBBON = '#3870ba', ramp = [new Color('#2e5c99'), new Color('#3870ba'), new Color('#e3eaf3')];

// a worker has no DOM, and the SVG loader wants one: our logo files hold nothing but paths, so this is all it needs
const node = (nodeName: string, attrs: Record<string, string>, childNodes: unknown[] = []) => ({
  nodeType: 1, nodeName, childNodes, style: null,
  hasAttribute: (k: string) => k in attrs, getAttribute: (k: string) => attrs[k] ?? null, getAttributeNS: () => null,
  querySelectorAll: () => [], getElementsByTagName: () => [],
});
(self as unknown as { DOMParser: unknown }).DOMParser = class {
  parseFromString(text: string) {
    const paths = [...text.matchAll(/<path\s([^>]*?)\/?>/g)].map((m) => node('path', Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]]))));
    return { documentElement: node('svg', {}, paths), querySelectorAll: () => [], getElementsByTagName: () => [] };
  }
};

type P = [number, number];
/** The outline around a whole logo, a little wider than the logo: the letters are drawn thick on a small canvas, and the
    edge of what is filled there is followed. That turns separate letters and stripes into one plate. */
function outline(polys: P[][], x0: number, y0: number, w: number, h: number, rim: number): P[][] {
  const k = 300 / Math.max(w, h), pad = Math.ceil(rim * k) + 4, W = Math.ceil(w * k) + pad * 2, H = Math.ceil(h * k) + pad * 2;
  const c = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true })!;
  c.lineJoin = c.lineCap = 'round'; c.lineWidth = rim * 2 * k;
  for (const poly of polys) { c.beginPath(); poly.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo']((x - x0) * k + pad, (y - y0) * k + pad)); c.closePath(); c.fill(); c.stroke(); }
  const a = c.getImageData(0, 0, W, H).data, v = (x: number, y: number) => a[(y * W + x) * 4 + 3] / 255 - 0.5;
  // marching squares: every cell the edge passes gives one or two short lines, which are then joined
  const next = new Map<string, { to: string; at: P }>();
  const mid = (x: number, y: number, side: number): { id: string; at: P } => {
    const [ax, ay, bx, by] = side === 0 ? [x, y, x + 1, y] : side === 1 ? [x + 1, y, x + 1, y + 1] : side === 2 ? [x, y + 1, x + 1, y + 1] : [x, y, x, y + 1];
    const p = v(ax, ay), q = v(bx, by), t = p / (p - q);
    return { id: `${ax},${ay},${bx - ax}`, at: [ax + (bx - ax) * t, ay + (by - ay) * t] };
  };
  const table: Record<number, number[][]> = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[2, 0]], 10: [[0, 1], [2, 3]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]] };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const code = (v(x, y) > 0 ? 1 : 0) | (v(x + 1, y) > 0 ? 2 : 0) | (v(x + 1, y + 1) > 0 ? 4 : 0) | (v(x, y + 1) > 0 ? 8 : 0);
    for (const [f, t] of table[code] ?? []) { const from = mid(x, y, f), to = mid(x, y, t); next.set(from.id, { to: to.id, at: from.at }); }
  }
  const loops: P[][] = [];
  while (next.size) {
    const start = next.keys().next().value!, loop: P[] = [];
    for (let id = start; next.has(id);) { const s = next.get(id)!; next.delete(id); loop.push(s.at); id = s.to; }
    if (loop.length < 40) continue;
    // take the steps of the pixels out, then keep every second point
    let l = loop;
    for (let i = 0; i < 3; i++) l = l.map((p, j) => { const q = l[(j + 1) % l.length], o = l[(j + l.length - 1) % l.length]; return [(o[0] + 2 * p[0] + q[0]) / 4, (o[1] + 2 * p[1] + q[1]) / 4]; });
    loops.push(l.filter((_, j) => j % 2 === 0).map(([x, y]) => [(x - pad) / k + x0, (y - pad) / k + y0]));
  }
  const area = (l: P[]) => Math.abs(l.reduce((s, [x, y], i) => { const [q, r] = l[(i + 1) % l.length]; return s + x * r - q * y; }, 0) / 2);
  const sorted = loops.map((l) => ({ l, a: area(l) })).sort((p, q) => q.a - p.a);
  // only outer edges: holes stay filled with gold
  const inside = ([x, y]: P, l: P[]) => { let on = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > y) !== (l[j][1] > y) && x < ((l[j][0] - l[i][0]) * (y - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]) on = !on; return on; };
  return sorted.filter(({ l }, i) => !sorted.slice(0, i).some((o) => inside(l[0], o.l))).map(({ l }) => l);
}

const gold = new MeshStandardMaterial({ color: '#f0b04e', metalness: 1, roughness: 0.32 });
const bar = new ExtrudeGeometry(new Shape().moveTo(-0.62, -0.14).lineTo(0.62, -0.14).lineTo(0.62, 0.14).lineTo(-0.62, 0.14).closePath() as Shape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 });
const enamel = new MeshStandardMaterial({ color: '#f3ede2', metalness: 0, roughness: 0.3 });
interface Model { make: () => Group; w: number; h: number; top: number }
function build(paths: ShapePath[]): Model {
  const shapes = paths.map((path) => ({ path, list: path.toShapes() })), polys: P[][] = [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const { list } of shapes) for (const s of list) {
    const l = s.getPoints(10).map((q): P => [q.x, q.y]);
    for (const [x, y] of l) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    polys.push(l);
  }
  const w = x1 - x0, h = y1 - y0, unit = Math.sqrt(w * h) * 0.5 + Math.min(w, h) * 0.5, rim = unit * 0.085, thick = unit * 0.13, bevel = unit * 0.03;
  // a long logo gets a plate that is the same left and right, so the logo on its back fits as well
  const form = w > h * 5 ? [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]] as P[]] : w > h * 3 ? [...polys, ...polys.map((l) => l.map(([x, y]): P => [x0 + x1 - x, y]))] : polys;
  const solid = (loops: P[][]) => loops.map((l) => { const s = new Shape(); l.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; });
  const edge = outline(form, x0, y0, w, h, rim), glaze = new ExtrudeGeometry(solid(outline(form, x0, y0, w, h, rim * 0.62)), { depth: unit * 0.02, bevelEnabled: false });
  const plate = new ExtrudeGeometry(solid(edge), { depth: thick, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 1 });
  const layers = shapes.filter(({ list }) => list.length).map(({ path, list }, k) => {
    const geo = new ExtrudeGeometry(list, { depth: unit * 0.075 + k * unit * 0.002, bevelEnabled: true, bevelThickness: unit * 0.014, bevelSize: unit * 0.006, bevelSegments: 2, curveSegments: 12 });
    const mat = new MeshStandardMaterial({ color: path.color, roughness: 0.42, metalness: 0 });
    if (`#${path.color.getHexString(SRGBColorSpace)}` === RIBBON) {
      geo.computeBoundingBox();
      const b = geo.boundingBox!, pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new Color();
      for (let i = 0; i < pos.count; i++) {
        const t = Math.min(1, Math.max(0, ((pos.getX(i) - b.min.x) / (b.max.x - b.min.x)) * 0.6 + ((b.max.y - pos.getY(i)) / (b.max.y - b.min.y)) * 0.62 - 0.12));
        if (t < 0.6) c.lerpColors(ramp[0], ramp[1], t / 0.6); else c.lerpColors(ramp[1], ramp[2], (t - 0.6) / 0.4);
        c.toArray(col, i * 3);
      }
      geo.setAttribute('color', new BufferAttribute(col, 3));
      mat.color.set('#ffffff'); mat.vertexColors = true;
    }
    return { geo, mat };
  });
  // where the ring goes: the top edge of the plate, right in the middle
  const cx = x0 + w / 2, near = edge.flat().filter(([x]) => Math.abs(x - cx) < w * 0.03), top = Math.min(...(near.length ? near : edge.flat()).map(([, y]) => y));
  const W = w + rim * 2, H = h + rim * 2;
  return {
    w: W, h: H, top: (top - (y0 - rim)) / H,
    make() {
      const g = new Group(), inner = new Group();
      const over1 = new Mesh(glaze, enamel), under = new Mesh(glaze, enamel);
      over1.position.z = thick + bevel * 0.9; under.position.z = -bevel * 0.9 - unit * 0.02;
      inner.add(new Mesh(plate, gold), over1, under);
      // the logo stands on both sides, so a turning medal is never blank
      for (const { geo, mat } of layers) {
        const front = new Mesh(geo, mat), back = new Mesh(geo, mat);
        front.position.z = thick + bevel; back.position.z = -bevel;
        back.rotation.y = Math.PI; back.position.x = 2 * cx;
        inner.add(front, back);
      }
      // SVG counts downwards: the group is flipped, and its origin is the top of the plate
      inner.position.set(-cx, -top, -thick / 2);
      g.add(inner);
      return g;
    },
  };
}

interface Medal { hang: Group; turn: Group; model: Model; body: Group; strip: Group; bars: Mesh[]; loop: Mesh; x: number; len: number; a: number; va: number; b: number; vb: number; yaw: number; spin: number; big: number; drop: number; vd: number }
let renderer: WebGLRenderer, canvas: OffscreenCanvas, medals: Medal[] = [];
let slide = 0, raf = 0, active = false, lost = false, ready = false, last = 0, born = 0, picked = 0, over = -1, px = 0, lean = 0, W = 0, H = 0, col = 100, at: number[] = [], unit = 100;
const scene = new Scene(), camera = new PerspectiveCamera(20, 1, 10, 9000);

const light = () => { scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture; };
const shine = new DirectionalLight('#fff6e8', 1.35);

async function init(target: OffscreenCanvas, list: { logo: string; colour: string; count: number }[]) {
  canvas = target;
  renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace;
  light();
  scene.environmentIntensity = 0.62;
  scene.add(shine);
  // a busy graphics card can take the canvas away: the page shows the flat logos until it comes back
  canvas.addEventListener('webglcontextlost', () => { lost = true; ready = false; postMessage({ on: false }); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; light(); wake(); });
  const loader = new SVGLoader(), models = new Map<string, Promise<Model>>();
  const load = (logo: string) => { let m = models.get(logo); if (!m) models.set(logo, m = loader.loadAsync(`/images/brands/${files[logo] ?? `${logo}.svg`}`).then(({ paths }) => build(paths))); return m; };
  const built = await Promise.all(list.map(({ logo }) => load(logo)));
  medals = list.map(({ colour, count }, i) => {
    const model = built[i], hang = new Group(), turn = new Group(), body = model.make(), strip = new Group();
    // the certificate colours are light: cloth soaks some of that up
    const cloth = (c: string, from: number, to: number, deep = 0.12) => { const m = new Mesh(new PlaneGeometry(to - from, 1).translate((from + to) / 2, -0.5, 0), new MeshStandardMaterial({ color: new Color(c).offsetHSL(0, 0, -deep), roughness: 1, side: DoubleSide })); strip.add(m); };
    cloth(colour, -0.5, -0.17); cloth('#171715', -0.17, 0.17, 0); cloth(colour, 0.17, 0.5);
    const loop = new Mesh(new TorusGeometry(1, 0.2, 10, 28), gold);
    // a gold bar on the ribbon for every certificate, as on a medal that was awarded more than once
    const bars = Array.from({ length: count }, () => new Mesh(bar, gold));
    turn.add(body); hang.add(strip, loop, turn, ...bars); scene.add(hang);
    return { hang, turn, model, body, strip, bars, loop, x: 0, len: 0, a: 0, va: 0, b: 0, vb: 0, yaw: 0, spin: 0, big: 0, drop: 1, vd: 0 };
  });
  place();
  wake();
}

/** One unit is one pixel of the page, so a medal hangs exactly in the column of its button. */
function place() {
  if (!W || !renderer) return;
  camera.aspect = W / H; camera.position.set(slide, -H / 2, H / 2 / Math.tan((camera.fov * Math.PI) / 360)); camera.updateProjectionMatrix();
  unit = Math.min(col * 0.86, H * 0.43);
  medals.forEach((m, i) => {
    const wide = m.model.w / m.model.h, w = Math.min(col * 0.98, unit * Math.sqrt(wide) * 1.05), k = w / m.model.w;
    m.body.scale.set(k, -k, k);
    m.x = at[i] ?? 0;
    // every second ribbon is a little longer
    m.len = (i % 2 ? 0.34 : 0.24) * H;
    const strip = unit * 0.21;
    m.bars.forEach((b, k) => { b.scale.setScalar(strip); b.position.set(0, -m.len + strip * (0.5 + k * 0.62), strip * 0.05); });
    m.strip.scale.set(strip, m.len, 1);
    m.loop.scale.setScalar(unit * 0.062); m.loop.position.set(0, -m.len - unit * 0.03, 0);
    m.turn.position.set(0, -m.len - unit * 0.075, 0);
    m.hang.position.set(m.x, 0, 0);
  });
}

function frame(now: number) {
  raf = 0;
  if (!active || lost || !medals.length || !W) return;
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  if (!born) born = now;
  lean += (px - lean) * (1 - Math.exp(-dt * 4));
  shine.position.set(Math.sin(now / 2600) * 900 + lean * 900, 500, 900);
  medals.forEach((m, i) => {
    // two pendulums: the ribbon swings on the rail, the medal swings on the ribbon
    m.va += (-34 * Math.sin(m.a) - 1.5 * m.va) * dt; m.a += m.va * dt;
    m.vb += (-70 * (m.b - m.a * 0.35) - 3 * m.vb) * dt; m.b += m.vb * dt;
    // they drop in one after the other the first time you see them
    if (now - born > i * 75) { m.vd += (-95 * m.drop - 11 * m.vd) * dt; m.drop += m.vd * dt; }
    const on = i === picked, near = i === over;
    m.big += ((on ? 1 : near ? 0.35 : 0) - m.big) * (1 - Math.exp(-dt * 7));
    m.spin += (0 - m.spin) * (1 - Math.exp(-dt * 3.2));
    m.yaw = Math.sin(now / 1900 + i * 1.7) * 0.2 + lean * 0.28 + m.spin;
    m.hang.rotation.z = m.a; m.hang.position.y = Math.max(0, m.drop) * (H * 1.1) + Math.min(0, m.drop) * H * 0.2;
    m.hang.position.z = m.big * 60; m.hang.rotation.x = 0;
    // coming closer must not push a medal at the end of the row towards the edge of the screen
    m.hang.position.x = camera.position.x + (m.x - camera.position.x) * (1 - m.hang.position.z / camera.position.z);
    m.turn.rotation.set(0.05 + Math.abs(m.a) * 0.2, m.yaw, m.b);
    m.turn.scale.setScalar(1 + m.big * 0.13);
  });
  renderer.render(scene, camera);
  if (!ready) { ready = true; postMessage({ on: true }); }
  raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf && active && !lost && medals.length) { last = performance.now(); raf = requestAnimationFrame(frame); } };

addEventListener('message', ({ data }: MessageEvent<ToMedals>) => {
  if ('canvas' in data) init(data.canvas, data.medals).catch(() => close()); // no 3D in this browser: the page keeps the flat logos
  else if ('w' in data) {
    W = data.w; H = data.h; col = data.col; at = data.at;
    if (renderer) { renderer.setPixelRatio(Math.min(data.ratio, 2)); renderer.setSize(W, H, false); }
    place();
  } else if ('slide' in data) camera.position.x = slide = -data.slide;
  else if ('active' in data) { active = data.active; wake(); }
  else if ('pick' in data) { if (data.pick !== picked) { picked = data.pick; const m = medals[picked]; if (m) { m.spin -= Math.PI * 2; m.va += picked % 2 ? 0.5 : -0.5; } } }
  else if ('hover' in data) { if (data.hover !== over) { over = data.hover; const m = medals[over]; if (m) m.va += (over % 2 ? 1 : -1) * 0.9; } }
  else if ('kick' in data) medals.forEach((m, i) => { m.va += data.kick * (i % 2 ? 1 : -1) * (0.7 + ((i * 37) % 10) / 16); });
  else px = data.px;
});
