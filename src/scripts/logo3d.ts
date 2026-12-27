// Company logos as solid 3D objects on the open certificate poster. One canvas is shared by all posters: it moves to
// the open one, and everything on it is drawn by a worker (logo3d.worker.ts). Until the first frame is there, and
// wherever 3D is not possible, the flat logo shows.
import type { ToStage } from './logo3d.worker';

export function createLogoStage(section: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'poster-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const offscreen = canvas.transferControlToOffscreen();
  const worker = new Worker(new URL('./logo3d.worker.ts', import.meta.url), { type: 'module' });
  const send = (msg: ToStage, move: Transferable[] = []) => worker.postMessage(msg, move);
  send({ canvas: offscreen }, [offscreen]);

  let slot: HTMLElement | null = null, visible = false, drift = 0;
  worker.addEventListener('message', ({ data }) => slot?.classList.toggle('is-3d', data.on));
  worker.addEventListener('error', () => slot?.classList.remove('is-3d'));

  const box = () => ({ w: slot!.clientWidth, h: slot!.clientHeight, ratio: devicePixelRatio || 1 });
  const active = () => send({ active: visible && !document.hidden });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; active(); }).observe(section);
  document.addEventListener('visibilitychange', active);
  new ResizeObserver(() => { if (slot) send(box()); }).observe(section);
  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    send({ px: ((e.clientX - r.left) / r.width) * 2 - 1, py: ((e.clientY - r.top) / r.height) * 2 - 1 });
  }, { passive: true });

  return {
    show(next: HTMLElement, logo: string) {
      if (next === slot) return;
      slot?.classList.remove('is-3d');
      slot = next;
      next.append(canvas);
      send({ logo, ...box() });
    },
    drift(v: number) { if (Math.abs(v - drift) > 0.004) { drift = v; send({ drift: v }); } },
  };
}
