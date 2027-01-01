// The opening: raw data as a landscape of dots you fly over. Scrolling lets every dot fall onto one clean curve
// ("Signal found"). The cursor lifts a small hill. The AI's globe is made of the same rows of dots: it rises out of the ground,
// sends a ripple over the land when it speaks and becomes an arrow when you point at its button. All the movement is worked out on the graphics card, so it costs
// the page almost nothing. Returns null where that is not possible; the flat dot field (field.ts) is used then.

const COLS = 124, ROWS = 50;
const RINGS = 11, AROUND = 18;

const VERTEX = `#version 300 es
precision highp float;
in vec2 a;                    // x: column 0..1, y: row 0..1
in vec4 g;                    // dots of the globe: angle down, angle around, place in the arrow. Ground: x below 0
uniform vec3 uGlobe;          // centre in clip space, radius in heights
uniform float uForm, uArrow, uTurn, uSpeak, uRing, uHorizon;
uniform vec2 uRes;            // canvas size in CSS pixels
uniform float uTime, uSettle, uRise, uDpr, uPtrOn;
uniform vec2 uPtr;            // cursor in clip space
uniform vec4 uQuiet;          // a box around the small text, in clip space, where the dots step back
out float vHeat, vAlpha;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// ridges: big slow shapes, sharper ones on top, and a little scatter like real measurements
float ground(vec2 p) {
  float big = 1. - abs(noise(p * .34) * 2. - 1.);
  float mid = 1. - abs(noise(p * .9 + 7.) * 2. - 1.);
  return big * big * 2.9 + mid * 1.1 * big + noise(p * 2.7) * .16;
}
void main() {
  float aspect = uRes.x / uRes.y, spacing = .27;
  float fly = uTime * .22, slide = mod(fly, spacing);
  float z = 1.25 + a.y * float(${ROWS}) * spacing - slide;
  float x = (a.x - .5) * float(${COLS}) * spacing;
  vec2 cell = vec2(x, z + fly);
  float near = smoothstep(1.3, 4.6, z), side = mix(.22, 1., smoothstep(-.3, .6, x / z));
  float h = ground(cell) * near * side * uRise;

  // a camera a little above the ground; the horizon lies in the gap under the headline
  float cam = 1.15, zoom = 1.45, horizon = uHorizon;
  float loose0 = 1. - uSettle;
  vec2 land = vec2(zoom * x / (z * aspect), horizon + zoom * (h - cam) / z);
  float d = length((land - uPtr) * vec2(aspect, 1.));
  float touch = exp(-d * d / .055) * uPtrOn * (1. - uSettle) * (1. - uArrow);
  land.y += touch * .2;
  float knee = horizon + .14;
  land.y = land.y > knee ? knee + .66 * (1. - exp((knee - land.y) / .66)) : land.y;      // the highest hills stay below the menu

  // the globe warms the ground around it, and what it says runs over the land as a ring
  float reach = length((land - uGlobe.xy) * vec2(aspect, 1.));
  float ring = exp(-pow((reach - uRing * 1.5) / .12, 2.)) * smoothstep(0., .12, uRing) * smoothstep(1.7, .5, uRing) * uForm * loose0;
  float glow = (exp(-pow(reach / (uGlobe.z * 2.3), 2.)) * .8 + ring * 1.1) * uForm * loose0;
  land.y += ring * .05;

  // the curve all dots end up on
  float r = hash(a * 91.7), u = clamp(a.x + (r - .5) / float(${COLS}), 0., 1.);
  float wave = .70 - .22 * u + .05 * sin(u * 5.5 + uTime * .5);
  float loose = 1. - uSettle;
  vec2 line = vec2((u * 2. - 1.) * 1.03, 1. - 2. * (wave + (hash(a * 13.3) - .5) * (.004 + .3 * loose * loose)));
  float k = smoothstep(0., 1., clamp(uSettle * 1.7 - r * .7, 0., 1.));

  gl_Position = vec4(mix(land, line, k), 0., 1.);
  float fog = mix(1., .5, smoothstep(6., 14., z)) * smoothstep(14.7, 13.2, z) * smoothstep(1.25, 1.9, z);
  vHeat = clamp(max(smoothstep(.25, 1.5, h), max(max(touch, glow), k)), 0., 1.);
  vec2 q = clamp(gl_Position.xy, uQuiet.xy, uQuiet.zw);
  float quiet = smoothstep(.0, .12, length((gl_Position.xy - q) * vec2(aspect, 1.)));
  vAlpha = mix(fog * mix(.34, 1., vHeat), .85, k) * mix(.12, 1., max(quiet, k * .4));
  vAlpha *= mix(smoothstep(-1., -.66, gl_Position.y), 1., k);      // the ground fades out towards the bottom edge
  vAlpha *= mix(1., max(smoothstep(1., 1.3, reach / uGlobe.z), k), uForm);      // nothing shows through the globe
  gl_PointSize = uDpr * mix(clamp(24. / z, 2.3, 8.5) * mix(.72, 1.18, vHeat) * (1. + touch * .5), 2.8, k);

  if (g.x >= 0.) {
    float lon = g.y + uTurn;
    vec3 own = vec3(sin(g.x) * cos(g.y), cos(g.x), sin(g.x) * sin(g.y));
    float hill = noise(own.xy * 1.9 + own.zz * 1.4 + 11. + uTime * .12);
    float size = 1. + (hill - .5) * .26 + uSpeak * .09 * sin(g.x * 5. - uTime * 9.);
    vec3 s = vec3(sin(g.x) * cos(lon), cos(g.x), sin(g.x) * sin(lon)) * size;
    s.yz = mat2(.93, .37, -.37, .93) * s.yz;      // leaning towards the viewer, so the rings open up
    float front = clamp(s.z * .5 + .5, 0., 1.);
    float there = smoothstep(0., 1., clamp(uForm * 1.8 - r * .8, 0., 1.));
    vec2 place = uGlobe.xy + mix(s.xy, g.zw, uArrow) * uGlobe.z / vec2(aspect, 1.);
    gl_Position = vec4(mix(mix(land, place, there), line, k), 0., 1.);
    vHeat = max(max(smoothstep(.05, .5, front * .6 + hill * .4), uArrow), k);
    vAlpha = mix(mix(.14, 1., smoothstep(.1, .75, front)), 1., uArrow) * there;
    vAlpha = mix(vAlpha, .85, k);
    float px = uGlobe.z * uRes.y * .5;
    gl_PointSize = uDpr * mix(mix(mix(.05, .125, front) * (.75 + hill * .5), .13, uArrow) * px, 2.8, k);
  }
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in float vHeat, vAlpha;
uniform vec3 uCool, uHot;
uniform float uLine;          // 0 while the dots are drawn, else the strength of the ridge lines
out vec4 color;
void main() {
  float r = length(gl_PointCoord - .5), a = vAlpha * (uLine > 0. ? uLine * (.35 + vHeat) : smoothstep(.5, .4, r));
  color = vec4(mix(uCool, uHot, vHeat) * a, a);
}`;

