// "Two lights": a slow moving field of electric blue and orange, with contour lines like a map of the data.
// Blue marks the data, orange the answer. Every <canvas data-light="hero | page | numbers | fill"> gets one.
//   hero     rises from the lower right and fades out, so the headline keeps its plain background
//   page     is the same on a case study, kept further right because its titles are longer
//   numbers  is blended with the text under it, so only the digits take the colour
//   fill     covers its parent with the bright half of the scale, for dark text on top
// WebGL without dependencies. It draws only while on screen, at 30 frames a second and a reduced size.
// Without WebGL nothing changes: the parent never gets its `lit` class and keeps its plain colours.

type RGB = [number, number, number];
type Kind = 'hero' | 'page' | 'numbers' | 'fill';

const orange: RGB = [1, 0.302, 0.122];
const dark: RGB[] = [[0.051, 0.051, 0.047], [0.03, 0.07, 0.36], [0.12, 0.27, 1], [0.45, 0.62, 1], [1, 0.72, 0.58], orange, [1, 0.55, 0.3]];
const paleHero: RGB[] = [[0.965, 0.957, 0.937], [0.8, 0.86, 1], [0.52, 0.66, 1], [0.32, 0.47, 1], [1, 0.72, 0.58], orange, [1, 0.6, 0.36]];
const palettes: Record<'dark' | 'light', Record<Kind, RGB[]>> = {
  dark: { hero: dark, page: dark, numbers: dark, fill: dark },
  light: {
    hero: paleHero, page: paleHero,
    // deep enough to read on white, and never brighter than the page
    numbers: [[0.1, 0.18, 0.7], [0.1, 0.18, 0.7], [0.12, 0.24, 0.88], [0.22, 0.34, 0.92], [0.88, 0.27, 0.12], [0.9, 0.26, 0.06], [0.93, 0.36, 0.1]],
    fill: dark,
  },
};
const range: Record<Kind, [number, number, number]> = { hero: [0, 0.86, 1.1], page: [0, 0.86, 1.1], numbers: [0.42, 1, 0.8], fill: [0.46, 0.9, 0.95] };

