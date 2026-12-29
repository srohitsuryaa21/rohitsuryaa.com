// The page's side of the medals: which company is open, and a canvas over the row that medals.worker.ts draws on.
import { choice, passage, upright, wide } from './passage';
import type { ToMedals } from './medals.worker';

export function setupMedals() {
  const section = document.querySelector<HTMLElement>('.certs'), row = section?.querySelector<HTMLElement>('.medals');
  if (!section || !row) return;
  const items = Array.from(row.querySelectorAll<HTMLElement>('.medal')), buttons = items.map((li) => li.querySelector<HTMLButtonElement>('.medal-hit')!), n = items.length;
  const staged = () => wide() || upright(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chosen = choice(buttons);
  // on an upright screen the row is wider than the screen and slides, so the open medal hangs in the middle
  let mid = 0, pitch = 0, f = 0, slid = NaN;
  const measure = () => {
    if (!staged()) return;
    mid = row.clientWidth / 2 - buttons[0].offsetLeft - buttons[0].offsetWidth / 2; pitch = buttons[1].offsetLeft - buttons[0].offsetLeft; slid = NaN;
    row.style.setProperty('--text', `${Math.max(...items.map((li) => li.querySelector<HTMLElement>('.medal-text')!.offsetHeight))}px`);
  };
  new ResizeObserver(measure).observe(row);
  document.fonts.ready.then(measure);
  addEventListener('layoutchange', measure);
  let send: ((m: ToMedals, move?: Transferable[]) => void) | null = null, open = -1;

  const show = (i: number) => {
    if (i === open) return;
    open = i;
    items.forEach((li, k) => { li.classList.toggle('is-on', k === i); buttons[k].setAttribute('aria-expanded', String(k === i)); });
    send?.({ pick: i });
  };
  show(0);

  const start = () => {
    const canvas = document.createElement('canvas'), rail = row.querySelector<HTMLElement>('.medal-rail')!;
    if (!('transferControlToOffscreen' in canvas)) return;
    canvas.setAttribute('aria-hidden', 'true');
    rail.append(canvas);
    const offscreen = canvas.transferControlToOffscreen();
    const worker = new Worker(new URL('./medals.worker.ts', import.meta.url), { type: 'module' });
    const post = send = (m: ToMedals, move: Transferable[] = []) => worker.postMessage(m, move);
    worker.addEventListener('message', ({ data }) => row.classList.toggle('is-3d', data.on));
    worker.addEventListener('error', () => row.classList.remove('is-3d'));
    const css = getComputedStyle.bind(window);
    post({ canvas: offscreen, medals: items.map((li) => ({ logo: li.dataset.logo!, count: Number(li.dataset.count), colour: css(li).getPropertyValue('--c').trim() })) }, [offscreen]);
    post({ pick: open });
    slid = NaN; // tell the new canvas where the row stands
    const size = () => { if (canvas.clientWidth) {
      const half = canvas.offsetLeft + canvas.offsetWidth / 2;
      post({ w: canvas.clientWidth, h: canvas.clientHeight, ratio: devicePixelRatio || 1, col: Math.min(...buttons.map((b) => b.offsetWidth)), at: buttons.map((b) => b.offsetLeft + b.offsetWidth / 2 - half) });
    } };
    new ResizeObserver(size).observe(canvas);
    addEventListener('layoutchange', size);
    let seen = false;
    const active = () => post({ active: seen && !document.hidden && staged() });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; active(); }).observe(canvas);
    document.addEventListener('visibilitychange', active);
    addEventListener('layoutchange', active);
    // the page moving makes them swing
    let y = scrollY, at = performance.now();
    addEventListener('scroll', () => {
      const now = performance.now(), dy = scrollY - y, dt = Math.max(8, now - at);
      y = scrollY; at = now;
      if (seen && dt < 200) post({ kick: Math.max(-0.16, Math.min(0.16, (dy / dt) * 0.05)) });
    }, { passive: true });
    section.addEventListener('pointermove', (e) => post({ px: (e.clientX / innerWidth) * 2 - 1 }), { passive: true });
    buttons.forEach((b, i) => { b.addEventListener('pointerenter', () => post({ hover: i })); b.addEventListener('pointerleave', () => post({ hover: -1 })); });
  };
  if (!still) new IntersectionObserver((entries, io) => {
    if (!staged() || !entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    start();
  }, { rootMargin: '120% 0px' }).observe(section);

  passage(section, n, ({ p, dt }) => {
    if (!staged()) return;
    const pick = chosen();
    // on a wide screen the first company stays open until its text has come into view
    show(pick >= 0 ? pick : upright() ? Math.min(n - 1, Math.floor(p * n)) : p ? Math.min(n - 1, 1 + Math.floor(p * (n - 1))) : 0);
    f = Math.abs(open - f) < 0.002 ? open : f + (open - f) * (1 - Math.exp(-dt * 7));
    const to = upright() ? Math.round((mid - f * pitch) * 10) / 10 : 0;
    if (to === slid) return;
    slid = to;
    row.style.setProperty('--slide', `${to}px`);
    send?.({ slide: to });
  }, 0.24, -0.24);
}