export function createLandscape(canvas: HTMLCanvasElement, { animate }: { animate: boolean }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const names = ['uRes', 'uTime', 'uSettle', 'uRise', 'uDpr', 'uPtr', 'uPtrOn', 'uQuiet', 'uCool', 'uHot', 'uLine', 'uGlobe', 'uForm', 'uArrow', 'uTurn', 'uSpeak', 'uRing', 'uHorizon'] as const;
  let u = {} as Record<(typeof names)[number], WebGLUniformLocation | null>;

  let ground: WebGLVertexArrayObject | null = null, ball: WebGLVertexArrayObject | null = null;

  const build = () => {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(program, n)])) as typeof u;
    const grid = new Float32Array(COLS * ROWS * 2);
    for (let j = 0, i = 0; j < ROWS; j++) for (let c = 0; c < COLS; c++) { grid[i++] = c / (COLS - 1); grid[i++] = j / (ROWS - 1); }
    ground = gl.createVertexArray(); gl.bindVertexArray(ground);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, grid, gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    // each row of dots is also one thin line, like a stack of measured series
    const rows = new Uint16Array((COLS - 1) * ROWS * 2);
    for (let j = 0, i = 0; j < ROWS; j++) for (let c = 0; c < COLS - 1; c++) { rows[i++] = j * COLS + c; rows[i++] = j * COLS + c + 1; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, rows, gl.STATIC_DRAW);
    // the globe: rings of dots, each joined to the next like the rows of the ground. Home is a patch of ground at the front.
    const dots = new Float32Array(RINGS * AROUND * 6), rings = new Uint16Array(RINGS * AROUND * 2);
    for (let i = 0; i < RINGS * AROUND; i++) {
      const ring = Math.floor(i / AROUND), at = i % AROUND, arm = i % 6, t = Math.floor(i / 6) / (RINGS * AROUND / 6 - 1);
      const arrow = arm < 4 ? [-.8 + (t + arm * .0075) * 1.56, 0] : [.8 - t * .62, (arm === 4 ? 1 : -1) * t * .62];
      dots.set([.4 + .12 * ((i * .618) % 1), .05 + .16 * ((i * .381) % 1), (ring + .5) / RINGS * Math.PI, (at + (ring % 2) * .5) / AROUND * Math.PI * 2, arrow[0], arrow[1]], i * 6);
      rings.set([i, ring * AROUND + (at + 1) % AROUND], i * 2);
    }
    const bend = gl.getAttribLocation(program, 'g');
    gl.vertexAttrib4f(bend, -1, 0, 0, 0);
    ball = gl.createVertexArray(); gl.bindVertexArray(ball);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(bend); gl.vertexAttribPointer(bend, 4, gl.FLOAT, false, 24, 8);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, rings, gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  };
  if (!build()) return null;

  let w = 1, h = 1, dpr = 1, time = 20, last = 0, raf = 0, running = false, visible = true;
  let settle = 0, rise = animate ? 0 : 1, riseTo = rise, on = 0, onTo = 0;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let quiet: [number, number, number, number] = [9, 9, 9, 9];
  const host = canvas.parentElement ?? canvas;
  // the globe stands where the button keeps its place free
  const bar = host.querySelector<HTMLElement>('.ask-bar'), spot = bar?.querySelector<HTMLElement>('.ask-orb'), question = bar?.querySelector('.ask-q');
  if (spot) spot.dataset.scene = '';
  let horizon = -.1;
  let globe: [number, number, number] = [0, 0, .001], form = animate ? 0 : 1, arrow = 0, arrowTo = 0, speak = 0, ring = 9, said = false;

  const draw = () => {
    const light = document.documentElement.dataset.theme === 'light';
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uSettle, settle);
    gl.uniform1f(u.uRise, 1 - Math.pow(1 - rise, 3));
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform2f(u.uPtr, ptr.x, ptr.y);
    gl.uniform1f(u.uPtrOn, on);
    gl.uniform4f(u.uQuiet, ...quiet);
    if (light) { gl.uniform3f(u.uCool, 0.05, 0.05, 0.047); gl.uniform3f(u.uHot, 0.9, 0.26, 0.06); }
    else { gl.uniform3f(u.uCool, 0.925, 0.91, 0.875); gl.uniform3f(u.uHot, 1, 0.3, 0.12); }
    gl.uniform3f(u.uGlobe, ...globe);
    gl.uniform1f(u.uForm, form);
    gl.uniform1f(u.uArrow, arrow * arrow * (3 - 2 * arrow));
    gl.uniform1f(u.uTurn, time * .35);
    gl.uniform1f(u.uSpeak, speak);
    gl.uniform1f(u.uRing, ring);
    gl.uniform1f(u.uHorizon, horizon);
    gl.bindVertexArray(ground);
    // the lines let go as soon as the dots start to travel to the curve
    const line = 0.34 * Math.max(0, 1 - settle * 7);
    if (line > 0) { gl.uniform1f(u.uLine, line); gl.drawElements(gl.LINES, (COLS - 1) * ROWS * 2, gl.UNSIGNED_SHORT, 0); }
    gl.uniform1f(u.uLine, 0);
    gl.drawArrays(gl.POINTS, 0, COLS * ROWS);
    if (!spot || !form) return;
    gl.bindVertexArray(ball);
    const wire = .7 * Math.max(0, form * 3 - 2) * (1 - arrow) * Math.max(0, 1 - settle * 7);
    if (wire > 0) { gl.uniform1f(u.uLine, wire); gl.drawElements(gl.LINES, RINGS * AROUND * 2, gl.UNSIGNED_SHORT, 0); }
    gl.uniform1f(u.uLine, 0);
    gl.drawArrays(gl.POINTS, 0, RINGS * AROUND);
  };
  const measure = () => {
    const box = canvas.getBoundingClientRect(), x = (v: number) => ((v - box.left) / w) * 2 - 1, y = (v: number) => 1 - ((v - box.top) / h) * 2;
    const words = host.querySelector('.ask-line')?.getBoundingClientRect(), o = spot?.getBoundingClientRect(), title = host.querySelector('.hero-title')?.getBoundingClientRect();
    if (words) quiet = [x(words.left), y(words.bottom), x(words.right), y(words.top)];
    if (o && title) horizon = Math.min(.06, Math.max(-.32, y((title.bottom + o.top) / 2) + .05));
    if (o) globe = [x((o.left + o.right) / 2), y((o.top + o.bottom) / 2), (o.height / h) * .9];
  };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth || 1; h = canvas.clientHeight || 1;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    measure();
    draw();
  };
  const loop = (now: number) => {
    raf = 0;
    if (!running) return;
    // the same speed on every screen, and no jump after a pause
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016), ease = 1 - Math.exp(-dt * 6);
    last = now;
    time += dt;
    rise = riseTo ? Math.min(1, rise + dt / 2.2) : 0;
    on += (onTo - on) * ease;
    ptr.x += (ptr.tx - ptr.x) * ease; ptr.y += (ptr.ty - ptr.y) * ease;
    if (rise > .2) form = Math.min(1, form + dt / 1.5);
    arrow += Math.sign(arrowTo - arrow) * Math.min(Math.abs(arrowTo - arrow), dt * 2.6);
    const talking = !!question?.classList.contains('is-typing');
    if (talking && !said && form === 1) ring = 0;
    said = talking; ring += dt;
    speak += ((talking ? 1 : 0) - speak) * ease;
    draw();
    raf = requestAnimationFrame(loop);
  };
  const setRunning = () => {
    running = animate && visible && !document.hidden && !gl.isContextLost();
    if (running && !raf) { last = 0; raf = requestAnimationFrame(loop); }
  };

  const point = (to: number) => { arrowTo = to; if (!animate) { arrow = to; draw(); } };
  bar?.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') point(1); });
  bar?.addEventListener('pointerleave', () => point(0));
  bar?.addEventListener('focus', () => point(bar.matches(':focus-visible') ? 1 : 0));
  bar?.addEventListener('blur', () => point(0));
  // a longer question can push things around
  if (bar) new ResizeObserver(() => { measure(); if (!running) draw(); }).observe(bar);
  new ResizeObserver(size).observe(canvas);
  document.fonts?.ready.then(size);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; setRunning(); }).observe(canvas);
  document.addEventListener('visibilitychange', setRunning);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); running = false; });
  canvas.addEventListener('webglcontextrestored', () => { if (build()) { size(); setRunning(); } });
  new MutationObserver(() => { if (!running) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  host.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.tx = ((e.clientX - r.left) / r.width) * 2 - 1; ptr.ty = 1 - ((e.clientY - r.top) / r.height) * 2;
    if (!onTo) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
    onTo = 1;
  }, { passive: true });
  host.addEventListener('pointerleave', () => { onTo = 0; });
  size();
  setRunning();

  return {
    setProgress(p: number) { settle = Math.min(1, Math.max(0, p)); if (!running) draw(); },
    /** the hills grow out of the plain */
    // measured again once the text has settled, so the dots keep clear of where it really is
    enter() { riseTo = 1; setTimeout(size, 1700); },
  };
}