const vertex = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}';
const fragment = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 r, m;
uniform float t, lo, hi, scale, hero;
uniform vec3 clear;
uniform vec3 c[7];
float hash(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y); }
float fbm(vec2 p){ float a = .55, s = 0.; for (int i = 0; i < 4; i++) { s += a*noise(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .42; } return s; }
vec3 ramp(float x){ x = clamp(x, 0., .9999)*6.; int i = int(x); return mix(c[i], c[i+1], smoothstep(0., 1., fract(x))); }
void main(){
  vec2 u = gl_FragCoord.xy/r, p = gl_FragCoord.xy/r.y*scale + 40.;
  vec2 q = vec2(fbm(p + t*.05), fbm(p + vec2(5.2,1.3) - t*.04));
  vec2 w = vec2(fbm(p + 2.6*q + vec2(1.7,9.2) + t*.07), fbm(p + 2.6*q + vec2(8.3,2.8) - t*.06));
  float v = hero > .5 ? smoothstep(.22, .82, fbm(p + 2.4*w)) : smoothstep(.36, .92, fbm(p + 2.4*w)), a = 1.;
  float d = length((u - m)*vec2(r.x/r.y, 1.)); v += .22*exp(-d*d*9.); // warmer near the pointer
  if (hero > .5) {
    float from = hero > 1.5 ? mix(.52, clear.x, smoothstep(clear.y - .16, clear.y, u.y)*(1. - smoothstep(clear.z, clear.z + .16, u.y))) : clear.x;
    float s = smoothstep(from, max(1.05, from*.4 + .84), u.x + .18*(w.x-.5))*smoothstep(1.12, .1, u.y + .35*(w.y-.5));
    if (hero < 1.5) s = max(s, .75*smoothstep(.26, -.05, u.y + .14*(w.x-.5))*smoothstep(.05, .7, u.x));
    v = (v*.55 + s*.62)*smoothstep(.02, .55, s); a = smoothstep(0., .3, v);
  }
  v = mix(lo, hi, clamp(v, 0., 1.));
  float k = v*14., e = abs(fract(k) - .5)/max(fwidth(k), 1e-4);
  vec3 col = ramp(v)*mix(.84, 1., smoothstep(0., 1.3, e));
  if (scale != .8) col += (hash(gl_FragCoord.xy + fract(t)*97.) - .5)*.03;
  o = vec4(clamp(col, 0., 1.)*a, a);
}`;

const root = document.documentElement;
const theme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pointer = { x: innerWidth * 0.8, y: innerHeight * 0.6 };
const lights = new Set<{ on: boolean; draw: (t: number) => void; recolour: () => void }>();
let raf = 0, last = 0;

const loop = (ms: number) => {
  raf = 0;
  const active = [...lights].filter((l) => l.on);
  if (!active.length || document.hidden) return;
  if (ms - last > 31) { last = ms; active.forEach((l) => l.draw(ms / 1000)); }
  raf = requestAnimationFrame(loop);
};
const wake = () => { if (!still && !raf) raf = requestAnimationFrame(loop); };

/** Lights one canvas. `seed` moves the field, so no two pages start from the same picture. */
function light(canvas: HTMLCanvasElement, kind: Kind, seed = 0) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'p');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error('[lights]', gl.getProgramInfoLog(program)); return; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const time = at('t'), size = at('r'), mouse = at('m'), colours = at('c'), clear = at('clear');
  const [lo, hi, scale] = range[kind];
  gl.uniform1f(at('lo'), lo); gl.uniform1f(at('hi'), hi); gl.uniform1f(at('scale'), scale); gl.uniform1f(at('hero'), kind === 'hero' ? 1 : kind === 'page' ? 2 : 0);

  // on a case study the light keeps clear of the title, however long that is in either language:
  // beside it the field starts at its right edge, above and below it comes further in
  const title = kind === 'page' ? canvas.parentElement?.querySelector('h1') : null;
  const measure = (b: DOMRect) => {
    if (!title) { gl.uniform3f(clear, 0.34, 2, 3); return; }
    const range = document.createRange();
    range.selectNodeContents(title);
    const lines = [...range.getClientRects()];
    const right = Math.max(...lines.map((r) => r.right));
    gl.uniform3f(clear, Math.min(0.9, Math.max(0.52, (right - b.left) / b.width)), 1 - (Math.max(...lines.map((r) => r.bottom)) - b.top) / b.height, 1 - (Math.min(...lines.map((r) => r.top)) - b.top) / b.height);
  };

  const eased = { x: 0.8, y: 0.3 };
  const it = {
    on: false,
    recolour() { gl.uniform3fv(colours, palettes[theme()][kind].flat()); },
    draw(t: number) {
      const b = canvas.getBoundingClientRect();
      if (b.width < 2 || b.height < 2) return;
      // big screens get a coarser field: it is soft anyway, and this keeps weak graphics chips cool
      const k = Math.min(0.75, Math.sqrt(650_000 / (b.width * b.height)));
      const w = Math.round(b.width * k), h = Math.round(b.height * k);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(size, w, h); measure(b); }
      eased.x += ((pointer.x - b.left) / b.width - eased.x) * 0.09;
      eased.y += (1 - (pointer.y - b.top) / b.height - eased.y) * 0.09;
      gl.uniform2f(mouse, eased.x, eased.y);
      gl.uniform1f(time, t + 20 + seed * 37);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
  it.recolour();
  lights.add(it);
  if (title) document.fonts.ready.then(() => { canvas.width = 1; if (still) it.draw(0); });
  canvas.parentElement?.classList.add('lit');
  canvas.addEventListener('webglcontextlost', () => { lights.delete(it); canvas.parentElement?.classList.remove('lit'); canvas.remove(); });
  new IntersectionObserver(([e]) => { it.on = e.isIntersecting; if (still) it.draw(0); else wake(); }).observe(canvas);
  if (still) new ResizeObserver(() => it.draw(0)).observe(canvas);
}

/** The open certificate glows. Two canvases take turns, so one can fade out while the next fades in. */
function lightShelf(shelf: HTMLElement) {
  const pair = [0, 1].map(() => Object.assign(document.createElement('canvas'), { className: 'light-field' }));
  let turn = 0, lit = 0;
  const show = (item: HTMLDetailsElement) => {
    const spine = item.closest<HTMLElement>('.spine');
    if (!spine || spine.querySelector('.light-field.is-on')) return;
    pair[turn].classList.remove('is-on');
    turn = 1 - turn;
    const canvas = pair[turn];
    canvas.classList.remove('is-on');
    spine.prepend(canvas);
    if (lit < 2 && !canvas.dataset.ready) { canvas.dataset.ready = '1'; lit++; light(canvas, 'fill', turn); spine.classList.remove('lit'); }
    requestAnimationFrame(() => canvas.classList.add('is-on'));
  };
  const items = [...shelf.querySelectorAll('details')];
  items.forEach((d) => d.addEventListener('toggle', () => { if (d.open) show(d); }));
  const first = items.find((d) => d.open);
  if (first) show(first);
}

export function setupLights() {
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(() => lights.forEach((l) => { l.recolour(); if (still) l.draw(0); })).observe(root, { attributeFilter: ['data-theme'] });
  // each field is set up shortly before it comes into view, so the first screen stays fast
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    if (e.target instanceof HTMLCanvasElement) light(e.target, e.target.dataset.light as Kind, Number(e.target.dataset.seed ?? 0));
    else lightShelf(e.target as HTMLElement);
  }), { rootMargin: '60% 0px' });
  document.querySelectorAll('canvas[data-light], .shelf').forEach((el) => io.observe(el));
}
