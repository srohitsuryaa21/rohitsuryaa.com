import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { setupAsk } from './ask';
import { setupFit } from './fit';
import { createBoard } from './board';
import { createOrbs } from './orb';
import { createField } from './field';
import { createLandscape } from './landscape';
import { setupFlow } from './flow';
import { setupGlobe } from './globe';
import { setupMedals } from './medals';
import { upright, wide } from './passage';
import { buildStage } from './work';
import { setupThinking } from './thinking';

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
    if (meta) meta.content = light ? '#e9eef0' : '#0a0d0f';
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
const TILE_MS = 4400; // the dots need a good second to become the next picture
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
  // the story waits until the project has come to rest, so projects that are only scrolled past do not start theirs
  let rest = 0;
  const wanted = (shot: HTMLElement) => visible && shot.classList.contains('is-on') && !document.hidden;
  const sync = () => {
    shots.forEach((shot) => { if (!wanted(shot) && playing.has(shot)) stop(shot); });
    clearTimeout(rest);
    rest = window.setTimeout(() => shots.forEach((shot) => { if (wanted(shot) && !playing.has(shot)) show(shot, 0); }), 260);
  };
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
setupThinking();
setupGlobe();
setupMedals();
setupFlow();
setupStory();
setupShotStories();
setupFinder();
const board = createBoard(!reduced);
createOrbs(!reduced);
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
    list.scrollTop = list.parentElement!.scrollTop = 0;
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
  const open = (label = '', source = '', answer = false) => {
    asking?.leave(); fitting?.leave();
    if (label) tool(label, source); else { input.value = ''; show('', null); }
    if (!dlg.open) dlg.showModal();
    document.dispatchEvent(new CustomEvent('finder', { detail: true }));
    // with a tool chosen the answers matter, not the keyboard
    if (!label && !(answer && !finePointer)) input.focus(); else if (!finePointer) dlg.focus();
  };
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement | SVGElement>('[data-find]');
    if (el) { e.preventDefault(); open(el.dataset.find, el.dataset.re, !!el.dataset.why || el.matches('.ask-dock, .ask-bar')); if (el.dataset.why) asking?.tell(el.dataset.why); }
  });
  addEventListener('keydown', (e) => {
    if (fitting?.busy() && e.key === '/') return;
    const typing = (e.target as Element).closest?.('input, textarea, [contenteditable]');
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !dlg.open)) { e.preventDefault(); if (dlg.open) dlg.close(); else open(); }
  });
  tools.forEach((b) => b.addEventListener('click', () => (b.getAttribute('aria-pressed') === 'true' ? open() : tool(b.dataset.tool!, b.dataset.re!))));
  input.addEventListener('input', () => { fitting?.leave(); typed(); asking?.typed(); fitting?.typed(); });
  const asking = setupAsk(dlg, input, () => { input.value = ''; show('', null); });
  const fitting = setupFit(dlg, input, () => { asking?.leave(); input.value = ''; show('', null); });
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

  runLoader(() => {
    root.classList.add('loader-done');
    lenis.start();
    field.enter();
    board?.start();
  }, !!back);

  const start = () => {
    // Each section is isolated: a failure in one must never leave the page half-built.
    const steps: [string, () => void][] = [
      ['hero', () => buildHero(field)],
      ['reveals', buildReveals],
      ['work', () => buildWork(lenis)],
      ['headerHide', buildHeaderHide],
      ['papers', buildPapers],
    ];
    if (finePointer) steps.push(['cursor', buildCursor], ['magnetic', buildMagnetic]);
    for (const [name, fn] of steps) {
      try { fn(); } catch (err) { console.error(`[motion] ${name} failed`, err); }
    }
    // pins are created in section order, but other triggers were made first: sort by position before refreshing
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    if (back) {
      const land = () => {
        const y = workPosition(back);
        if (y !== null) lenis.scrollTo(y, { immediate: true, force: true });
        // Lenis does nothing when it believes it is there already
        if (y !== null && Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' });
        if (y === null) back.scrollIntoView({ block: 'center' });
        ScrollTrigger.update();
      };
      land();
      // when the page has loaded, the browser jumps to #work once more: land again right after it, unless the visitor moved on
      const show = () => requestAnimationFrame(() => { land(); root.classList.remove('returning'); });
      if (document.readyState === 'complete') show(); else addEventListener('load', () => setTimeout(show), { once: true });
      // Safari jumps there again even later: hold the place until the visitor does something, two seconds at most
      const hold = new AbortController(), { signal } = hold;
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((name) => addEventListener(name, () => hold.abort(), { passive: true, signal }));
      addEventListener('scroll', () => { const y = workPosition(back); if (y !== null && Math.abs(scrollY - y) > 2) land(); }, { passive: true, signal });
      setTimeout(() => hold.abort(), 2000);
    }
    keepPlace(lenis);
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

function runLoader(done: () => void, skip = false) {
  const loader = skip ? null : $('.loader');
  if (skip) $('.loader')?.remove();
  if (!loader) { done(); return; }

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
  tl.to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=0.1');
}

function buildHero(field: { setProgress: (p: number) => void }) {
  // Intro: headline and sub line rise in after the loader
  gsap.from('.hero-who, .hero-title > [aria-hidden]', { y: 60, opacity: 0, duration: 1.3, ease: 'expo.out', delay: 0.15 });
  gsap.from('.hero-sub, .hero-foot', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.4 });
  // the dots settle into hills as the first screen leaves
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: (self) => field.setProgress(self.progress * 2) });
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
  // the stage keeps the work title on one line, so it is only split where the projects are a plain list
  const staged = roomy();
  $$(`[data-split], .contact-title${staged ? '' : ', .work-intro h2'}`).forEach((el) => {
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

// Work: one cloud of dots that becomes every project (scripts/work.ts). Only a very small window gets a plain list.
let workPosition: (panel: HTMLElement) => number | null = () => null;
const roomy = () => upright() || (wide() && innerHeight >= 300);
function buildWork(lenis: Lenis) {
  let undo: (() => void) | null = null, on: boolean | null = null;
  const set = () => {
    if (roomy() === on) return;
    on = roomy();
    undo?.();
    if (on) {
      const stage = buildStage(lenis);
      workPosition = stage.place;
      undo = () => { workPosition = () => null; stage.stop(); };
    } else {
      const ctx = gsap.context(() => $$('.panel').forEach((panel) => {
        gsap.from($('.panel-media', panel), { clipPath: 'inset(30% 8% 0% 8% round 18px)', duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: panel, start: 'top 90%', once: true } });
        gsap.from($('.panel-info', panel), { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: panel, start: 'top 75%', once: true } });
      }));
      undo = () => ctx.revert();
    }
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  };
  set();
  addEventListener('layoutchange', set);
}

