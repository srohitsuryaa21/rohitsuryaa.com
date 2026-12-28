// The dots of the work section, drawn by the graphics card. Every dot knows its place in three shapes: the step of the
// story before, the step now, and the next project. The card moves it between them, so a change costs the page nothing.
import type { Shape } from './dots';

const vertex = `
attribute vec4 a, b, c, r;
uniform float t, go, time, dpr, size; uniform vec2 res, mid, look; uniform vec3 pa, pb, pc, mouse, ink, ca, cc;
varying vec4 col;
vec3 place(vec4 p, vec3 pivot) {
  float m = floor(p.w + .001); vec3 q = p.xyz;
  if (m == 1.) { float s = sin(-time * .8), c = cos(-time * .8); vec2 d = q.xy - pivot.xy; q.xy = pivot.xy + vec2(d.x * c - d.y * s, d.x * s + d.y * c); }
  else if (m == 2.) q.x += sin(time * .7) * pivot.z;
  else if (m == 3.) q.y += sin(q.x * 5. - time * 1.6) * .022 + sin(q.z * 7. + time * 1.1) * .018;
  else if (m == 4.) q.x = mod(q.x + 1.4 + time * .42, 2.8) - 1.4;
  else if (m == 5.) { float k = q.x < 0. ? -1. : 1., s = sin(time * 3.4), c = cos(time * 3.4); vec2 o = vec2(k * pivot.x, pivot.y), d = q.xy - o; q.xy = o + vec2(d.x * c - d.y * s, d.x * s + d.y * c); }
  else if (m == 6.) { q.x = mod(q.x + 1.4 + time * .55, 2.8) - 1.4; float u = abs(q.x) / 1.4; q.y -= pivot.z * u * (2. - u); }
  else if (m == 7.) { float s = sin(time * pivot.z), c = cos(time * pivot.z); q.xz = vec2(pivot.x + (q.x - pivot.x) * c + q.z * s, q.z * c - (q.x - pivot.x) * s); }
  else if (m == 8.) { float k = max(0., q.y - pivot.y); q.x += sin(time * 1.1 + q.z * 2.) * k * k * .1; q.z += sin(time * .8 + 1.) * k * k * .05; }
  return q;
}
void main() {
  // every dot leaves a little earlier or later than the others, and takes a detour
  float e = smoothstep(0., 1., clamp(t * 1.55 - r.x * .55, 0., 1.)), g = smoothstep(0., 1., clamp(go * 1.55 - r.x * .55, 0., 1.)), away = max(sin(e * 3.14159) * .42, sin(g * 3.14159));
  vec3 p = mix(mix(place(a, pa), place(b, pb), e), place(c, pc), g);
  p += (r.yzw * 2. - 1.) * away * vec3(1.05, .7, .8);
  float sy = sin(look.x), cy = cos(look.x), sx = sin(look.y), cx = cos(look.y);
  p = vec3(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  p = vec3(p.x, p.y * cx - p.z * sx, p.z * cx + p.y * sx);
  float s = 4.2 / (4.2 - p.z);
  vec2 at = mid + vec2(p.x, -p.y) * s * size, d = at - mouse.xy;
  // the dots make room for the cursor
  float near = exp(-dot(d, d) / 5200.) * mouse.z;
  at += normalize(d + .001) * near * (16. + 26. * r.y);
  gl_Position = vec4(at.x / res.x * 2. - 1., 1. - at.y / res.y * 2., 0., 1.);
  gl_PointSize = (1.25 + r.w * 1.35) * s * dpr * clamp(size / 260., .8, 1.4);
  float tone = mix(mix(fract(a.w + .001), fract(b.w + .001), e), fract(c.w + .001), g) / .9;
  col = vec4(mix(ink, mix(ca, cc, g), clamp(tone, 0., 1.)), clamp(.5 + p.z * .42, .2, 1.) * (1. - away * .35));
}`;
const fragment = `
precision mediump float; varying vec4 col;
void main() { float d = length(gl_PointCoord - .5); float k = col.a * smoothstep(.5, .32, d); gl_FragColor = vec4(col.rgb * k, k); }`;

const rgb = (css: string): [number, number, number] => {
  const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
  c.fillStyle = css; c.fillRect(0, 0, 1, 1);
  const d = c.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
};

export interface Slot { buf: WebGLBuffer; view: Shape }
export interface View {
  /** the step of the story before and now, and how far the dots are between them */ from: Slot; to: Slot; t: number;
  /** the project next to this one, and how far the dots are on their way there */ next: Slot; go: number;
  /** the number of the two projects */ home: number; other: number;
  time: number; mid: [number, number]; size: number; yaw: number; tilt: number; mouse: [number, number, number];
}

/** Returns null when the browser has no WebGL. */
export function createCloud(canvas: HTMLCanvasElement, dots: number, lost: () => void) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  canvas.addEventListener('webglcontextlost', lost);
  const at = Object.fromEntries(['a', 'b', 'c', 'r'].map((k) => [k, gl.getAttribLocation(program, k)]));
  const u = Object.fromEntries(['t', 'go', 'time', 'dpr', 'size', 'res', 'mid', 'look', 'pa', 'pb', 'pc', 'mouse', 'ink', 'ca', 'cc'].map((k) => [k, gl.getUniformLocation(program, k)]));
  const bind = (loc: number, buf: WebGLBuffer) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0); };
  const upload = (data: Float32Array) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  bind(at.r, upload(Float32Array.from({ length: dots * 4 }, Math.random)));
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let ink = [1, 1, 1], colours: [number, number, number][] = [], w = 0, h = 0, dpr = 1;
  const bound: (Slot | undefined)[] = [];
  return {
    load: (shape: Shape): Slot => ({ buf: upload(shape.dots), view: shape }),
    free(slot: Slot) { gl.deleteBuffer(slot.buf); },
    paint(fg: string, of: string[]) { ink = rgb(fg); colours = of.map(rgb); },
    resize(width: number, height: number) {
      w = width; h = height; dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    clear() { gl.clear(gl.COLOR_BUFFER_BIT); },
    draw({ from, to, t, next, go, home, other, time, mid, size, yaw, tilt, mouse }: View) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!w) return;
      [from, to, next].forEach((slot, k) => { if (bound[k] !== slot) { bound[k] = slot; bind(at['abc'[k]], slot.buf); } });
      const ease = (x: number) => x * x * (3 - 2 * x), s = ease(t), g = ease(go);
      const mix = (of: (v: Shape) => number) => { const now = of(from.view) + (of(to.view) - of(from.view)) * s; return now + (of(next.view) - now) * g; };
      const full = size * mix((v) => v.fit[0]), up = full * mix((v) => v.fit[1]);
      gl.uniform1f(u.t, t); gl.uniform1f(u.go, go); gl.uniform1f(u.time, time); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.size, full);
      gl.uniform2f(u.res, w, h); gl.uniform2f(u.mid, mid[0], mid[1] - up);
      gl.uniform2f(u.look, mix((v) => v.yaw) + yaw, mix((v) => v.pitch) + tilt);
      gl.uniform3fv(u.pa, from.view.pivot); gl.uniform3fv(u.pb, to.view.pivot); gl.uniform3fv(u.pc, next.view.pivot); gl.uniform3fv(u.mouse, mouse);
      gl.uniform3fv(u.ink, ink); gl.uniform3fv(u.ca, colours[home]); gl.uniform3fv(u.cc, colours[other]);
      gl.drawArrays(gl.POINTS, 0, dots);
    },
  };
}
