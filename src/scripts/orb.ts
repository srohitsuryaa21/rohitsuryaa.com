// The AI as a small globe of dots, from the same family as the project drawings. It turns slowly, ripples while the question
// types itself, and its dots gather into an arrow when you point at the button.
const count = 260;
const dots = Array.from({ length: count }, (_, i) => {
  const y = 1 - (2 * i + 1) / count, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  // the arrow: a shaft and two arms, each a few dots thick
  const arm = i % 5, t = Math.floor(i / 5) / (count / 5), wide = (arm < 3 ? arm - 1 : Math.floor(i / 5) % 3 - 1) * .07;
  const arrow = arm < 3 ? [-.78 + t * 1.5, wide] : arm === 3 ? [.76 - t * .55 + wide, t * .55 + wide] : [.76 - t * .55 + wide, -t * .55 - wide];
  return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, ax: arrow[0], ay: arrow[1] };
});

export function createOrbs(animate: boolean) {
  document.querySelectorAll<HTMLCanvasElement>('.ask-orb').forEach((canvas) => {
    const pen = canvas.getContext('2d'), button = canvas.closest('button');
    if (!pen || !button) return;
    const line = button.querySelector('.ask-q');
    let size = 0, raf = 0, last = 0, turn = .6, form = 0, to = 0, wave = 0, seen = false;
    const draw = () => {
      const mid = size / 2, span = size * .43, c = Math.cos(turn), s = Math.sin(turn), ease = form * form * (3 - 2 * form);
      pen.clearRect(0, 0, size, size);
      pen.fillStyle = getComputedStyle(canvas).color;
      for (const d of dots) {
        const swell = 1 + wave * .13 * Math.sin(d.y * 7 + turn * 9), z = d.z * c - d.x * s, near = (z + 1) / 2;
        const x = (d.x * c + d.z * s) * swell, y = d.y * swell;
        pen.globalAlpha = (.14 + .86 * near) * (1 - ease) + .95 * ease;
        pen.beginPath();
        pen.arc(mid + (x + (d.ax - x) * ease) * span, mid + (y + (d.ay - y) * ease) * span, size * ((.008 + .018 * near) * (1 - ease) + .021 * ease), 0, 7);
        pen.fill();
      }
    };
    const frame = (now: number) => {
      raf = 0;
      if (!seen || document.hidden) return;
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
