// The assistant inside the finder. Without an answer server only "Why did you build it?" is answered, from the page itself.
// With one it sends a question there and writes the reply as it comes:
// checked sentences, the number of each source behind the words it supports, then the sources as links.
type Hit = { title: string; url: string; slug?: string; kind: string; text: string };
type Line = { type: 'found'; hits: Hit[] } | { type: 'text'; text: string } | { type: 'cite'; hit: number } | { type: 'end'; state: string };

export function setupAsk(dlg: HTMLDialogElement, input: HTMLInputElement, reset: () => void) {
  const server = dlg.dataset.ask;
  const $ = <T extends HTMLElement>(s: string) => dlg.querySelector<T>(s)!;
  const words = JSON.parse($('.ask-words').textContent!) as { lang: string; base: string; reasons: { slug: string; ask: string; why: string; facts: string[]; value: string; unit: string; title: string; url: string }[]; own: string; note: string; again: string; first: string; searching: string; reading: string; sources: string; also: string; kinds: Record<string, string>; states: Record<string, string> };
  const go = $('.ask-go:not(.fit-go)'), view = $('.ask-answer'), wait = $('.ask-wait'), text = $('.ask-text'), list = $('.ask-sources'), write = $('.ask-answer .ask-write'), title = $('.ask-question'), note = $('.ask-answer .ask-note');
  let running: AbortController | undefined, before = '';

  const typed = () => { const q = input.value.trim(); if (!server && q && !view.hidden) leave(); /* the search results take the place of the answer */ go.hidden = !server || q.length < 3; go.querySelector('b')!.textContent = q; dlg.classList.toggle('is-typing', q.length > 0); };
  const reasons = [...dlg.querySelectorAll<HTMLElement>('.ask-why [data-why]')];
  const leave = () => { running?.abort(); before = ''; view.hidden = true; dlg.classList.remove('is-answer', 'is-typing', 'is-reason'); reasons.forEach((b) => b.setAttribute('aria-pressed', 'false')); go.hidden = true; input.placeholder = words.first; };

  /** a source as a row like the finder's own, with the logo of its project if it has one */
  const row = (h: Hit, n: number | null) => {
    const li = document.createElement('li'), a = li.appendChild(document.createElement('a')), out = !h.url.startsWith('/') || h.url.endsWith('.pdf');
    a.href = h.url.includes('/#') && location.pathname === h.url.split('#')[0] ? `#${h.url.split('#')[1]}` : h.url;
    if (out) { a.target = '_blank'; a.rel = 'noopener'; }
    const logo = a.appendChild(document.createElement('span'));
    logo.className = 'finder-logo';
    const known = h.slug && dlg.querySelector(`li[data-app="${h.slug}"] .finder-logo`);
    if (known) logo.innerHTML = known.innerHTML; else { logo.classList.add('is-rs'); logo.textContent = 'rs'; }
    const body = a.appendChild(document.createElement('span'));
    body.className = 'finder-text';
    body.appendChild(document.createElement('b')).textContent = h.title;
    const kind = words.kinds[h.kind] ?? '';
    body.appendChild(document.createElement('span')).textContent = kind === h.title ? h.text.split(/[:.](?=\s)/)[0] : kind;
    const side = a.appendChild(document.createElement('span'));
    side.className = 'finder-side'; side.textContent = n ? String(n) : out ? '↗' : '→';
    return li;
  };
  const sources = (hits: Hit[], numbered: boolean) => {
    list.hidden = !hits.length;
    list.querySelector('h4')!.textContent = numbered ? words.sources : words.also;
    list.querySelector('ol')!.replaceChildren(...hits.map((h, i) => row(h, numbered ? i + 1 : null)));
  };

  async function ask(question: string) {
    if (!server) return;
    running?.abort();
    const run = (running = new AbortController());
    dlg.classList.remove('is-reason'); dlg.classList.add('is-answer'); view.hidden = false; go.hidden = true; write.hidden = true; list.hidden = true;
    title.textContent = question; text.replaceChildren(); text.className = 'ask-text'; note.textContent = words.note; wait.textContent = words.searching; wait.hidden = false;
    input.value = ''; input.placeholder = words.again; view.scrollTop = 0;
    let hits: Hit[] = [], state = 'error';
    // one number per page, even when several of its passages were used
    const used: Hit[] = [], number = (h: Hit) => { let i = used.findIndex((u) => u.url === h.url); if (i < 0) i = used.push(h) - 1; return i + 1; };
    const take = (line: Line) => {
      if (line.type === 'found') { hits = line.hits; wait.textContent = words.reading.replace('{n}', String(hits.length)); }
      else if (line.type === 'text') { wait.hidden = true; const s = document.createElement('span'); s.textContent = line.text; text.append(s); }
      else if (line.type === 'cite' && hits[line.hit]) {
        const n = number(hits[line.hit]);
        if ((text.lastElementChild as HTMLElement | null)?.dataset.n !== String(n)) { const s = document.createElement('sup'); s.dataset.n = s.textContent = String(n); text.append(s); }
      } else if (line.type === 'end') state = line.state;
    };
    try {
      const reply = await fetch(server, { method: 'POST', body: JSON.stringify({ question, before, lang: words.lang }), signal: run.signal });
      if (reply.status === 429) state = 'many';
      else if (reply.ok && reply.body) {
        const reader = reply.body.pipeThrough(new TextDecoderStream()).getReader();
        let rest = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const lines = (rest + value).split('\n');
          rest = lines.pop()!;
          lines.filter(Boolean).forEach((l) => take(JSON.parse(l)));
        }
      }
    } catch { if (run.signal.aborted) return; }
    if (run.signal.aborted) return;
    wait.hidden = true; before = question;
    if (state === 'ok') { sources(used, true); write.hidden = used.length > 0; return; }
    const say = document.createElement('p');
    say.textContent = words.states[state] ?? words.states.error;
    text.replaceChildren(say); text.classList.add('is-note');
    write.hidden = state === 'busy' || state === 'offtopic';
    const pages = hits.filter((h, i) => hits.findIndex((x) => x.url === h.url) === i).slice(0, 4);
    sources(['off', 'rest', 'error'].includes(state) ? pages : [], false);
    if (import.meta.env.DEV && state === 'off') { const hint = document.createElement('p'); hint.className = 'ask-dev'; hint.textContent = 'Only you see this: start the model with "npm run model" in the ask folder and ask again.'; text.append(hint); }
  }

  /** "Why did you build it?" is answered in my own words, straight from the page: no model, no waiting, no key.
      The other reasons stay above it, one click away. */
  const tell = (slug: string) => {
    const r = words.reasons.find((x) => x.slug === slug);
    if (!r) return;
    running?.abort();
    dlg.classList.remove('is-typing'); dlg.classList.add('is-answer', 'is-reason'); view.hidden = false; go.hidden = true; write.hidden = true; wait.hidden = true;
    title.textContent = before = r.ask; text.className = 'ask-text is-own'; note.textContent = words.own;
    text.replaceChildren(...[r.why, ...r.facts].map((line) => { const p = document.createElement('p'); p.textContent = line; return p; }));
    const number = text.appendChild(document.createElement('div'));
    number.className = 'ask-number';
    number.appendChild(document.createElement('b')).textContent = r.value;
    number.append(' ', r.unit);
    reasons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.why === slug)));
    sources([{ title: r.title, url: r.url, slug: r.slug, kind: 'project', text: '' }], false);
    list.querySelector('h4')!.textContent = words.sources;
    input.value = ''; input.placeholder = words.again; view.scrollTop = 0;
  };

  // the bar on the first screen hands over to the floating button
  const dock = document.querySelector<HTMLElement>('.ask-dock')!, bar = document.querySelector<HTMLElement>('.ask-bar');
  if (bar) new IntersectionObserver(([e]) => dock.classList.toggle('is-on', !e.isIntersecting)).observe(bar); else dock.classList.add('is-on');
  // on a small screen it would cover the row of project logos
  const track = document.querySelector('.work-track');
  if (track) new IntersectionObserver(([e]) => dock.classList.toggle('is-over', e.isIntersecting), { rootMargin: '-50% 0px' }).observe(track);
  input.addEventListener('keydown', (e) => { if (server && e.key === 'Enter' && !e.isComposing && input.value.trim().length > 2) { e.preventDefault(); void ask(input.value.trim()); } });
  go.addEventListener('click', () => { void ask(input.value.trim()); input.focus(); });
  dlg.querySelectorAll<HTMLButtonElement>('[data-question]').forEach((b) => b.addEventListener('click', () => { void ask(b.dataset.question!); input.focus(); }));
  dlg.querySelectorAll('.ask-answer .ask-back, .fit-strip').forEach((b) => b.addEventListener('click', () => { leave(); reset(); input.focus(); }));
  dlg.addEventListener('close', leave);
  return { typed, leave, tell };
}
