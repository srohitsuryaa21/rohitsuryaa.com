// The work section: one cloud of dots (cloud.ts) becomes the subject of every project (shapes.ts). While the project's story
// plays next to it (setupShotStories in site.ts), the dots become a new picture for every step of it (scenes.ts). The section stands still (position: sticky) for a short
// while, --hold in site.css: about one notch of the wheel per project, and it always comes to rest on a project. The fields,
// their logos, the arrow keys and a swipe turn to a project as well.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';
import { createCloud, type Slot } from './cloud';
import { swipe, upright } from './passage';
import { shapeOf } from './shapes';

const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

export function buildStage(lenis: Lenis) {
  const root = document.documentElement;
  const DOTS = innerWidth < 700 ? 9000 : 16000; // a small screen is full with fewer
  const track = document.querySelector<HTMLElement>('.work-track')!, pin = track.querySelector<HTMLElement>('.work-pin')!, stage = pin.querySelector<HTMLElement>('.work-stage')!, count = pin.querySelector<HTMLElement>('.work-count')!;
  const fields = Array.from(pin.querySelectorAll<HTMLElement>('.field')), names = fields.map((f) => f.querySelector<HTMLButtonElement>('.field-name')!);
  const panels = Array.from(stage.querySelectorAll<HTMLElement>('.panel')), n = panels.length;
  const links = Array.from(pin.querySelectorAll<HTMLAnchorElement>('.work-list a'));
  const parts = panels.map((panel) => ({ panel, media: panel.querySelector<HTMLElement>('.panel-media')!, info: panel.querySelector<HTMLElement>('.panel-info')! }));
  const fieldOf = links.map((a) => fields.indexOf(a.closest<HTMLElement>('.field')!)), firstOf = fields.map((_, f) => fieldOf.indexOf(f)), sizeOf = fields.map((_, f) => fieldOf.filter((x) => x === f).length);
  root.classList.add('motion-h');

  // without WebGL the drawing of each project stands where the dots would be
  const canvas = document.createElement('canvas');
  canvas.className = 'work-cloud';
  canvas.setAttribute('aria-hidden', 'true');
  const cloud = createCloud(canvas, DOTS, () => root.classList.remove('has-cloud'));
  if (cloud) { pin.prepend(canvas); root.classList.add('has-cloud'); }
  const paint = () => cloud?.paint(getComputedStyle(pin).getPropertyValue('--paper').trim(), panels.map((p) => getComputedStyle(p).getPropertyValue('--cd').trim() || p.style.getPropertyValue('--c')));
  const theme = new MutationObserver(paint);
  theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  paint();

  let cur = -1, pos = 0, goal = 0, arrived = 0, dirty = true, seen = false, time = 0, alive = true;
  let box = { x: 0, y: 0, size: 1 }, px = 0, py = 0, lean = 0, tilt = 0;
  const mouse: [number, number, number] = [-999, -999, 0];
  let push = 0;

  // the shapes are made one after the other while nothing else is going on, the ones next to the visitor first
  const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 60));
  const waiting = new Set(panels.map((_, i) => i));
  const objects: (Slot | undefined)[] = [], slugs = links.map((a) => a.getAttribute('href')!.match(/work\/([^/]+)/)![1]);
  const next = () => {
    if (!alive || !waiting.size) return;
    const i = [...waiting].sort((a, b) => Math.abs(a - goal) - Math.abs(b - goal))[0];
    waiting.delete(i);
    shapeOf(slugs[i], DOTS).then((s) => { objects[i] = cloud?.load(s); }).catch(() => { /* the dots keep the shape before */ }).finally(() => idle(next));
  };

  // The story of the project in front: `from` and `to` are the pictures of the step before and of this one, `t` is how far
  // the dots have come. The pictures are made one ahead of the story and thrown away when the project changes.
  const story = new Map<number, Slot>();
  let home = 0, step = 0, t = 1, from: Slot | undefined, to: Slot | undefined, making = false, scenes: typeof import('./scenes') | undefined;
  const picture = (k: number) => (k ? story.get(k) : objects[home]);
  const prepare = (now: number) => {
    if (making || !alive) return;
    const k = [now, now + 1, now + 2].find((x) => x > 0 && x < 8 && !story.has(x));
    if (!k) return;
    making = true;
    const of = home;
    idle(async () => {
      try {
        scenes ??= await import('./scenes');
        const shape = await scenes.sceneOf(slugs[of], k, JSON.parse(panels[of].dataset.figures!), DOTS);
        if (alive && of === home) story.set(k, cloud!.load(shape));
      } catch { /* the dots keep the picture before */ }
      making = false;
    });
  };
  const settle = (i: number) => {
    home = i; step = 0; t = 1; from = to = objects[i];
    story.forEach((s) => cloud!.free(s));
    story.clear();
  };
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); if (cloud) next(); } }, { rootMargin: '150% 0px' });
  near.observe(pin);
  const look = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
  look.observe(pin);

  const front = (i: number) => {
    if (i === cur) return;
    cur = i;
    panels.forEach((p, k) => { p.inert = k !== i; p.classList.toggle('is-on', k === i); });
    links.forEach((a, k) => { a.parentElement!.classList.toggle('is-active', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    count.textContent = String(i + 1).padStart(2, '0');
    fields.forEach((f, k) => { const on = k === fieldOf[i]; f.classList.toggle('is-active', on); names[k].setAttribute('aria-pressed', String(on)); });
  };
  const words = () => {
    front(Math.round(pos));
    parts.forEach(({ panel, media, info }, i) => {
      const d = i - pos, far = Math.abs(d);
      if (far >= 0.5) { panel.style.visibility = 'hidden'; return; }
      panel.style.visibility = 'visible';
      const k = Math.max(0, 1 - far * 2.6).toFixed(3);
      media.style.opacity = info.style.opacity = k;
      media.style.transform = `translate3d(${(d * 90).toFixed(1)}px,0,0)`;
      info.style.transform = `translate3d(${(d * 60).toFixed(1)}px,0,0)`;
    });
  };
  const tick = (_: number, ms: number) => {
    if (!seen && !dirty) return;
    const dt = Math.min(250, ms) / 1000;
    if (dirty || Math.abs(goal - pos) > 0.0004) {
      pos += (goal - pos) * (1 - Math.exp(-dt / 0.15));
      if (Math.abs(goal - pos) < 0.0004) pos = goal;
      dirty = false;
      words();
    }
    if (!cloud || !seen) return;
    time += dt;
    lean += (px - lean) * (1 - Math.exp(-dt * 4)); tilt += (py - tilt) * (1 - Math.exp(-dt * 4)); mouse[2] += (push - mouse[2]) * (1 - Math.exp(-dt * 7));
    while (Math.abs(pos - home) >= 0.9995) settle(home + Math.sign(pos - home));
    if (!to) from = to = objects[home];
    const told = panels[home].dataset.tile, now = told ? Number(told) : step;
    if (told && pos === goal) prepare(now);
    if (t >= 1 && now !== step) { const p = picture(now); if (p) { from = to ?? p; to = p; step = now; t = 0; } }
    // when the visitor is already further, the dots hurry
    t = Math.min(1, t + (dt / 1.3) * (now === step ? 1 : 2.4));
    const other = Math.min(n - 1, Math.max(0, home + Math.sign(pos - home))), a = to ?? objects[other], b = objects[other] ?? a;
    if (!a || !b) { cloud.clear(); return; }
    cloud.draw({ from: from ?? a, to: a, t, next: b, go: Math.abs(pos - home), home, other, time, mid: [box.x, box.y + (1 - arrived) * 120], size: box.size * (0.72 + 0.28 * arrived), yaw: Math.sin(time * 0.32) * 0.3 + lean * 0.35 + (1 - arrived) * 1.3, tilt: tilt * 0.14, mouse });
  };
  const measure = () => {
    const p = pin.getBoundingClientRect(), s = parts[0].media.getBoundingClientRect(), w = pin.clientWidth;
    cloud?.resize(w, pin.clientHeight);
    // upright: the dots stand in the upper half of the stage, the story below them
    if (upright()) box = { x: w / 2, y: s.top - p.top + s.height * 0.285, size: Math.min(s.height * 0.275, w * 0.35) };
    else box = { x: w * 0.715, y: s.top - p.top + s.height * 0.5, size: Math.min(s.height * 0.475, w * 0.205) };
    dirty = true;
  };
  const size = new ResizeObserver(measure);
  size.observe(stage);
  addEventListener('layoutchange', measure);
  words();
  measure();
  gsap.ticker.add(tick);

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = pin.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * 2 - 1; py = ((e.clientY - r.top) / r.height) * 2 - 1;
    mouse[0] = e.clientX - r.left; mouse[1] = e.clientY - r.top; push = 1;
  };
  const onLeave = () => { px = py = push = 0; };

  const read = (self: ScrollTrigger) => {
    // the line above every field fills while its projects go by
    names.forEach((b, f) => b.style.setProperty('--on', Math.min(1, Math.max(0, (self.progress * n - firstOf[f]) / sizeOf[f])).toFixed(4)));
    // a change always plays to its end, so nobody is left looking at dots halfway between two projects
    const q = Math.min(n - 1, Math.max(0, self.progress * n - 0.5));
    if (Math.abs(q - goal) > 0.56) goal = Math.round(q);
  };
  const st = ScrollTrigger.create({ trigger: track, start: 'top top', end: () => `+=${track.offsetHeight - pin.offsetHeight}`, invalidateOnRefresh: true, onUpdate: read, onRefresh: (self) => { read(self); goal = Math.round(goal); pos = goal; dirty = true; } });
  // the first shape grows and turns towards you while the section arrives
  const come = (self: ScrollTrigger) => { arrived = smooth(self.progress); };
  const arrive = ScrollTrigger.create({ trigger: '.work', start: 'top 85%', end: 'top 5%', onUpdate: come, onRefresh: come });

  const place = (i: number) => st.start + (st.end - st.start) * ((i + 0.5) / n);
  let on = true;
  const turn = (i: number) => { if (on && i >= 0 && i < n) lenis.scrollTo(place(i), { duration: Math.min(1.5, 0.6 + Math.abs(i - cur) * 0.1) }); };
  const onLink = (e: MouseEvent) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); turn(links.indexOf(e.currentTarget as HTMLAnchorElement)); };
  const onKey = (e: KeyboardEvent) => {
    const to = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, i = links.indexOf(e.currentTarget as HTMLAnchorElement) + to;
    if (to && links[i]) { e.preventDefault(); links[i].focus({ preventScroll: true }); turn(i); }
  };
  const onField = (e: MouseEvent) => turn(firstOf[names.indexOf(e.currentTarget as HTMLButtonElement)]);
  names.forEach((b) => b.addEventListener('click', onField));
  links.forEach((a) => { a.addEventListener('click', onLink); a.addEventListener('keydown', onKey); });
  pin.addEventListener('pointermove', onMove, { passive: true });
  pin.addEventListener('pointerleave', onLeave);
  swipe(pin, (by) => turn(cur + by));

  return {
    place: (panel: HTMLElement) => place(panels.indexOf(panel)),
    stop() {
      alive = on = false;
      removeEventListener('layoutchange', measure);
      st.kill(); arrive.kill(); size.disconnect(); near.disconnect(); look.disconnect(); theme.disconnect(); gsap.ticker.remove(tick);
      canvas.remove();
      root.classList.remove('motion-h', 'has-cloud');
      pin.removeEventListener('pointermove', onMove); pin.removeEventListener('pointerleave', onLeave);
      names.forEach((b) => b.removeEventListener('click', onField));
      links.forEach((a) => { a.removeEventListener('click', onLink); a.removeEventListener('keydown', onKey); });
      parts.forEach(({ panel, media, info }) => {
        panel.inert = false; panel.classList.remove('is-on');
        for (const el of [panel, media, info]) for (const p of ['visibility', 'transform', 'opacity']) el.style.removeProperty(p);
      });
    },
  };
}
