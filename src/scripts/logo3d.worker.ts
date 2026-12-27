// The 3D side of the certificate logos. It runs in a worker, because setting up the graphics takes a few tenths of a
// second and the page must stay smooth while someone scrolls. scripts/logo3d.ts talks to it.
import {
  Box3, BufferAttribute, Color, DirectionalLight, ExtrudeGeometry, Group, Mesh,
  MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator, Scene, type ShapePath, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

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

let renderer: WebGLRenderer, canvas: OffscreenCanvas;
let name = '', ticket = 0, born = 0, raf = 0, active = false, lost = false, ready = false;
let driftTo = 0, drift = 0, px = 0, py = 0, rx = 0, ry = 0;
const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 0.1, 50), holder = new Group();
scene.add(holder);
const light = () => { ready = false; scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; };

function init(target: OffscreenCanvas) {
  canvas = target;
  renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace;
  light();
  scene.environmentIntensity = 0.5;
  const key = new DirectionalLight('#ffffff', 2.1);
  key.position.set(-3, 5, 6);
  scene.add(key);
  // a busy graphics card can take the canvas away: the page shows the flat logo until it comes back
  canvas.addEventListener('webglcontextlost', () => { lost = true; postMessage({ on: false }); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; light(); wake(); });
}

const cache = new Map<string, Promise<Group>>();
const load = (logo: string) => {
  let p = cache.get(logo);
  if (!p) {
    p = new SVGLoader().loadAsync(`/images/brands/${files[logo] ?? `${logo}.svg`}`).then(({ paths }) => build(paths));
    cache.set(logo, p);
  }
  return p;
};
const build = (paths: ShapePath[]) => {
  const inner = new Group();
  const box = new Box3();
  // first pass: the size of the whole logo decides how thick it gets
  const shapes = paths.map((path) => ({ path, list: path.toShapes() }));
  for (const { list } of shapes) for (const s of list) for (const q of s.getPoints(4)) box.expandByPoint(new Vector3(q.x, q.y, 0));
  const w = box.max.x - box.min.x, h = box.max.y - box.min.y, unit = Math.min(h, w * 0.42);
  // many thin parts (the IBM stripes) hide each other when they are too thick
  const depth = unit * (shapes.reduce((n, { list }) => n + list.length, 0) > 25 && w < h * 3 ? 0.13 : 0.28), bevel = unit * 0.014;
  shapes.forEach(({ path, list }, k) => {
    if (!list.length) return;
    const geo = new ExtrudeGeometry(list, { depth: depth + k * bevel * 0.2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelSegments: 2, curveSegments: 14 });
    const mat = new MeshPhysicalMaterial({ color: path.color, roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.25 });
    if (`#${path.color.getHexString(SRGBColorSpace)}` === RIBBON) {
      geo.computeBoundingBox();
      const b = geo.boundingBox!, pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new Color();
      for (let i = 0; i < pos.count; i++) {
        const t = Math.min(1, Math.max(0, ((pos.getX(i) - b.min.x) / (b.max.x - b.min.x)) * 0.6 + ((b.max.y - pos.getY(i)) / (b.max.y - b.min.y)) * 0.62 - 0.12));
        if (t < 0.6) c.lerpColors(ramp[0], ramp[1], t / 0.6); else c.lerpColors(ramp[1], ramp[2], (t - 0.6) / 0.4);
        c.toArray(col, i * 3);
      }
      geo.setAttribute('color', new BufferAttribute(col, 3));
      mat.color.set('#ffffff');
      mat.vertexColors = true;
    }
    inner.add(new Mesh(geo, mat));
  });
  // SVG counts downwards: flip it, centre it, and scale it to fill a 3 by 2 frame
  inner.position.set(-(box.min.x + w / 2), -(box.min.y + h / 2), -depth / 2);
  const g = new Group();
  const fit = Math.min(3 / w, 1.9 / h);
  g.scale.set(fit, -fit, fit);
  g.add(inner);
  return g;
};


function size(w: number, h: number, ratio: number) {
  if (!w || !h) return;
  renderer.setPixelRatio(Math.min(ratio, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // keep the whole logo in the frame, whatever the shape of the poster
  const half = Math.tan((camera.fov * Math.PI) / 360);
  camera.position.z = Math.max(1.28 / half, 1.86 / (half * camera.aspect));
  camera.updateProjectionMatrix();
}
const ease = (t: number) => 1 - Math.pow(1 - t, 4);
function frame(now: number) {
  raf = 0;
  if (!active || lost || !name) return;
  const t = Math.min(1, Math.max(0, (now - born) / 1500)), k = ease(t);
  drift += (driftTo - drift) * 0.08;
  rx += (py - rx) * 0.06; ry += (px - ry) * 0.06;
  // it swings in from the side, then keeps breathing slowly and leans towards the cursor
  holder.rotation.y = -0.46 - (1 - k) * 2.5 + Math.sin(now / 2100) * 0.13 + ry * 0.5 + drift * 0.9;
  holder.rotation.x = 0.16 + Math.sin(now / 2700) * 0.05 + rx * 0.3;
  holder.position.y = Math.sin(now / 1700) * 0.035 - (1 - k) * 0.5;
  holder.scale.setScalar(0.72 + 0.28 * k);
  renderer.render(scene, camera);
  if (!ready) { ready = true; postMessage({ on: true }); }
  raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf && active && !lost && name) raf = requestAnimationFrame(frame); };

export type ToStage =
  | { canvas: OffscreenCanvas }
  | { logo: string; w: number; h: number; ratio: number }
  | { w: number; h: number; ratio: number }
  | { active: boolean }
  | { drift: number }
  | { px: number; py: number };

addEventListener('message', ({ data }: MessageEvent<ToStage>) => {
  if ('canvas' in data) {
    // no 3D in this browser: stop here, the page keeps the flat logos
    try { init(data.canvas); } catch { close(); }
  }
  else if ('logo' in data) {
    const mine = ++ticket;
    ready = false;
    load(data.logo).then((model) => {
      if (mine !== ticket) return;
      size(data.w, data.h, data.ratio);
      // the same company twice in a row spins on instead of appearing again
      born = performance.now();
      if (data.logo !== name) { holder.clear(); holder.add(model); name = data.logo; }
      wake();
    }).catch(() => { /* the flat logo stays */ });
  } else if ('w' in data) size(data.w, data.h, data.ratio);
  else if ('active' in data) { active = data.active; wake(); }
  else if ('drift' in data) driftTo = data.drift;
  else { px = data.px; py = data.py; }
});