// Turning a phone or tablet changes the height of every section. Remember what stood in the middle of the screen,
// and go back to it: the same project, or the same part of the same section.
function keepPlace(lenis: Lenis) {
  let middle: Element | null = null, at: { el: Element; part: number } | null = null, width = innerWidth, turning = 0;
  const note = () => {
    if (turning || !middle || innerWidth !== width) return;
    const r = middle.getBoundingClientRect();
    at = { el: middle, part: (innerHeight / 2 - r.top) / r.height };
  };
  const io = new IntersectionObserver((all) => { all.forEach((e) => { if (e.isIntersecting) middle = e.target; }); note(); }, { rootMargin: '-50% 0px' });
  $$('main > section, .contact').forEach((el) => io.observe(el));
  addEventListener('scroll', note, { passive: true });
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    const from = at, panel = from?.el.matches('.work') ? $('.panel.is-on') : null;
    if (!from || from.el.matches('.hero')) return;
    const land = () => {
      const r = from.el.getBoundingClientRect(), y = (panel && workPosition(panel)) ?? scrollY + r.top + r.height * from.part - innerHeight / 2;
      lenis.resize();
      lenis.scrollTo(y, { immediate: true, force: true });
      if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' });
    };
    clearTimeout(turning);
    requestAnimationFrame(land);
    // once more when everything has been measured again
    turning = window.setTimeout(() => { ScrollTrigger.refresh(); land(); at = from; turning = 0; }, 320);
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
      gsap.fromTo(sheet, { rotation: side * (wide ? 8 : 3), xPercent: wide ? -side * 38 : 0, y: wide ? 60 : 30 }, {
        rotation: 0, xPercent: 0, y: 0, ease: 'power2.out',
        scrollTrigger: { trigger: wide ? desk : sheet, start: 'top 96%', end: wide ? 'top 52%' : 'top 55%', scrub: 0.6 },
      });
      const p = { v: 0 };
      gsap.to(p, {
        v: 1, ease: 'none', onUpdate: () => sheet.style.setProperty('--p', p.v.toFixed(3)),
        scrollTrigger: { trigger: wide ? desk : sheet, start: wide ? 'top 80%' : 'top 72%', end: wide ? 'top 36%' : 'top 28%', scrub: 0.6 },
      });
      sheet.style.setProperty('--p', '0');
    });
    return () => sheets.forEach((s) => s.style.removeProperty('--p'));
  });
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
