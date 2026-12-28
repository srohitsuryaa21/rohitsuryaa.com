// What I use: the way from raw data to results, left to right, or top to bottom on an upright screen. The lines light up as the section passes, and data
// runs along them: grey while it is raw, orange once a model has read it.
import { choice, fit, inks, passage, upright } from './passage';

const rand = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

export function setupFlow() {
  const section = document.querySelector<HTMLElement>('.network'), canvas = section?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!section || !canvas || !ctx) return;
  const steps = Array.from(section.querySelectorAll<HTMLElement>('.net-step'));
  const size = fit(canvas, ctx), ink = inks(section), chosen = choice(steps), last = steps.length - 1;
  section.classList.add('is-live');

  interface Node { x: number; y: number; r: number }
  let nodes: Node[][] = [], lines = new Path2D(), down = false;
  /** a line from one tool to the next: four points, bending in the direction the data runs */
  const bend = (a: Node, b: Node) => {
    if (down) { const y0 = a.y + a.r + 15, y1 = b.y - b.r, m = (y0 + y1) / 2; return [a.x, y0, a.x, m, b.x, m, b.x, y1]; }
    const x0 = a.x + a.r, x1 = b.x - b.r, m = (x0 + x1) / 2; return [x0, a.y, m, a.y, m, b.y, x1, b.y];
  };
  const measure = () => {
    const box = canvas.getBoundingClientRect();
    down = upright();
    nodes = steps.map((s) => Array.from(s.querySelectorAll<HTMLElement>('.net-tile'), (t) => { const r = t.getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, r: r.width / 2 }; }));
    lines = new Path2D();
    for (let i = 0; i < last; i++) for (const a of nodes[i]) for (const b of nodes[i + 1]) {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = bend(a, b);
      lines.moveTo(x0, y0); lines.bezierCurveTo(x1, y1, x2, y2, x3, y3);
    }
  };
  new ResizeObserver(measure).observe(canvas);
  document.fonts.ready.then(measure);
  addEventListener('layoutchange', measure);

  let f = 0, active = -1;
  passage(section, last + 1, ({ p, dt, time, still }) => {
    if (!size.w || !nodes[0]?.length) return; // the plain list has no lines
    const pick = chosen(), q = Math.min(last, Math.max(0, p * (last + 1) - 0.5)), k = Math.min(last - 1, Math.floor(q));
    const goal = pick >= 0 ? pick : k + smooth((q - k - 0.2) / 0.6);
    f = still ? Math.round(goal) : f + (goal - f) * (1 - Math.exp(-dt * 5));
    const now = Math.round(f);
    if (now !== active) active = now;
    steps.forEach((s, i) => { s.classList.toggle('is-on', i <= f + 0.12); s.classList.toggle('is-now', i === active); });

    const i = Math.min(last - 1, Math.floor(f)), axis = down ? 'y' : 'x', front = nodes[i][0][axis] + (nodes[i + 1][0][axis] - nodes[i][0][axis]) * (f - i);
    ctx.clearRect(0, 0, size.w, size.h);
    ctx.lineWidth = 1; ctx.globalAlpha = 0.11; ctx.strokeStyle = ink.fg; ctx.stroke(lines);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, down ? size.w : front, down ? front : size.h); ctx.clip();
    ctx.globalAlpha = 0.42; ctx.strokeStyle = ink.accent; ctx.lineWidth = 1.2; ctx.stroke(lines);
    ctx.restore();
    if (still) { ctx.globalAlpha = 1; return; }
    for (let d = 0; d < 90; d++) {
      const run = time * (0.09 + 0.05 * rand(d, 1)) + rand(d, 2), lap = Math.floor(run), s = (run - lap) * last, g = Math.min(last - 1, Math.floor(s)), t = s - g;
      const at = (l: number) => nodes[l][Math.floor(rand(d + lap * 97, 10 + l) * nodes[l].length)];
      const c = bend(at(g), at(g + 1)), u = 1 - t, on = (k: number) => u * u * u * c[k] + 3 * u * u * t * c[k + 2] + 3 * u * t * t * c[k + 4] + t * t * t * c[k + 6];
      const x = on(0), y = on(1), gone = front - (down ? y : x);
      if (gone < 0) continue;
      ctx.globalAlpha = Math.min(1, t * 8, u * 8, gone / 24); ctx.fillStyle = g < 2 ? ink.fg : ink.accent;
      ctx.beginPath(); ctx.arc(x, y, g < 2 ? 1.8 + rand(d, 3) * 1.2 : 2.6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, 0.55, -0.05);
}
