/** A page colour as numbers from 0 to 1, for the canvases. Read once per mode, so drawing stays cheap. */
const known = new Map<string, [number, number, number]>();
export function tone(name: '--paper' | '--scene'): [number, number, number] {
  const root = document.documentElement, key = `${name}${root.dataset.theme}`;
  let c = known.get(key);
  if (!c) {
    const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
    ctx.fillStyle = getComputedStyle(root).getPropertyValue(name).trim(); ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    known.set(key, (c = [d[0] / 255, d[1] / 255, d[2] / 255]));
  }
  return c;
}
