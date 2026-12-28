// Where I have been: a dotted earth that turns from Chennai, over the remote job for a company in the USA, to Fulda.
// Drawn on a plain canvas and only while it is on screen. The logos are normal images, pinned to their place.
import { countries, landBits, landStep } from '../data/land';
import { choice, fit, inks, passage } from './passage';

type V = [number, number, number];
const rad = Math.PI / 180;
const at = (lat: number, lon: number): V => [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

function land() {
  const bits = atob(landBits), out: V[] = [];
  let i = 0;
  for (let lat = 84; lat >= -56.5; lat -= landStep) {
    const n = Math.round((360 * Math.cos(lat * rad)) / landStep);
    for (let k = 0; k < n; k++, i++) if ((bits.charCodeAt(i >> 3) >> (i & 7)) & 1) out.push(at(lat, -180 + ((k + 0.5) * 360) / n));
  }
  return out;
}

// the camera goes once around the world in one direction, so the last longitudes run past 180
const stops = [
  { lat: 13.08, lon: 80.27, cam: [6, 74] },
  { lat: 39.5, lon: -98.5, cam: [24, 254] }, // a country, not a city: the job was remote
  { lat: 50.55, lon: 9.68, cam: [36, 384] },
];

export function setupGlobe() {
  const section = document.querySelector<HTMLElement>('.journey'), canvas = section?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!section || !canvas || !ctx) return;
  const items = Array.from(section.querySelectorAll<HTMLElement>('.stop')), pins = Array.from(section.querySelectorAll<HTMLElement>('.pin'));
  const size = fit(canvas, ctx), ink = inks(section), chosen = choice(items);
  const points = land(), places = stops.map((s) => at(s.lat, s.lon));
  // which stop's country, if any, each point of land belongs to
  const near = new Int8Array(points.length).fill(-1);
  countries.forEach((runs, i) => runs.forEach(([first, n]) => near.fill(i, first, first + n)));
  section.classList.add('is-live');

  let f = 0, spin = 0, pull = 0, held: number | null = null, active = -1;
  // a mouse can turn the earth by hand; it swings back when let go
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { held = e.clientX - pull; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => { if (held !== null) pull = e.clientX - held; });
  for (const type of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(type, () => { held = null; });

  // a flight path: the great circle between two places, lifted off the ground in the middle
  const path = (a: V, b: V, t: number): V => {
    const w = Math.acos(dot(a, b)), s = Math.sin(w), p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s, up = 1 + 0.16 * Math.sin(t * Math.PI);
    return [(a[0] * p + b[0] * q) * up, (a[1] * p + b[1] * q) * up, (a[2] * p + b[2] * q) * up];
  };

  passage(section, 3, ({ p, dt, time, still }) => {
    const pick = chosen(), q = Math.min(2, Math.max(0, p * 3 - 0.5)), k = Math.min(1, Math.floor(q));
    const goal = pick >= 0 ? pick : k + smooth((q - k - 0.2) / 0.6);
    f = still ? Math.round(goal) : f + (goal - f) * (1 - Math.exp(-dt * 3.6));
    if (held === null) pull *= Math.exp(-dt * 2.4);
    spin += (pull * 0.35 - spin) * (1 - Math.exp(-dt * 10));
    const now = pick >= 0 ? pick : Math.round(goal);
    if (now !== active) { active = now; items.forEach((el, i) => { el.classList.toggle('is-on', i === now); el.classList.toggle('is-done', i < now); }); }
    items.forEach((el, i) => el.style.setProperty('--go', Math.min(1, Math.max(0, f - i)).toFixed(3)));

    const a = Math.min(1, Math.floor(f)), g = f - a, c0 = stops[a].cam, c1 = stops[a + 1].cam;
    const lat = (c0[0] + (c1[0] - c0[0]) * g) * rad, lon = (c0[1] + (c1[1] - c0[1]) * g + (still ? 0 : Math.sin(time * 0.35) * 2.2) - spin) * rad;
    const sl = Math.sin(lon), cl = Math.cos(lon), sp = Math.sin(lat), cp = Math.cos(lat);
    const R = Math.min(size.w * 0.47, size.h * 0.6), cx = size.w * 0.5, cy = R + Math.max(56, size.h * 0.13);
    const see = (v: V): V => { const x = v[0] * cl - v[2] * sl, z = v[0] * sl + v[2] * cl; return [cx + x * R, cy - (v[1] * cp - z * sp) * R, v[1] * sp + z * cp]; };

    ctx.clearRect(0, 0, size.w, size.h);
    const body = ctx.createRadialGradient(cx, cy - R * 0.55, R * 0.1, cx, cy, R);
    ctx.globalAlpha = 0.09; body.addColorStop(0, ink.fg); body.addColorStop(1, 'transparent');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.28; ctx.strokeStyle = ink.fg; ctx.lineWidth = 1; ctx.stroke();

    const unit = R * landStep * rad, warm: [number, number, number, number][] = [];
    ctx.fillStyle = ink.fg;
    points.forEach((v, i) => {
      const [x, y, z] = see(v);
      if (z < 0.02 || y > size.h) return;
      const n = near[i], heat = n < 0 ? 0 : Math.max(0, 1 - Math.abs(f - n) * 1.6) || (f > n ? 0.45 : 0);
      if (heat > 0) { warm.push([x, y, z, heat]); return; }
      const r = unit * (0.17 + 0.13 * z);
      ctx.globalAlpha = 0.16 + 0.5 * z;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    });
    ctx.fillStyle = ink.accent;
    for (const [x, y, z, heat] of warm) { ctx.globalAlpha = (0.3 + 0.7 * z) * (0.4 + 0.6 * heat); ctx.beginPath(); ctx.arc(x, y, unit * (0.24 + 0.16 * heat), 0, 7); ctx.fill(); }

    // the remote job is a dashed line with work going back and forth; the move to Fulda is a solid one
    const line = (from: V, to: V, until: number, dashed: boolean, alpha: number) => {
      if (until <= 0 || alpha <= 0) return;
      ctx.strokeStyle = ink.accent; ctx.lineWidth = dashed ? 2 : 3; ctx.lineCap = 'round'; ctx.globalAlpha = alpha; ctx.beginPath();
      let open = false;
      for (let i = 0; i <= 72 * until; i++) {
        const [x, y, z] = see(path(from, to, i / 72)), shown = (z > 0 || Math.hypot(x - cx, y - cy) > R) && !(dashed && i % 3 === 2);
        if (shown && open) ctx.lineTo(x, y); else if (shown) ctx.moveTo(x, y);
        open = shown;
      }
      ctx.stroke();
    };
    line(places[0], places[1], smooth(f * 1.15), true, 1 - 0.6 * smooth(f - 1));
    line(places[0], places[2], smooth((f - 1.15) / 0.8), false, 1);
    const spark = (from: V, to: V, t: number) => {
      const [x, y, z] = see(path(from, to, t));
      if (z < 0 && Math.hypot(x - cx, y - cy) < R) return;
      ctx.globalAlpha = 1; ctx.fillStyle = ink.fg; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
    };
    if (!still && f > 0.8 && f < 1.4) for (const o of [0, 1]) spark(places[0], places[1], Math.abs(((time * 0.16 + o * 0.5) % 1) * 2 - 1));

    pins.forEach((pin, i) => {
      const [x, y, z] = see(places[i]), on = smooth((f - i + 0.45) / 0.35) * smooth((z - 0.08) / 0.2), big = 0.62 + 0.38 * Math.max(0, 1 - Math.abs(f - i) * 1.4), lift = 34 * big;
      pin.style.opacity = on.toFixed(3);
      pin.style.visibility = on < 0.01 ? 'hidden' : 'visible';
      pin.style.zIndex = String(Math.round(big * 10));
      pin.style.transform = `translate(${x.toFixed(1)}px,${(y - lift).toFixed(1)}px) translate(-50%,-100%) scale(${(big * (0.7 + 0.3 * on)).toFixed(3)})`;
      if (on < 0.01) return;
      ctx.globalAlpha = on; ctx.strokeStyle = ctx.fillStyle = ink.fg; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - lift); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
      const ring = still ? 0.4 : (time * 0.6 + i * 0.3) % 1;
      if (i === active) { ctx.globalAlpha = on * (1 - ring); ctx.beginPath(); ctx.ellipse(x, y, 6 + ring * 26, (6 + ring * 26) * Math.max(0.35, z * 0.8), 0, 0, 7); ctx.stroke(); }
    });
    ctx.globalAlpha = 1;
  });
}
