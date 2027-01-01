// The flap board in the headline, after the departure board at Frankfurt airport. Every tile is a drum of letters that
// only turns forward, so it has to pass each letter in between, and tiles stop at different moments, as on the real one.
// The bar to the AI asks about the word that is showing, and a click on the board opens the same answer. Every second time it
// speaks to recruiters instead, and then opens the role check.
const drum = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ,';
const flip = 46; // ms for one leaf to fall
const stay = 6500; // ms a word stays

interface Tile { top: HTMLElement; bottom: HTMLElement; leaf: HTMLElement; now: number; left: number; began: number; speed: number }

export function createBoard(animate: boolean) {
  const board = document.querySelector<HTMLElement>('.board'), hero = document.querySelector<HTMLElement>('.hero');
  if (!board || !hero) return null;
  const words = JSON.parse(board.dataset.words!) as { word: string; slug: string; ask: string }[];
  const bar = hero.querySelector<HTMLElement>('.ask-bar'), line = bar?.querySelector<HTMLElement>('.ask-q');
  const tiles: Tile[] = [...board.querySelectorAll<HTMLElement>('.flap')].map((el, i) => {
    const [top, bottom, leaf] = [...el.children] as HTMLElement[];
    // no two motors run at quite the same speed
    return { top: top.firstElementChild as HTMLElement, bottom: bottom.firstElementChild as HTMLElement, leaf, now: Math.max(0, drum.indexOf(el.dataset.c ?? ' ')), left: 0, began: 0, speed: flip * (1 + ((i * 7) % 5) * .035) };
  });
  const letter = (i: number) => drum[i % drum.length];
  const face = (t: Tile, el: HTMLElement, i: number) => { el.textContent = letter(i); };

  let raf = 0;
  /** one frame: a leaf falls to the middle showing the old letter, then on to the bottom showing the new one */
  const frame = (time: number) => {
    raf = 0;
    let busy = false;
    for (const t of tiles) {
      if (!t.left) continue;
      busy = true;
      if (time < t.began) continue;
      let p = (time - t.began) / t.speed;
      while (p >= 1 && t.left) {
        t.now = (t.now + 1) % drum.length; t.left--; t.began += t.speed; p -= 1;
        face(t, t.bottom, t.now); face(t, t.top, t.now + (t.left ? 1 : 0));
      }
      const show = t.leaf.firstElementChild as HTMLElement;
      if (!t.left) { t.leaf.style.visibility = 'hidden'; continue; }
      t.leaf.style.visibility = 'visible';
      const falling = p < .5;
      t.leaf.classList.toggle('is-low', !falling);
      face(t, show, falling ? t.now : t.now + 1);
      t.leaf.style.transform = `scaleY(${(falling ? 1 - 2 * p : 2 * p - 1).toFixed(3)})`;
    }
    if (busy) raf = requestAnimationFrame(frame);
  };
  const write = (word: string) => {
    const from = performance.now();
    tiles.forEach((t, i) => {
      const to = drum.indexOf(word[i] ?? ' ');
      if (!animate) { t.now = to; face(t, t.top, to); face(t, t.bottom, to); return; }
      const idle = !t.left;
      // counted from the letter it stands on, whole turns are never needed
      t.left = (to - t.now + drum.length) % drum.length;
      if (!t.left) { t.leaf.style.visibility = 'hidden'; face(t, t.top, t.now); face(t, t.bottom, t.now); return; }
      if (idle) t.began = from + i * 28;
      face(t, t.top, t.now + 1);
    });
    if (animate && !raf) raf = requestAnimationFrame(frame);
  };

  // the question types itself; the part still to come keeps its place unseen, so nothing jumps when it wraps
  let said = '', typing = 0;
  const type = (say: string) => {
    const [done, , rest] = [...line!.children] as HTMLElement[];
    let n = 0;
    clearInterval(typing);
    line!.classList.add('is-typing');
    const step = () => {
      done.textContent = say.slice(0, n); rest.textContent = say.slice(n);
      if (n++ >= say.length) { clearInterval(typing); line!.classList.remove('is-typing'); }
    };
    step();
    typing = window.setInterval(step, 26);
  };

  let at = 0, turns = 0, timer = 0, held = false, seen = true;
  const show = (i: number) => {
    at = i;
    write(words[i].word);
    if (!bar || !line) return;
    const hire = turns++ % 2 === 1, say = hire ? bar.dataset.hire! : words[i].ask;
    if (said === say) return;
    said = say;
    if (hire) delete bar.dataset.why; else bar.dataset.why = words[i].slug;
    bar.setAttribute('aria-label', `${bar.dataset.label}: ${say}`);
    type(say);
  };
  const plan = () => {
    clearTimeout(timer);
    if (animate && !held && seen && !document.hidden) timer = window.setTimeout(() => { show((at + 1) % words.length); plan(); }, stay);
  };
  if (bar) { board.classList.add('is-link'); board.addEventListener('click', () => bar.click()); }
  // the question must not change under the pointer, nor behind the open answer
  const hold = (on: boolean) => { held = on; plan(); };
  bar?.addEventListener('pointerenter', () => hold(true));
  bar?.addEventListener('pointerleave', () => hold(false));
  document.addEventListener('finder', (e) => hold((e as CustomEvent).detail));
  document.addEventListener('visibilitychange', plan);

  return {
    start() {
      if (!animate) return;
      // off, then on: the board wakes up from blank
      tiles.forEach((t) => { t.now = 0; face(t, t.top, 0); face(t, t.bottom, 0); });
      show(0);
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; plan(); }).observe(board);
    },
  };
}
