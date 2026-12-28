// How I think: the same 440 dots show the proof behind each rule.
// 1: 300 customers called (67 of them were about to leave) and the 140 leaving customers not reached: 440 dots.
// 2: requests go through one API and a versioned model into rows of an audit log (a picture, no figures).
// 3: 110 dots for the average booking rate and 330 for the top tenth: three times as many.
import { choice, fit, inks, passage } from './passage';

const N = 440;
interface Dot { x: number; y: number; r: number; a: number; hot: number; ring: number }
const rand = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function setupThinking() {
  const section = document.querySelector<HTMLElement>('.think'), canvas = section?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!section || !canvas || !ctx) return;
  const rules = Array.from(section.querySelectorAll<HTMLElement>('.rule'));
  const words = JSON.parse(canvas.dataset.words!) as string[][];
  const size = fit(canvas, ctx), ink = inks(section), chosen = choice(rules);
  section.classList.add('is-live');

  const calls = () => {
    const c = Math.min(size.w / 47, size.h * 0.078), y0 = size.h * 0.56 - c * 5;
    return { c, y0, x1: size.w - c * 14 }; // the customers not reached stand on the right
  };
  const bars = () => {
    const c = Math.min(size.w / 66, size.h * 0.066), y0 = size.h * 0.17;
    return { c, y0, y1: y0 + c * 5 + Math.max(40, size.h * 0.15) };
  };
  const log = () => {
    const small = size.w < 640, c = Math.min(size.w / (small ? 52 : 62), size.h * 0.078);
    return { c, gate: size.w * 0.36, model: size.w * 0.5, x0: size.w * 0.66, y0: size.h * 0.55 - c * 4, box: Math.min(size.h * 0.4, size.w * 0.12), up: size.h * 0.2 - 12 };
  };

  const place = (i: number, scene: number, time: number): Dot => {
    if (scene === 0) {
      const { c, y0, x1 } = calls(), called = i < 300, k = called ? i : i - 300;
      return { x: (called ? 0 : x1) + (Math.floor(k / 10) + 0.5) * c, y: y0 + ((k % 10) + 0.5) * c, r: c * 0.31, a: called && i >= 67 ? 0.34 : 1, hot: called && i >= 67 ? 0 : 1, ring: called ? 0 : 1 };
    }
    if (scene === 2) {
      const { c, y0, y1 } = bars(), avg = i % 4 === 0, k = avg ? i / 4 : i - Math.floor(i / 4) - 1;
      return { x: (Math.floor(k / 5) + 0.5) * c, y: (avg ? y0 : y1) + ((k % 5) + 0.5) * c, r: c * 0.33, a: avg ? 0.5 : 1, hot: avg ? 0 : 1, ring: 0 };
    }
    if (scene === 1) {
      const { c, gate, model, x0, y0, box } = log(), cy = size.h * 0.55, drift = Math.sin(time * 0.7 + i) * 4;
      const cloud = { x: rand(i, 1) ** 0.8 * gate * 0.74, y: cy + (rand(i, 2) - 0.5) * size.h * 0.62 + drift };
      if (i % 11 < 5) return { ...cloud, r: Math.max(1.6, c * (0.14 + 0.14 * rand(i, 3))), a: 0.3 + 0.2 * rand(i, 4), hot: 0, ring: 0 };
      if (i % 11 === 5) { // on its way: request, API, model, log
        const t = (time * 0.16 + rand(i, 5)) % 1, stops = [cloud, { x: gate, y: cy }, { x: model, y: cy + (rand(i, 6) - 0.5) * box * 0.7 }, { x: x0 - c, y: y0 + Math.floor(rand(i, 7) * 8 + 0.5) * c }];
        const k = Math.min(2, Math.floor(t * 3)), f = ease(t * 3 - k);
        return { x: mix(stops[k].x, stops[k + 1].x, f), y: mix(stops[k].y, stops[k + 1].y, f), r: c * 0.24, a: Math.min(1, t * 8, (1 - t) * 8), hot: 1, ring: 0 };
      }
      const k = Math.floor(i / 11) * 5 + (i % 11) - 6, row = k % 8, col = Math.floor(k / 8), len = 14 + Math.floor(rand(row, 8) * 9);
      return { x: x0 + (col + (col ? 1 : 0) + 0.5) * Math.min(c, (size.w - x0) / 27), y: y0 + (row + 0.5) * c, r: c * 0.2, a: col ? (col < len ? 0.55 : 0.1) : 1, hot: col ? 0 : 1, ring: 0 };
    }
    return { x: rand(i, 9) * size.w, y: rand(i, 10) * size.h, r: 1.8, a: 0.22, hot: 0, ring: 0 };
  };

  let scene = -1, t = 1, from: Dot[] = Array.from({ length: N }, (_, i) => place(i, -1, 0));
  let now = from;
  const label = (text: string, x: number, y: number, hot: boolean, alpha: number, align: CanvasTextAlign = 'left') => {
    ctx.globalAlpha = alpha; ctx.fillStyle = hot ? ink.accent : ink.fg; ctx.textAlign = align; ctx.fillText(text, x, y);
  };
  const notes = (time: number, alpha: number) => {
    const small = size.w < 640;
    ctx.font = `600 ${small ? 12 : 15}px ${getComputedStyle(section).fontFamily}`;
    const w = words[scene];
    if (!w || alpha <= 0) return;
    if (scene === 0) {
      const { c, y0, x1 } = calls();
      label(w[0], c * 0.2, y0 - c * 0.9, true, alpha);
      if (!small) label(w[1], c * 29.8, y0 - c * 0.9, false, alpha * 0.75, 'right');
      label(w[2], small ? size.w : x1 + c * 0.2, y0 + (small ? c * 10 + 18 : -c * 0.9), true, alpha, small ? 'right' : 'left');
    } else if (scene === 1) {
      const { gate, model, x0, box, up } = log(), cy = size.h * 0.55;
      ctx.lineWidth = 2; ctx.globalAlpha = alpha * 0.5; ctx.strokeStyle = ink.fg;
      const gap = 12 + Math.sin(time * 2) * 2;
      ctx.beginPath(); ctx.moveTo(gate, cy - box * 0.75); ctx.lineTo(gate, cy - gap); ctx.moveTo(gate, cy + gap); ctx.lineTo(gate, cy + box * 0.75); ctx.stroke();
      for (let k = 2; k >= 0; k--) { // earlier versions stay behind the current one
        ctx.globalAlpha = alpha * (k ? 0.45 / k : 1); ctx.strokeStyle = k ? ink.fg : ink.accent;
        ctx.beginPath(); ctx.roundRect(model - box / 2 + k * 9, cy - box / 2 - k * 9, box, box, 12); ctx.stroke();
      }
      label(w[0], 0, up, false, alpha * 0.75);
      label(w[1], gate, small ? cy + box * 0.75 + 18 : up, false, alpha, 'center');
      label(w[2], model + 9, up, true, alpha, 'center');
      label(w[3], x0, small ? cy + box * 0.75 + 18 : up, false, alpha);
    } else if (scene === 2) {
      const { c, y0, y1 } = bars();
      label(w[0], c * 0.2, y0 - 14, false, alpha * 0.75);
      label(w[1], c * 0.2, y1 - 14, true, alpha);
    }
  };

  passage(section, 3, ({ p, seen, dt, time, still }) => {
    const pick = chosen(), next = pick >= 0 ? pick : seen || p > 0 ? Math.min(2, Math.floor(p * 3)) : -1;
    if (next !== scene) {
      from = now.map((d) => ({ ...d })); t = 0; scene = next;
      rules.forEach((r, i) => r.classList.toggle('is-on', i === scene));
    }
    t = still ? 1 : Math.min(1, t + dt / 1.25);
    ctx.clearRect(0, 0, size.w, size.h);
    now = from.map((a, i) => {
      const b = place(i, scene, still ? 3 : time), wait = rand(i, 11) * 0.45, k = ease(Math.min(1, Math.max(0, (t - wait) / 0.55)));
      return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) - Math.sin(k * Math.PI) * 26 * (rand(i, 12) - 0.3), r: mix(a.r, b.r, k), a: mix(a.a, b.a, k), hot: mix(a.hot, b.hot, k), ring: mix(a.ring, b.ring, k) };
    });
    for (const d of now) {
      ctx.fillStyle = ctx.strokeStyle = d.hot > 0.5 ? ink.accent : ink.fg;
      ctx.beginPath();
      if (d.ring > 0.5) { ctx.globalAlpha = d.a * 0.8; ctx.lineWidth = Math.max(1, d.r * 0.32); ctx.arc(d.x, d.y, d.r * 0.84, 0, 7); ctx.stroke(); }
      else { ctx.globalAlpha = d.a; ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); }
    }
    notes(still ? 0 : time, Math.max(0, t * 2 - 1));
    ctx.globalAlpha = 1;
  });
}
