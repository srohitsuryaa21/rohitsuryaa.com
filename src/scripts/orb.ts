// The AI's globe where the landscape cannot draw it: the small one in the top bar, and the big one in browsers without 3D.
// Rings of dots joined by thin lines, like the ground on the first screen. It becomes an arrow when you point at the button.
const TILT = .38;
const globe = (rings: number, around: number) => Array.from({ length: rings * around }, (_, i) => {
  const ring = Math.floor(i / around), down = (ring + .5) / rings * Math.PI, a = ((i % around) + (ring % 2) * .5) / around * Math.PI * 2;
  const arm = i % 3, t = Math.floor(i / 3) / (rings * around / 3 - 1);
  const arrow = arm === 0 ? [-.8 + t * 1.6, 0] : [.8 - t * .62, (arm === 1 ? 1 : -1) * t * .62];
  return { x: Math.cos(a) * Math.sin(down), y: Math.cos(down), z: Math.sin(a) * Math.sin(down), next: ring * around + (i + 1) % around, ax: arrow[0], ay: arrow[1] };
});

export function createOrbs(animate: boolean) {
  document.querySelectorAll<HTMLCanvasElement>('.ask-orb').forEach((canvas) => {
    const pen = canvas.getContext('2d'), button = canvas.closest('button');
    if (!pen || !button) return;
    const line = button.querySelector('.ask-q');
    let size = 0, raf = 0, last = 0, turn = .6, form = 0, to = 0, wave = 0, seen = false;
    let dots = globe(7, 10);
    const draw = () => {
      pen.clearRect(0, 0, size, size);
      if (canvas.dataset.scene !== undefined) return;
      const mid = size / 2, span = size * .42, c = Math.cos(turn), s = Math.sin(turn), ease = form * form * (3 - 2 * form);
      pen.fillStyle = pen.strokeStyle = getComputedStyle(canvas).color;
      const at = dots.map((d) => {
        const swell = 1 + wave * .1 * Math.sin(d.y * 6 + turn * 9), z0 = d.z * c - d.x * s, x = (d.x * c + d.z * s) * swell;
        const y = (d.y * Math.cos(TILT) - z0 * Math.sin(TILT)) * swell, z = z0 * Math.cos(TILT) + d.y * Math.sin(TILT);
        return { x: mid + (x + (d.ax - x) * ease) * span, y: mid - (y + (d.ay - y) * ease) * span, near: (z + 1) / 2 };
      });
      pen.lineWidth = Math.max(.6, size * .009);
      dots.forEach((d, i) => { const a = at[i], b = at[d.next]; pen.globalAlpha = .45 * a.near * (1 - ease); pen.beginPath(); pen.moveTo(a.x, a.y); pen.lineTo(b.x, b.y); pen.stroke(); });
      for (const d of at) {
        pen.globalAlpha = (.18 + .82 * d.near) * (1 - ease) + ease;
        pen.beginPath(); pen.arc(d.x, d.y, size * ((.016 + .026 * d.near) * (1 - ease) + .034 * ease), 0, 7); pen.fill();
      }
    };
    const frame = (now: number) => {
      raf = 0;
      if (!seen || document.hidden || canvas.dataset.scene !== undefined) return;
      const dt = Math.min(.05, last ? (now - last) / 1000 : .016);
      last = now;
      turn += dt * .55;
      form += Math.sign(to - form) * Math.min(Math.abs(to - form), dt * 2.6);
      wave += ((line?.classList.contains('is-typing') ? 1 : 0) - wave) * Math.min(1, dt * 6);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const go = () => { if (animate && seen && !document.hidden && !raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const fit = () => {
      size = canvas.clientWidth;
      dots = size > 50 ? globe(11, 18) : globe(7, 10);
      if (!size) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.height = Math.round(size * dpr);
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const point = (on: boolean) => { to = on ? 1 : 0; if (!animate) { form = to; draw(); } };
    button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') point(true); });
    button.addEventListener('pointerleave', () => point(false));
    button.addEventListener('focus', () => point(button.matches(':focus-visible')));
    button.addEventListener('blur', () => point(false));
    new ResizeObserver(fit).observe(canvas);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(canvas);
    document.addEventListener('visibilitychange', go);
  });
}
