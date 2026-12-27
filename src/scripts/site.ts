import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { createField } from './field';
import { createLandscape } from './landscape';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string, p: ParentNode = document) => p.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, p: ParentNode = document) => Array.from(p.querySelectorAll<T>(s));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;

/* ───── Always-on utilities ───── */
function setupCopy() {
  const btn = $<HTMLButtonElement>('#copy-email');
  const status = $('#copy-status');
  if (!btn || !status) return;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.email ?? '');
      status.textContent = btn.dataset.copied ?? 'Copied ✓';
    } catch {
      status.textContent = btn.dataset.fail ?? 'Press Ctrl+C to copy';
      const range = document.createRange();
      const email = $('.email');
      if (email) { range.selectNodeContents(email); getSelection()?.removeAllRanges(); getSelection()?.addRange(range); }
    }
    setTimeout(() => (status.textContent = ''), 2400);
  });
}

function setupClock() {
  const el = $('#local-time');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
  const tick = () => (el.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 30_000);
}

/* Experience: on wide screens the entries alternate sides of one flowing S shaped line.
   A faint copy of the line runs through every dot; the orange line and a glowing point travel along it as you scroll. */
const zig = { total: 0, cum: [] as number[], lit: null as SVGPathElement | null, base: null as SVGPathElement | null, head: null as SVGPathElement | null };
function zigAt(len: number) {
  if (!zig.base || !zig.lit || !zig.head || !zig.total) return;
  zig.lit.style.strokeDashoffset = String(zig.total - len);
  // the arrow sits at the tip of the drawn line and turns to follow the curve
  const pt = zig.base.getPointAtLength(len);
  const a = zig.base.getPointAtLength(Math.max(0, len - 2)), b = zig.base.getPointAtLength(Math.min(zig.total, Math.max(len, 2)));
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  zig.head.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${angle})`);
}
function setupZigzag() {
  const tl = $('.timeline');
  const items = $$('.timeline > li');
  if (!tl || items.length < 2) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'timeline-zig');
  svg.setAttribute('aria-hidden', 'true');
  zig.base = document.createElementNS(ns, 'path');
  zig.base.setAttribute('class', 'zig-base');
  zig.lit = document.createElementNS(ns, 'path');
  zig.lit.setAttribute('class', 'zig-lit');
  zig.head = document.createElementNS(ns, 'path');
  zig.head.setAttribute('class', 'zig-head');
  zig.head.setAttribute('d', 'M-8 -8 L9 0 L-8 8 L-4 0 Z');
  svg.append(zig.base, zig.lit, zig.head);
  tl.prepend(svg);
  // the line runs on past the last entry: the story isn't finished
  const more = document.createElement('span');
  more.className = 'zig-more mono';
  more.textContent = tl.dataset.more ?? '';
  more.setAttribute('aria-hidden', 'true');
  tl.append(more);
  tl.classList.add('zig-ready');
  const draw = () => {
    if (!matchMedia('(min-width: 900px)').matches) return;
    svg.setAttribute('viewBox', `0 0 ${tl.clientWidth} ${tl.clientHeight}`);
    // each entry's dot: on the left edge of entries 1 and 3, on the right edge of entry 2 (its text sits on the other side)
    const pts = items.map((li, i) => [i % 2 ? li.offsetLeft + li.offsetWidth - 6.5 : li.offsetLeft + 6.5, li.offsetTop + 12.5]);
    // where each entry's content ends (the space below it is the gap to the next one)
    const ends = items.map((li) => li.offsetTop + li.offsetHeight - parseFloat(getComputedStyle(li).paddingBottom));
    // run straight down beside the text, swing across the gap in an S bend, then drop onto the next dot
    const step = (i: number) => {
      const [x0] = pts[i], [x1, y1] = pts[i + 1];
      const ya = ends[i] + 10, yb = y1 - 14, ym = (ya + yb) / 2;
      return `L${x0} ${ya} C${x0} ${ym} ${x1} ${ym} ${x1} ${yb} L${x1} ${y1}`;
    };
    const last = pts[pts.length - 1], tailY = tl.clientHeight - 36;
    const tail = `L${last[0]} ${tailY}`;
    more.style.left = `${last[0] + 22}px`;
    more.style.top = `${tailY - 6}px`;
    const d = `M${pts[0].join(' ')} ` + pts.slice(1).map((_, i) => step(i)).join(' ') + ' ' + tail;
    zig.base!.setAttribute('d', d);
    zig.lit!.setAttribute('d', d);
    // path length at each dot, so the scroll can move the point from one entry to the next
    const probe = document.createElementNS(ns, 'path');
    zig.cum = [0];
    for (let i = 0; i < items.length - 1; i++) {
      probe.setAttribute('d', `M${pts[0].join(' ')} ` + pts.slice(1, i + 2).map((_, k) => step(k)).join(' '));
      zig.cum.push(probe.getTotalLength());
    }
    zig.total = zig.base!.getTotalLength();
    zig.cum.push(zig.total);
    zig.lit!.style.strokeDasharray = String(zig.total);
    // without scroll motion the whole line is drawn and the point rests on the last entry
    zigAt(reduced ? zig.total : zigPos());
  };
  draw();
  addEventListener('resize', draw);
  document.fonts.ready.then(draw);
}
// scroll position along the line, set by buildTimeline (segment index + fraction)
let zigT = 0;
function zigPos() {
  const k = Math.min(Math.floor(zigT), zig.cum.length - 2);
  if (k < 0) return 0;
  return zig.cum[k] + (zig.cum[k + 1] - zig.cum[k]) * (zigT - k);
}

/* Numbers: on touch screens (no cursor to carry the note) a tap opens the story behind a number */
function setupNumberNotes() {
  $$('.numbers li').forEach((li) => {
    const btn = $<HTMLButtonElement>('.num-toggle', li);
    if (!btn) return;
    const toggle = () => {
      const open = !li.classList.contains('is-open');
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
    // the whole tile is a tap target, not just the small button
    li.addEventListener('click', () => { if (!matchMedia('(pointer: fine)').matches) toggle(); });
  });
}

/* White mode: remembered per visitor; the new theme opens as a circle from the switch */
function setupTheme() {
  const btns = $$<HTMLButtonElement>('[data-theme-toggle]');
  const meta = $<HTMLMetaElement>('meta[name="theme-color"]');
  const label = () => btns.forEach((b) => b.setAttribute('aria-label', (root.dataset.theme === 'light' ? b.dataset.toDark : b.dataset.toLight) ?? ''));
  const apply = (light: boolean) => {
    if (light) root.dataset.theme = 'light'; else delete root.dataset.theme;
    if (meta) meta.content = light ? '#ffffff' : '#0d0d0c';
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch { /* private mode */ }
    label();
  };
  label();
  btns.forEach((b) => b.addEventListener('click', (e) => {
    const light = root.dataset.theme !== 'light';
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
    if (!doc.startViewTransition || reduced || document.hidden) return apply(light);
    const r = b.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('theme-vt');
    const vt = doc.startViewTransition(() => apply(light));
    vt.ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
    // if the browser skips the transition, still switch
    vt.finished.catch(() => {}).finally(() => { root.classList.remove('theme-vt'); if ((root.dataset.theme === 'light') !== light) apply(light); });
  }));
}

/* Header: a frosted bar once the page moves, tinted to match the section underneath */
function setupHeader() {
  const header = $('.site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const under = new Map<Element, boolean>();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => under.set(e.target, e.isIntersecting));
    const hit = [...under].filter(([, on]) => on).map(([el]) => el);
    root.classList.toggle('on-accent', hit.some((el) => el.classList.contains('contact')));
  }, { rootMargin: '-3% 0px -94% 0px' });
  $$('.contact').forEach((el) => io.observe(el));
}

/* Reading line: each section name's rule fills from 0 to 1 while that section passes the middle of the screen */
function setupReadingLines() {
  const items = $$('.section-label').map((label) => {
    const section = label.closest<HTMLElement>('section') ?? label.parentElement!;
    // pinned sections scroll inside a spacer, which holds the real scroll length
    return { label, box: () => (section.parentElement?.classList.contains('pin-spacer') ? section.parentElement : section) };
  });
  if (!items.length) return;
  let queued = false;
  const update = () => {
    queued = false;
    const mid = innerHeight / 2;
    // the last section can never reach the middle, so the bottom of the page completes it
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const reads = items.map(({ box }) => {
      const r = box().getBoundingClientRect();
      if (atEnd && r.top < innerHeight) return 1;
      return Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height)));
    });
    items.forEach(({ label }, i) => label.style.setProperty('--read', reads[i].toFixed(3)));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}

/* Scroll story: whichever step crosses the middle of the screen sets the chart's scene */
function setupStory() {
  const fig = $('.story-fig');
  const steps = $$('.story-step');
  if (!fig || !steps.length) return;
  // the story reel: one segment per scene, filled up to the scene on screen
  const reel = document.createElement('div');
  reel.className = 'story-reel';
  reel.setAttribute('aria-hidden', 'true');
  const segs = steps.map(() => reel.appendChild(document.createElement('i')));
  const count = Object.assign(document.createElement('p'), { className: 'story-reel-n mono' });
  fig.append(reel, count);
  const show = (step: HTMLElement) => {
    const idx = steps.indexOf(step);
    segs.forEach((g, i) => { g.classList.toggle('done', i < idx); g.classList.toggle('now', i === idx); });
    count.innerHTML = `<b>${String(idx + 1).padStart(2, '0')}</b> / ${String(steps.length).padStart(2, '0')}`;
    steps.forEach((s) => s.classList.toggle('is-on', s === step));
    const k = step.dataset.step ?? '';
    fig.dataset.step = k;
    // chart pieces list the steps they belong to
    fig.querySelectorAll<SVGElement>('[data-show]').forEach((el) => el.classList.toggle('is-on', (el.dataset.show ?? '').split(' ').includes(k)));
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) show(e.target as HTMLElement); });
  }, { rootMargin: matchMedia('(max-width: 899px)').matches ? '-74% 0px -24% 0px' : '-48% 0px -48% 0px' });
  steps.forEach((s) => io.observe(s));
  show(steps[0]);
}

// Work preview: the project in front plays its story (question, problem, chart, what I built, chart, play).
// It runs while the preview is on screen; tapping the outer thirds steps, press and hold pauses.
const TILE_MS = 3200;
function setupShotStories() {
  const screen = $('.work-stage');
  const shots = $$('.work-stage .panel');
  if (!screen || !shots.length || reduced) return;
  type Play = { k: number; timer: number; start: number; left: number };
  let visible = false;
  const playing = new Map<HTMLElement, Play>();
  const tiles = (shot: HTMLElement) => $$('.panel-tiles .tile', shot);
  const run = (shot: HTMLElement, st: Play, ms: number) => {
    clearTimeout(st.timer);
    st.start = performance.now();
    st.left = ms;
    st.timer = window.setTimeout(() => show(shot, st.k + 1), ms);
  };
  const show = (shot: HTMLElement, idx: number) => {
    const n = tiles(shot).length + 1;
    const k = ((idx % n) + n) % n;
    const st = playing.get(shot) ?? { k, timer: 0, start: 0, left: TILE_MS };
    st.k = k;
    playing.set(shot, st);
    shot.dataset.tile = String(k);
    shot.classList.remove('is-held');
    tiles(shot).forEach((t, i) => t.classList.toggle('is-on', i === k - 1));
    // chart tiles stay up longer than the text tiles
    const ms = Number(tiles(shot)[k - 1]?.dataset.ms ?? TILE_MS);
    shot.style.setProperty('--tile-ms', `${ms}ms`);
    $$('.panel-reel i', shot).forEach((g, i) => {
      g.className = '';
      if (i === k) { void g.offsetWidth; g.className = 'now'; } else if (i < k) g.className = 'done';
    });
    run(shot, st, ms);
  };
  const stop = (shot: HTMLElement) => {
    clearTimeout(playing.get(shot)?.timer);
    playing.delete(shot);
    delete shot.dataset.tile;
    shot.classList.remove('is-held');
    tiles(shot).forEach((t) => t.classList.remove('is-on'));
    $$('.panel-reel i', shot).forEach((g) => (g.className = ''));
  };
  // only the shot in front plays, and only while the preview is on screen; a new project opens on its artwork, then tells its story
  const sync = () => shots.forEach((shot) => {
    const on = visible && shot.classList.contains('is-on') && !document.hidden;
    if (on && !playing.has(shot)) show(shot, 0);
    else if (!on && playing.has(shot)) stop(shot);
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.4 }).observe(screen);
  const mo = new MutationObserver(sync);
  shots.forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ['class'] }));
  document.addEventListener('visibilitychange', sync);

  shots.forEach((shot) => {
    const media = $('.panel-media', shot);
    if (!media) return;
    let hold = 0, held = false;
    const release = () => {
      clearTimeout(hold);
      const st = playing.get(shot);
      if (!shot.classList.contains('is-held') || !st) return;
      shot.classList.remove('is-held');
      run(shot, st, st.left);
    };
    media.addEventListener('pointerdown', (e) => {
      const st = playing.get(shot);
      if (!st || e.button > 0) return;
      held = false;
      hold = window.setTimeout(() => {
        held = true;
        clearTimeout(st.timer);
        st.left = Math.max(0, st.left - (performance.now() - st.start));
        shot.classList.add('is-held');
      }, 240);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => media.addEventListener(t, release));
    media.addEventListener('click', (e) => {
      const st = playing.get(shot);
      if (!st) return;
      if (held) { e.preventDefault(); held = false; return; }
      const zone = (e.target as Element).closest<HTMLElement>('[data-step]');
      if (!zone) return;
      e.preventDefault();
      show(shot, st.k + Number(zone.dataset.step));
    });
  });
}

setupCopy();
setupTheme();
setupHeader();
setupReadingLines();
setupClock();
setupNumberNotes();
setupZigzag();
setupStory();
setupShotStories();
setupFinder();
setupDepth();

if (reduced) {
  root.classList.add('reduced', 'loader-done');
  const canvas = $<HTMLCanvasElement>('.hero-field');
  if (canvas) openingField(canvas, false);
  const back = returningTo();
  // after the browser's own jump to #work
  const land = () => requestAnimationFrame(() => { back?.scrollIntoView({ block: 'center', behavior: 'instant' }); root.classList.remove('returning'); });
  if (document.readyState === 'complete') land(); else addEventListener('load', land, { once: true });
} else if (!$('.hero')) {
  initLite();
} else {
  initMotion();
}

/* The opening's dots: a 3D landscape, or the flat field where the browser has no 3D */
function openingField(canvas: HTMLCanvasElement, animate: boolean) {
  const land = createLandscape(canvas, { animate });
  if (land) return land;
  // a canvas that was asked for 3D cannot be used flat any more
  const flat = canvas.cloneNode() as HTMLCanvasElement;
  canvas.replaceWith(flat);
  const field = createField(flat, { animate });
  if (!animate) field.setProgress(0.5);
  return { ...field, enter() {} };
}

/* Back from a project page: the panel of that project (public/page-transition.js sets the class) */
function returningTo(): HTMLElement | null {
  if (!root.classList.contains('returning')) return null;
  let slug = '';
  try { slug = sessionStorage.getItem('rs-back') ?? ''; sessionStorage.removeItem('rs-back'); } catch { /* storage unavailable */ }
  return $(`.panel-media[href*="/work/${CSS.escape(slug)}/"]`)?.closest<HTMLElement>('.panel') ?? null;
}

/* Depth: the artwork leans towards the cursor in layers. The values only change while the cursor moves. */
function setupDepth() {
  if (reduced || !finePointer) return;
  $$('.work-stage, .case-stage').forEach((el) => {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const step = () => {
      raf = 0;
      x += (tx - x) * 0.1; y += (ty - y) * 0.1;
      el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3));
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.004) raf = requestAnimationFrame(step);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1; ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      go();
    }, { passive: true });
    el.addEventListener('pointerleave', () => { tx = ty = 0; go(); });
  });
}

/* Finder: every tool logo opens it with that tool; Ctrl K, / and the header button open it empty */
function setupFinder() {
  const dlg = $<HTMLDialogElement>('.finder');
  if (!dlg) return;
  const input = $<HTMLInputElement>('input', dlg)!, count = $('.finder-count', dlg)!, none = $('.finder-none', dlg)!, list = $('.finder-list', dlg)!;
  const rows = $$('li[data-text]', dlg), groups = $$('[data-group]', dlg), tools = $$<HTMLButtonElement>('[data-tool]', dlg);
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const show = (label: string, test: ((text: string) => boolean) | null) => {
    let n = 0;
    rows.forEach((li) => {
      const on = !test || test(li.dataset.text!);
      li.hidden = !on;
      if (on) li.style.setProperty('--i', String(Math.min(n++, 12)));
    });
    groups.forEach((g) => { g.hidden = !g.querySelector('li:not([hidden])'); });
    tools.forEach((b) => b.setAttribute('aria-pressed', String(!!label && same(b.dataset.tool!, label))));
    none.hidden = n > 0;
    count.textContent = test ? `${label}: ${n} ${n === 1 ? count.dataset.one : count.dataset.many}` : count.dataset.all ?? '';
    list.scrollTop = 0;
    // restart the small entrance of the rows
    list.classList.remove('is-in'); void list.offsetWidth; list.classList.add('is-in');
  };
  const tool = (label: string, source: string) => { const re = new RegExp(source); input.value = label; show(label, (text) => re.test(text)); };
  // short words only at the start of a word ("rag" is not in "average"); long ones anywhere, for German compounds
  const found = (text: string, w: string) => {
    for (let i = text.indexOf(w); i >= 0; i = text.indexOf(w, i + 1)) if (w.length > 4 || !i || !/[\p{L}\p{N}]/u.test(text[i - 1])) return true;
    return false;
  };
  const typed = () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const known = tools.find((b) => same(b.dataset.tool!, input.value.trim()));
    if (known) return tool(known.dataset.tool!, known.dataset.re!);
    show(input.value.trim(), words.length ? (text) => words.every((w) => found(text, w)) : null);
  };
  const open = (label = '', source = '') => {
    if (label) tool(label, source); else { input.value = ''; show('', null); }
    if (!dlg.open) dlg.showModal();
    document.dispatchEvent(new CustomEvent('finder', { detail: true }));
    // with a tool chosen the answers matter, not the keyboard
    if (!label) input.focus();
  };
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement | SVGElement>('[data-find]');
    if (el) { e.preventDefault(); open(el.dataset.find, el.dataset.re); }
  });
  addEventListener('keydown', (e) => {
    const typing = (e.target as Element).closest?.('input, textarea, [contenteditable]');
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !dlg.open)) { e.preventDefault(); if (dlg.open) dlg.close(); else open(); }
  });
  tools.forEach((b) => b.addEventListener('click', () => (b.getAttribute('aria-pressed') === 'true' ? open() : tool(b.dataset.tool!, b.dataset.re!))));
  input.addEventListener('input', typed);
  $('.finder-close', dlg)!.addEventListener('click', () => dlg.close());
  // a click beside the box closes it, also where the browser does not know closedby yet
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  // a link to a section of this page: close first, then travel there
  dlg.addEventListener('click', (e) => { if ((e.target as Element).closest('a[href^="#"]')) { dlg.close(); document.dispatchEvent(new CustomEvent('finder', { detail: false })); } });
  dlg.addEventListener('close', () => document.dispatchEvent(new CustomEvent('finder', { detail: false })));
}

/* Case pages: smooth scroll, cursor and a light entrance */
function initLite() {
  root.classList.add('loader-done');
  const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -40, duration: 1.4 } });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('finder', (e) => { if ((e as CustomEvent).detail) lenis.stop(); else lenis.start(); });
  if (finePointer) { buildCursor(); buildMagnetic(); }
  buildHeaderHide();
  // after a page transition the card is already standing: only the words come in
  const arrived = root.classList.contains('arrived');
  gsap.from(arrived ? '.case-back, .case-meta, .case-hero h1, .case-sum > div:first-child, .case-side .tags' : '.case-hero > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, delay: arrived ? 0.25 : 0 });
  if (!arrived) gsap.from('.case-stage', { clipPath: 'inset(8% 6% 0% 6% round 26px)', duration: 1.4, ease: 'expo.out', clearProps: 'clipPath' });
  gsap.fromTo('.case-art .exhibit-art', { yPercent: 0 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.case-stage', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.case-body article, .case-links').forEach((el) => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
}

/* ───── Motion ───── */
function initMotion() {
  root.classList.add('motion');

  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  document.addEventListener('finder', (e) => { if ((e as CustomEvent).detail) lenis.stop(); else lenis.start(); });
  const back = returningTo();
  if (!location.hash || back) { history.scrollRestoration = 'manual'; window.scrollTo(0, 0); }

  // Smooth in-page anchors
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href')!;
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    lenis.scrollTo(target as number | HTMLElement, { duration: 1.6, easing: (x: number) => 1 - Math.pow(1 - x, 4) });
    if (target instanceof HTMLElement) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });

  const field = openingField($<HTMLCanvasElement>('.hero-field')!, true);
  const heroChars = new SplitText('.hero-name', { type: 'chars', charsClass: 'char' }).chars;

  runLoader(() => {
    root.classList.add('loader-done');
    lenis.start();
    field.enter();
  }, heroChars, !!back);

  const start = () => {
    // Each section is isolated: a failure in one must never leave the page half-built.
    const steps: [string, () => void][] = [
      ['hero', () => buildHero(field)],
      ['reveals', buildReveals],
      ['work', () => buildWork(lenis)],
      ['cards', buildCards],
      ['timeline', buildTimeline],
      ['headerHide', buildHeaderHide],
      ['papers', buildPapers],
      ['certs', () => buildCerts(lenis)],
      ['network', buildNetwork],
    ];
    if (finePointer) steps.push(['cursor', buildCursor], ['magnetic', buildMagnetic]);
    for (const [name, fn] of steps) {
      try { fn(); } catch (err) { console.error(`[motion] ${name} failed`, err); }
    }
    // pins are created in section order, but other triggers were made first: sort by position before refreshing
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    if (back) {
      const y = workPosition(back);
      if (y !== null) lenis.scrollTo(y, { immediate: true, force: true }); else back.scrollIntoView({ block: 'center' });
      ScrollTrigger.update();
      requestAnimationFrame(() => root.classList.remove('returning'));
    }
    watchHeight();
  };
  // Late fonts, images or opened notes can change the page height after the pins were measured.
  // Pins below would then start and end in the wrong place, so measure again when the height changes.
  const watchHeight = () => {
    let measured = document.body.offsetHeight, timer = 0;
    ScrollTrigger.addEventListener('refresh', () => { measured = document.body.offsetHeight; });
    new ResizeObserver(() => {
      if (Math.abs(document.body.offsetHeight - measured) < 2) return;
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    }).observe(document.body);
  };
  const fontsReady = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  fontsReady.then(start);
  addEventListener('load', () => ScrollTrigger.refresh());
}

function runLoader(done: () => void, heroChars: Element[] = [], skip = false) {
  const loader = skip ? null : $('.loader');
  if (skip) $('.loader')?.remove();
  gsap.set(heroChars, { yPercent: 105 });
  const reveal = () => gsap.to(heroChars, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.035 });
  if (!loader) { reveal(); done(); return; }

  let seen = false;
  try { seen = sessionStorage.getItem('rs-seen') === '1'; sessionStorage.setItem('rs-seen', '1'); } catch { /* storage unavailable */ }

  const num = $('.loader-num', loader)!;
  const words = $$('.loader-words span', loader);
  const counter = { v: 0 };
  const dur = seen ? 0.5 : 2.4;
  const tl = gsap.timeline({ onComplete: done });
  tl.to(counter, { v: 100, duration: dur, ease: 'power2.inOut', onUpdate: () => (num.textContent = String(Math.round(counter.v))) }, 0)
    .to('.loader-bar i', { scaleX: 1, duration: dur, ease: 'power2.inOut' }, 0);
  if (!seen) {
    // one word at a time: each fully leaves before the next arrives
    const step = dur / words.length;
    gsap.set(words, { yPercent: 100, opacity: 0 });
    words.forEach((w, i) => {
      tl.fromTo(w, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.28, ease: 'expo.out', immediateRender: false }, i * step);
      if (i < words.length - 1) tl.to(w, { yPercent: -100, opacity: 0, duration: 0.2, ease: 'power2.in' }, (i + 1) * step - 0.2);
    });
  }
  tl.to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=0.1')
    .add(reveal, '-=0.45');
}

function buildHero(field: { setProgress: (p: number) => void }) {
  // Intro: headline and sub line rise in after the loader
  gsap.from('.hero-title > [aria-hidden]', { y: 60, opacity: 0, duration: 1.3, ease: 'expo.out', delay: 0.15 });
  gsap.from('.hero-sub, .hero-legend', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.4 });
  buildRotator();

  const name = $('.hero-name')!;
  const chars = $$('.char', name);
  const logo = $('.site-header .logo')!;
  const logoRs = $('.logo-rs', logo) ?? logo;
  // "ROHIT SURYAA" split into chars: keep the R (0) and the S (5), fold the rest away mid flight
  const folding = chars.filter((_, i) => i !== 0 && i !== 5);
  const hero = $('.hero')!;

  // Scroll, desktop: the curve settles first, then the big name shrinks and flies into the header logo.
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (min-height: 600px)', () => {
    // geometry of the untransformed name inside the (pinned) hero, and of the logo it lands on
    const geo = () => {
      // offsetLeft/Top are layout values (unaffected by the running transform), relative to offsetParent
      const op = (name.offsetParent as HTMLElement).getBoundingClientRect();
      const hr = hero.getBoundingClientRect();
      const left = op.left - hr.left + name.offsetLeft;
      const top = op.top - hr.top + name.offsetTop;
      const height = name.offsetHeight;
      const lr = logoRs.getBoundingClientRect();
      // match the letter size of the mark, then centre on it vertically
      const scale = (parseFloat(getComputedStyle(logoRs).fontSize) * 1.05) / parseFloat(getComputedStyle(name).fontSize);
      return { x: lr.left - left, y: lr.top + lr.height / 2 - (top + (height * scale) / 2), scale };
    };
    gsap.set(logo, { autoAlpha: 0 });
    // the menu waits too: it comes in with the logo, once the name has landed
    root.classList.add('hero-flight');
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero, start: 'top top', end: '+=110%', pin: true, scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: (self) => {
          field.setProgress(self.progress / 0.5);
          root.classList.toggle('signal-found', self.progress > 0.38);
          root.classList.toggle('hero-landed', self.progress > 0.9);
        },
      },
    })
      .to({}, { duration: 0.5 }, 0)
      .to('.hero-legend', { autoAlpha: 0, duration: 0.1 }, 0.45)
      // clear the headline out of the flight path
      .to('.hero-main', { autoAlpha: 0, y: -50, duration: 0.18, ease: 'power2.in' }, 0.5)
      .to(chars, { scaleY: 0.45, transformOrigin: '50% 100%', stagger: { each: 0.012, from: 'center' }, duration: 0.18, ease: 'power2.in' }, 0.48)
      .to(name, {
        x: () => geo().x, y: () => geo().y, scale: () => geo().scale,
        transformOrigin: '0% 0%', duration: 0.42, ease: 'power3.inOut',
      }, 0.52)
      .to(chars, { scaleY: 1, stagger: { each: 0.01, from: 'edges' }, duration: 0.22, ease: 'back.out(2)' }, 0.66)
      // max-width (not width) so letters keep their natural size until they fold, even while the hover changes their weight
      .fromTo(name, { wordSpacing: '0em' }, { wordSpacing: '-0.3em', duration: 0.2, ease: 'power2.inOut', immediateRender: false }, 0.62)
      .fromTo(folding, { maxWidth: '1.2em', opacity: 1 }, { maxWidth: '0em', opacity: 0, stagger: { each: 0.012, from: 'end' }, duration: 0.2, ease: 'power2.inOut', immediateRender: false }, 0.6)
      .to(name, { autoAlpha: 0, duration: 0.06 }, 0.94)
      .to(logo, { autoAlpha: 1, duration: 0.06 }, 0.94);
    return () => root.classList.remove('hero-flight', 'hero-landed');
  });

  // Scroll, phones and short screens: no pin, so the letters squash flat one by one as the hero leaves.
  mm.add('(max-width: 899px), (max-height: 599px)', () => {
    ScrollTrigger.create({
      trigger: hero, start: 'top top', end: 'bottom top',
      onUpdate: (self) => {
        field.setProgress(self.progress * 2.2);
        root.classList.toggle('signal-found', self.progress > 0.35);
      },
    });
    gsap.to(chars, {
      scaleY: 0.15, transformOrigin: '50% 100%', ease: 'none',
      stagger: { each: 0.05, from: 'edges' },
      scrollTrigger: { trigger: name, start: 'top 85%', end: 'bottom top', scrub: true },
    });
  });

  // Hover, fine pointers: letters near the cursor thin out, the rest stay heavy.
  if (finePointer) {
    let px = -9999, py = -9999, raf = 0;
    const update = () => {
      raf = 0;
      for (const c of chars) {
        const r = c.getBoundingClientRect();
        const dx = r.left + r.width / 2 - px, dy = r.top + r.height / 2 - py;
        const k = Math.exp(-(dx * dx + dy * dy) / (2 * 250 * 250));
        gsap.to(c, { '--w': 800 - 600 * k, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      }
    };
    hero.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(update); });
    hero.addEventListener('pointerleave', () => { px = py = -9999; if (!raf) raf = requestAnimationFrame(update); });
  }
}

// Cycles the accent word in the headline; the box width follows each word.
function buildRotator() {
  const rot = $('.rotator');
  if (!rot) return;
  const words = $$('.rot-word', rot);
  let i = 0;
  gsap.set(words, { yPercent: 0, opacity: 0 });
  gsap.set(words[0], { opacity: 1 });
  const fit = () => gsap.set(rot, { width: words[i].offsetWidth });
  fit();
  document.fonts?.ready.then(fit);
  const next = () => {
    const cur = words[i];
    i = (i + 1) % words.length;
    const nxt = words[i];
    gsap.timeline()
      .to(cur, { yPercent: -100, opacity: 0, duration: 0.45, ease: 'power3.in' }, 0)
      .fromTo(nxt, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, 0.35)
      .to(rot, { width: nxt.offsetWidth, duration: 0.7, ease: 'expo.inOut' }, 0.15);
  };
  let timer = setInterval(next, 2200);
  document.addEventListener('visibilitychange', () => {
    clearInterval(timer);
    if (!document.hidden) timer = setInterval(next, 2200);
  });
  addEventListener('resize', fit);
}

function buildReveals() {
  // Word-by-word fill on the manifesto
  $$('[data-fill]').forEach((el) => {
    new SplitText(el, { type: 'words', wordsClass: 'word', ignore: '.org' });
    // one value runs through the sentence, so the parts always fill in reading order
    const parts = $$('.word, .org', el).filter((e) => !e.querySelector('.org'));
    const at = { v: 0 };
    const pop = gsap.parseEase('back.out(1.8)'), clamp = gsap.utils.clamp(0, 1);
    const render = () => parts.forEach((part, i) => {
      if (part.matches('.org')) {
        const k = clamp((at.v - i) / 3), s = pop(k);
        // the comma behind a logo comes with it
        part.closest<HTMLElement>('.org-wrap')!.style.opacity = String(Math.min(1, k * 2.5));
        part.style.transform = k === 1 ? '' : `rotateX(${(s - 1) * 95}deg) scale(${0.6 + 0.4 * s})`;
      } else part.style.opacity = String(0.12 + 0.88 * clamp((at.v - i) / 1.6));
    });
    render();
    gsap.to(at, { v: parts.length + 3, ease: 'none', onUpdate: render, scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: 0.4 } });
  });

  // Masked line reveals on headings
  $$('[data-split], .work-intro h2, .contact-title, .principles .card h3').forEach((el) => {
    const split = new SplitText(el, { type: 'lines', linesClass: 'split-line', mask: 'lines' });
    gsap.from(split.lines, {
      yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });

  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%', once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, overwrite: true }),
  });

  // Counters
  $$('.num[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix ?? '';
    const padTo = Number(el.dataset.pad ?? 0);
    const locale = el.dataset.locale ?? 'en-US';
    const o = { v: 0 };
    const render = () => {
      const n = Math.round(o.v);
      el.textContent = (padTo ? String(n).padStart(padTo, '0') : n.toLocaleString(locale)) + suffix;
    };
    render();
    gsap.to(o, { v: target, duration: 2, ease: 'expo.out', onUpdate: render, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  // Portrait: opens from a narrow slit, then drifts with parallax
  gsap.fromTo('.about-portrait-inner', { clipPath: 'inset(18% 30% 18% 30% round 16px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 16px)', ease: 'power2.out',
    scrollTrigger: { trigger: '.about-portrait', start: 'top 90%', end: 'top 35%', scrub: 0.6 },
  });
  gsap.fromTo('.about-portrait img', { yPercent: -12, scale: 1.25 }, {
    yPercent: 0, scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.about-portrait', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  // Page progress bar
  gsap.to('.scroll-progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
}

// Work: the section pins, the index stays on the left and the scroll walks through the projects.
// A new project wipes up over the last one. The wipe runs on its own clock instead of being tied to the wheel,
// so it is always smooth and the stage never rests half way between two projects.
let workPosition: (panel: HTMLElement) => number | null = () => null;
function buildWork(lenis: Lenis) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (min-height: 600px)', () => {
    root.classList.add('motion-h');
    const panels = $$('.work-stage .panel');
    const items = $$('.work-list li');
    const links = $$<HTMLAnchorElement>('.work-list a');
    const count = $('.work-count')!;
    const rail = $('.work-rail i')!;
    const n = panels.length;
    const FULL = 'inset(0% 0% 0% 0% round 18px)';
    let cur = -1, z = 1;
    const part = (p: HTMLElement, s: string) => $(s, p)!;
    // only the project in front (and the one it covers) is painted
    const settle = () => panels.forEach((p, k) => {
      if (k === cur) return;
      gsap.set(p, { autoAlpha: 0 });
      gsap.set(part(p, '.panel-media'), { scale: 1, opacity: 1 });
    });
    const go = (i: number) => {
      if (i === cur) return;
      const prev = panels[cur], next = panels[i], up = i > cur;
      cur = i;
      items.forEach((li, k) => li.classList.toggle('is-active', k === i));
      panels.forEach((p, k) => { p.inert = k !== i; p.classList.toggle('is-on', k === i); });
      count.textContent = String(i + 1).padStart(2, '0');
      const media = part(next, '.panel-media'), info = part(next, '.panel-info');
      gsap.killTweensOf(panels.flatMap((p) => [p, part(p, '.panel-media'), part(p, '.panel-info'), part(p, '.panel-art')]));
      gsap.set(next, { autoAlpha: 1, zIndex: ++z });
      gsap.set(media, { scale: 1, opacity: 1 });
      if (!prev) { gsap.set(media, { clipPath: FULL }); settle(); return; }
      panels.forEach((p) => { if (p !== next && p !== prev) gsap.set(p, { autoAlpha: 0 }); });
      gsap.set(prev, { autoAlpha: 1 });
      gsap.set(part(prev, '.panel-media'), { clipPath: FULL });
      gsap.to(part(prev, '.panel-media'), { scale: 0.93, opacity: 0.25, duration: 0.9, ease: 'power3.inOut' });
      gsap.to(part(prev, '.panel-info'), { y: up ? -24 : 24, opacity: 0, duration: 0.25, ease: 'power2.in' });
      gsap.fromTo(media, { clipPath: up ? 'inset(100% 0% 0% 0% round 18px)' : 'inset(0% 0% 100% 0% round 18px)' }, { clipPath: FULL, duration: 0.9, ease: 'power3.inOut', onComplete: settle });
      gsap.fromTo(part(next, '.panel-art'), { scale: 1.3, yPercent: up ? 12 : -12 }, { scale: 1, yPercent: 0, duration: 1.2, ease: 'power3.out' });
      gsap.fromTo(info, { y: up ? 36 : -36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.32, ease: 'expo.out' });
    };
    go(0);
    const at = (p: number) => Math.min(n - 1, Math.floor(p * n));
    const st = ScrollTrigger.create({
      trigger: '.work-pin', start: 'top top', end: () => `+=${n * innerHeight * 0.55}`,
      pin: true, invalidateOnRefresh: true,
      onUpdate: (self) => { rail.style.transform = `scaleX(${self.progress.toFixed(4)})`; go(at(self.progress)); },
      onRefresh: (self) => go(at(self.progress)),
    });
    // where to scroll to so that this project stands on the stage
    workPosition = (panel) => st.start + (st.end - st.start) * ((panels.indexOf(panel) + 0.5) / n);
    // index links jump to their project
    const onClick = (e: MouseEvent) => {
      e.preventDefault();
      const i = Number((e.currentTarget as HTMLElement).dataset.index);
      lenis.scrollTo(st.start + (st.end - st.start) * ((i + 0.5) / n), { duration: 1.1 });
    };
    links.forEach((l) => l.addEventListener('click', onClick));
    return () => {
      st.kill();
      workPosition = () => null;
      root.classList.remove('motion-h');
      links.forEach((l) => l.removeEventListener('click', onClick));
      panels.forEach((p) => {
        p.inert = false;
        gsap.killTweensOf([p, part(p, '.panel-media'), part(p, '.panel-info'), part(p, '.panel-art')]);
        gsap.set([p, part(p, '.panel-media'), part(p, '.panel-info'), part(p, '.panel-art')], { clearProps: 'all' });
      });
    };
  });

  mm.add('(max-width: 899px), (max-height: 599px)', () => {
    $$('.panel').forEach((panel) => {
      gsap.from($('.panel-media', panel), { clipPath: 'inset(30% 8% 0% 8% round 18px)', duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: panel, start: 'top 90%', once: true } });
      gsap.from($('.panel-info', panel), { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: panel, start: 'top 75%', once: true } });
    });
  });
}

function buildCards() {
  const cards = $$('.card');
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return;
    const st = { trigger: next, start: 'top 85%', end: 'top 35%', scrub: true };
    gsap.to(card, { scale: 0.92 + i * 0.03, rotationX: -6, transformPerspective: 1400, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: st });
    // covered cards drop their content so only a clean edge peeks out behind the next card
    gsap.to(card.children, { opacity: 0, ease: 'none', scrollTrigger: st });
  });
  cards.forEach((card) => {
    const glyph = $('.card-glyph', card);
    if (glyph) gsap.from(glyph.children, { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', stagger: 0.05, duration: 0.8, ease: 'back.out(2)', scrollTrigger: { trigger: card, start: 'top 70%', once: true } });
  });
}

// Phones: the solid header slides away while scrolling down and returns on the way up.
function buildHeaderHide() {
  const header = $('.site-header');
  if (!header) return;
  const mm = gsap.matchMedia();
  mm.add('(max-width: 899px)', () => {
    const st = ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (self) => header.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 140),
    });
    return () => { st.kill(); header.classList.remove('is-hidden'); };
  });
}


function buildTimeline() {
  // S line: the point glides from one entry's dot to the next between the moments they light up.
  // A heavy scrub makes it trail the scroll a little, so it moves slowly and smoothly.
  const items = $$('.timeline > li');
  // one part per bend, plus the tail after the last entry
  const parts = items.map(() => ({ f: 0 }));
  parts.forEach((part, i) => {
    gsap.to(part, {
      f: 1, ease: 'none',
      scrollTrigger: { trigger: items[i], start: 'top 66%', endTrigger: items[i + 1] ?? '.timeline', end: items[i + 1] ? 'top 66%' : 'bottom 70%', scrub: 1.6 },
      onUpdate: () => { zigT = parts.reduce((sum, q) => sum + q.f, 0); zigAt(zigPos()); },
    });
  });
  gsap.to('.timeline-line i', {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 65%', end: 'bottom 65%', scrub: true },
  });
  $$('.timeline > li').forEach((li) => {
    ScrollTrigger.create({ trigger: li, start: 'top 66%', toggleClass: 'is-active' , end: 'max' });
  });
}

// The two papers lie across each other, then slide apart and straighten while their figures draw themselves.
function buildPapers() {
  const desk = $('.papers-desk');
  if (!desk) return;
  const sheets = $$('.paper', desk);
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width: 900px)', narrow: '(max-width: 899px)' }, (ctx) => {
    const wide = ctx.conditions!.wide;
    sheets.forEach((sheet, i) => {
      const side = i ? 1 : -1;
      gsap.fromTo(sheet, { rotation: side * (wide ? 8 : 3), xPercent: wide ? -side * 38 : 0, y: wide ? 90 : 40 }, {
        rotation: 0, xPercent: 0, y: 0, ease: 'power2.out',
        scrollTrigger: { trigger: wide ? desk : sheet, start: 'top 92%', end: wide ? 'top 34%' : 'top 45%', scrub: 0.6 },
      });
      const p = { v: 0 };
      gsap.to(p, {
        v: 1, ease: 'none', onUpdate: () => sheet.style.setProperty('--p', p.v.toFixed(3)),
        scrollTrigger: { trigger: wide ? desk : sheet, start: wide ? 'top 55%' : 'top 60%', end: wide ? 'top 8%' : 'top 12%', scrub: 0.6 },
      });
      sheet.style.setProperty('--p', '0');
    });
    return () => sheets.forEach((s) => s.style.removeProperty('--p'));
  });
}

// The certificate shelf: pinned, one column opens after the other. A click or Enter on a column scrolls to its place.
// The company's logo stands on the open poster as a solid 3D object (scripts/logo3d.ts, loaded shortly before it is needed).
function buildCerts(lenis: Lenis) {
  const section = $('.certs'), shelf = $('.shelf');
  if (!section || !shelf) return;
  const cols = $$<HTMLDetailsElement>('details', shelf);
  const n = cols.length;

  let stage: { show: (slot: HTMLElement, logo: string) => void; drift: (v: number) => void } | null = null;
  const showOpen = () => {
    const open = cols.find((d) => d.open), slot = open && $('.poster-3d', open);
    if (stage && slot) stage.show(slot, slot.dataset.logo!);
  };
  new IntersectionObserver((entries, io) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    import('./logo3d').then(({ createLogoStage }) => { stage = createLogoStage(section); showOpen(); }).catch(() => { /* the flat logos stay */ });
  }, { rootMargin: '120% 0px' }).observe(section);
  cols.forEach((d) => d.addEventListener('toggle', () => { if (d.open) showOpen(); }));

  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px) and (min-height: 640px)', () => {
    section.classList.add('is-pinned');
    shelf.dataset.pinned = '1';
    let at = -1, jumping = false;
    const open = (i: number) => { if (i !== at) { at = i; cols[i].open = true; } };
    const render = (progress: number) => {
      if (jumping) return;
      const pos = progress * (n - 1);
      open(Math.round(pos));
      stage?.drift(pos - at);
    };
    const st = ScrollTrigger.create({
      trigger: section, start: 'top top', end: () => `+=${(n - 1) * innerHeight * 0.42}`,
      pin: true, invalidateOnRefresh: true,
      onUpdate: (self) => render(self.progress), onRefresh: (self) => render(self.progress),
    });
    const onClick = (e: MouseEvent) => {
      const i = cols.findIndex((d) => d.contains(e.target as Node) && (e.target as Element).closest('summary'));
      if (i < 0) return;
      e.preventDefault();
      open(i);
      jumping = true;
      stage?.drift(0);
      lenis.scrollTo(st.start + (st.end - st.start) * (i / (n - 1)), { duration: 0.9, force: true, onComplete: () => { jumping = false; } });
    };
    // scrolling by hand during a jump takes over again
    const release = () => { jumping = false; };
    shelf.addEventListener('click', onClick);
    addEventListener('wheel', release, { passive: true });
    return () => {
      st.kill(); shelf.removeEventListener('click', onClick); removeEventListener('wheel', release);
      section.classList.remove('is-pinned'); delete shelf.dataset.pinned;
    };
  });
}

// The toolkit network: pin the section and move a camera down through the layers.
// Edges between two layers draw in as the signal passes; the copy on the left follows the current layer.
function buildNetwork() {
  const section = $('.network');
  const svg = $<SVGSVGElement>('.net-svg');
  if (!section || !svg) return;
  const view = $('.net-view')!;
  const count = $('.net-count b')!;
  const copy = $$('.net-layer');
  const layerGroups = $$('.net-nodes', svg);
  const edgeGroups = $$('.net-edges', svg).map((g) => $$<SVGPathElement>('.edge-lit', g));
  const n = layerGroups.length;
  const top = Number(svg.dataset.top), gap = Number(svg.dataset.gap), vbW = Number(svg.dataset.w);

  root.classList.add('motion-net');
  let current = -1;
  const show = (idx: number) => {
    if (idx === current) return;
    const prev = copy[current];
    current = idx;
    count.textContent = String(idx + 1).padStart(2, '0');
    // the old layer text is gone before the new one arrives, so they never overlap
    copy.forEach((c) => { if (c !== prev && c !== copy[idx]) gsap.set(c, { autoAlpha: 0 }); });
    if (prev) gsap.to(prev, { autoAlpha: 0, y: -20, duration: 0.18, ease: 'power2.in', overwrite: true });
    gsap.fromTo(copy[idx], { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'expo.out', delay: prev ? 0.2 : 0, overwrite: true });
  };

  const render = (f: number) => {
    // camera: keep the travelling layer at the vertical centre of the view
    const scale = svg.clientWidth / vbW;
    const y = view.clientHeight / 2 - (top + f * gap) * scale;
    gsap.set(svg, { y });
    edgeGroups.forEach((paths, i) => {
      const t = gsap.utils.clamp(0, 1, f - i);
      for (const path of paths) path.style.strokeDashoffset = String(1 - t);
    });
    const idx = Math.round(f);
    layerGroups.forEach((g, i) => {
      g.classList.toggle('is-on', i <= f + 0.05);
      g.classList.toggle('is-current', i === idx);
    });
    show(idx);
  };

  const st = ScrollTrigger.create({
    trigger: section, start: 'top top', end: () => `+=${(n - 1) * innerHeight * 0.75}`,
    pin: '.net-pin', scrub: true, invalidateOnRefresh: true,
    snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.1, ease: 'power2.inOut' },
    onUpdate: (self) => render(self.progress * (n - 1)),
    onRefresh: (self) => render(self.progress * (n - 1)),
  });
  render(st.progress * (n - 1));
}

function buildCursor() {
  const cursor = $('.cursor');
  const label = $('.cursor-label');
  if (!cursor || !label) return;
  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    xTo(e.clientX); yTo(e.clientY);
    cursor.classList.remove('is-hidden');
    // a note opens to the lower right of the pointer, or to the left near the right edge
    cursor.classList.toggle('flip', e.clientX > innerWidth - 340);
  });
  document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  document.addEventListener('pointerover', (e) => {
    const el = e.target as Element;
    // a short note (the story behind a number) turns the dot into a small card
    const note = el.closest<HTMLElement>('[data-cursor-note]');
    const t = el.closest<HTMLElement>('[data-cursor]');
    if (note) { label.textContent = note.dataset.cursorNote ?? ''; cursor.classList.remove('has-label'); cursor.classList.add('has-note'); }
    else if (t) { label.textContent = t.dataset.cursor ?? ''; cursor.classList.remove('has-note'); cursor.classList.add('has-label'); }
    else cursor.classList.remove('has-label', 'has-note');
  });
}

function buildMagnetic() {
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.35);
      yTo((e.clientY - r.top - r.height / 2) * 0.35);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}
