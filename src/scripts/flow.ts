// What I use: the way from raw data to results, left to right. The lines light up as the section passes, and data
// runs along them: grey while it is raw, orange once a model has read it.
// On an upright screen the steps are rows that open one after the other, and the data falls down a rail beside them.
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
  const names = steps.map((s) => s.querySelector<HTMLElement>('.net-name')!);
  /** a line from one tool to the next: four points, bending in the direction the data runs */
  const bend = (a: Node, b: Node) => {
    const x0 = a.x + a.r, x1 = b.x - b.r, m = (x0 + x1) / 2; return [x0, a.y, m, a.y, m, b.y, x1, b.y];
  };
  const measure = () => {
    const box = canvas.getBoundingClientRect();
    down = upright();
    if (down) return; // the rows move while they open: their places are read in every frame
    nodes = steps.map((s) => Array.from(s.querySelectorAll<HTMLElement>('.net-node .net-tile'), (t) => { const r = t.getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, r: r.width / 2 }; }));
    lines = new Path2D();
    for (let i = 0; i < last; i++) for (const a of nodes[i]) for (const b of nodes[i + 1]) {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = bend(a, b);
      lines.moveTo(x0, y0); lines.bezierCurveTo(x1, y1, x2, y2, x3, y3);
    }
  };
  new ResizeObserver(measure).observe(canvas);
  document.fonts.ready.then(measure);
  addEventListener('layoutchange', measure);

  /** the rail: scattered grey dots at the top, one tidy orange line from the model on */
  const rail = (ys: number[], time: number) => {
    const x = 8, i = Math.min(last - 1, Math.floor(f)), front = ys[i] + (ys[i + 1] - ys[i]) * (f - i), tidy = ys[2];
    ctx.clearRect(0, 0, size.w, size.h);
    ctx.lineWidth = 1.5; ctx.globalAlpha = 0.16; ctx.strokeStyle = ink.fg;
    ctx.beginPath(); ctx.moveTo(x, ys[0]); ctx.lineTo(x, ys[last]); ctx.stroke();
    ctx.globalAlpha = 0.7; ctx.strokeStyle = ink.accent;
    ctx.beginPath(); ctx.moveTo(x, ys[0]); ctx.lineTo(x, front); ctx.stroke();
    for (let d = 0; d < 34; d++) {
      const run = time * (0.07 + 0.05 * rand(d, 1)) + rand(d, 2), t = run - Math.floor(run), y = ys[0] + (ys[last] - ys[0]) * t;
      if (y > front) continue;
      const loose = Math.min(1, Math.max(0, (tidy - y) / Math.max(1, tidy - ys[0]))), clean = y >= tidy;
      ctx.globalAlpha = Math.min(1, t * 20, (front - y) / 14); ctx.fillStyle = clean ? ink.accent : ink.fg;
      ctx.beginPath(); ctx.arc(x + Math.sin(time * 1.3 + d * 2.4) * 6 * loose, y, clean ? 2.2 : 1.6, 0, 7); ctx.fill();
    }
    ys.forEach((y, s) => {
      const on = s <= f + 0.12, now = s === active;
      ctx.globalAlpha = 1; ctx.fillStyle = on ? ink.accent : ink.dim;
      ctx.beginPath(); ctx.arc(x, y, now ? 6 : 3.5, 0, 7); ctx.fill();
      if (now) { ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); }
    });
    ctx.globalAlpha = 1;
  };

  let f = 0, active = -1;
  passage(section, last + 1, ({ p, dt, time, still }) => {
    if (!size.w || (!down && !nodes[0]?.length)) return; // the plain list has no lines
    const ys = down ? steps.map((s, i) => s.offsetTop + names[i].offsetHeight / 2) : [];
    const pick = chosen(), q = Math.min(last, Math.max(0, p * (last + 1) - 0.5)), k = Math.min(last - 1, Math.floor(q));
    const goal = pick >= 0 ? pick : k + smooth((q - k - 0.2) / 0.6);
    f = still ? Math.round(goal) : f + (goal - f) * (1 - Math.exp(-dt * 5));
    const now = Math.round(f);
    if (now !== active) active = now;
    steps.forEach((s, i) => { s.classList.toggle('is-on', i <= f + 0.12); s.classList.toggle('is-now', i === active); });

    if (down) { rail(ys, time); return; }

    const i = Math.min(last - 1, Math.floor(f)), front = nodes[i][0].x + (nodes[i + 1][0].x - nodes[i][0].x) * (f - i);
    ctx.clearRect(0, 0, size.w, size.h);
    ctx.lineWidth = 1; ctx.globalAlpha = 0.11; ctx.strokeStyle = ink.fg; ctx.stroke(lines);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, front, size.h); ctx.clip();
    ctx.globalAlpha = 0.42; ctx.strokeStyle = ink.accent; ctx.lineWidth = 1.2; ctx.stroke(lines);
    ctx.restore();
    if (still) { ctx.globalAlpha = 1; return; }
    for (let d = 0; d < 90; d++) {
      const run = time * (0.09 + 0.05 * rand(d, 1)) + rand(d, 2), lap = Math.floor(run), s = (run - lap) * last, g = Math.min(last - 1, Math.floor(s)), t = s - g;
      const at = (l: number) => nodes[l][Math.floor(rand(d + lap * 97, 10 + l) * nodes[l].length)];
      const c = bend(at(g), at(g + 1)), u = 1 - t, on = (k: number) => u * u * u * c[k] + 3 * u * u * t * c[k + 2] + 3 * u * t * t * c[k + 4] + t * t * t * c[k + 6];
      const x = on(0), y = on(1), gone = front - x;
      if (gone < 0) continue;
      ctx.globalAlpha = Math.min(1, t * 8, u * 8, gone / 24); ctx.fillStyle = g < 2 ? ink.fg : ink.accent;
      ctx.beginPath(); ctx.arc(x, y, g < 2 ? 1.8 + rand(d, 3) * 1.2 : 2.6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, 0.55, -0.05);
}
