// Scroll scenes. On a wide window nothing is held in place: how far a section has travelled up the screen (0 when most
// of it has arrived, 1 when it starts to leave) is what moves the scene inside it.
// On an upright screen there is no room to show all steps at once. There the section stands still for a short while
// (position: sticky, so touch scrolling stays smooth), shows one step after the other, and a swipe turns to the next.
const reduced = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)');
const root = document.documentElement;

/** The layout of the scenes, also a class on <html>. Neither of the two: a plain list, which needs no scripts. */
export const upright = () => root.classList.contains('upright');
export const wide = () => root.classList.contains('wide');
let width = innerWidth;
const layout = () => {
  const broad = innerWidth >= 1000 || (innerWidth >= 640 && innerWidth > innerHeight);
  root.classList.toggle('wide', broad);
  root.classList.toggle('upright', !broad && !reduced.matches && innerHeight >= innerWidth && innerHeight >= 440);
};
layout();
addEventListener('resize', () => {
  // on a phone the height alone changes all the time: the address bar, the keyboard
  if (innerWidth === width && touch.matches) return;
  width = innerWidth;
  const before = root.className;
  layout();
  if (root.className !== before) dispatchEvent(new Event('layoutchange'));
});

/** A quick sideways swipe: 1 for the next step, -1 for the one before. */
export function swipe(el: HTMLElement, turn: (by: number) => void) {
  let x = 0, y = 0, on = false;
  el.addEventListener('touchstart', (e) => { on = e.touches.length === 1 && !(e.target as Element).closest('.work-list'); x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (on && Math.abs(dx) > 44 && Math.abs(dx) > 1.6 * Math.abs(dy)) requestAnimationFrame(() => turn(dx < 0 ? 1 : -1)); // the scroll library stops everything when the finger lifts
  }, { passive: true });
}

export interface Passage { p: number; seen: boolean; dt: number; time: number; still: boolean }

/** `start` and `end` say where the top edge of the section stands then, in screen heights.
    Calls `draw` for every frame while the section is on screen, and not at all while it is away. */
export function passage(section: HTMLElement, steps: number, draw: (s: Passage) => void, start = 0.4, end = -0.2) {
  let raf = 0, last = 0, tall = 0, top = 0;
  const hold = section.querySelector<HTMLElement>('.hold')!;
  const bar = Object.assign(document.createElement('div'), { className: 'hold-bar' });
  bar.setAttribute('aria-hidden', 'true');
  const marks = Array.from({ length: steps }, () => bar.appendChild(document.createElement('i')));
  hold.append(bar);
  // a section higher than the screen is held by its lower end, so the words are always in view
  const probe = Object.assign(document.createElement('div'), { className: 'hold-probe' });
  hold.append(probe);
  const measure = () => {
    if (!upright()) return;
    tall = hold.offsetHeight; top = Math.min(0, probe.offsetHeight - tall);
    section.style.setProperty('--hold-top', `${top}px`);
  };
  new ResizeObserver(measure).observe(hold);
  addEventListener('layoutchange', measure);
  swipe(section, (by) => {
    if (!upright()) return;
    const r = section.getBoundingClientRect(), room = r.height - tall, now = Math.floor(Math.min(0.999, Math.max(0, (top - r.top) / room)) * steps), to = now + by;
    if (to >= 0 && to < steps) scrollTo({ top: scrollY + r.top - top + (room * (to + 0.5)) / steps, behavior: 'smooth' });
  });
  const frame = (now: number) => {
    const r = section.getBoundingClientRect(), from = innerHeight * start, to = Math.min(innerHeight * 0.74 - r.height, innerHeight * end);
    const dt = Math.min(0.25, last ? (now - last) / 1000 : 0.016);
    last = now;
    const p = Math.min(1, Math.max(0, upright() && tall ? (top - r.top) / Math.max(1, r.height - tall) : (from - r.top) / (from - to)));
    if (upright()) marks.forEach((m, i) => m.style.setProperty('--on', Math.min(1, Math.max(0, p * steps - i)).toFixed(3)));
    draw({ p, seen: r.top < innerHeight * 0.8, dt, time: now / 1000, still: reduced.matches });
    raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf); last = 0;
    if (e.isIntersecting) raf = requestAnimationFrame(frame);
  }).observe(section);
}

/** The step the visitor points at wins over the scroll, until they scroll on. Only a mouse that really moves counts:
    browsers also report a "move" when the page slides along under a resting cursor. */
export function choice(items: HTMLElement[]) {
  let picked = -1, at = 0, x = -1, y = -1, scrolled = 0;
  const pick = (i: number) => { picked = i; at = scrollY; };
  addEventListener('scroll', () => { scrolled = performance.now(); }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    const moved = e.clientX !== x || e.clientY !== y;
    x = e.clientX; y = e.clientY;
    if (!moved || e.pointerType !== 'mouse' || performance.now() - scrolled < 160) return;
    const i = items.findIndex((el) => el.contains(e.target as Node));
    if (i >= 0) pick(i);
  }, { passive: true });
  items.forEach((el, i) => { el.addEventListener('click', () => pick(i)); el.addEventListener('focusin', () => pick(i)); });
  return () => { if (picked >= 0 && Math.abs(scrollY - at) > 40) picked = -1; return picked; };
}

/** A canvas that follows the size of its box; returns the size in CSS pixels. */
export function fit(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const size = { w: 0, h: 0 };
  const set = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    size.w = canvas.clientWidth; size.h = canvas.clientHeight;
    canvas.width = Math.round(size.w * dpr); canvas.height = Math.round(size.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(set).observe(canvas);
  set();
  return size;
}

/** The page's ink and accent colours, read again when the visitor changes the mode. */
export function inks(el: HTMLElement) {
  const c = { fg: '', accent: '', dim: '' };
  const read = () => { const s = getComputedStyle(el); c.fg = s.getPropertyValue('--paper').trim(); c.accent = s.getPropertyValue('--accent').trim(); c.dim = s.getPropertyValue('--fg-dim').trim(); };
  new MutationObserver(read).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  read();
  return c;
}
