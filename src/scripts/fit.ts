// The role check inside the finder: a role or a pasted job ad in, a verdict and a checklist with proof out.
// The rules are in fit-check.ts, the table comes from /fit-en.json or /fit-de.json when somebody asks for it.
import type { Point, Role } from '../data/fit';
import type { Extra, Result } from './fit-check';

type Words = { lang: 'en' | 'de'; kicker: string; adTitle: string; again: string; verdict: Record<Result['verdict'], string>; sum: string; none: string; groups: [string, string, string]; also: string; say: Record<string, string>; copy: string; copied: string; fail: string };
type Table = { points: Point[]; roles: Role[] };

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export function setupFit(dlg: HTMLDialogElement, input: HTMLInputElement, clear: () => void) {
  const $ = <T extends HTMLElement>(s: string) => dlg.querySelector<T>(s)!;
  const words = JSON.parse($('.fit-words').textContent!) as Words;
  const view = $('.fit-view'), form = $<HTMLFormElement>('.fit-form'), ad = $<HTMLTextAreaElement>('#fit-ad'), out = $('.fit-result'), acts = $('.fit-acts'), note = $('.fit-view .ask-note'), go = $('.fit-go'), copy = $('[data-fit-copy]');
  const names = [...dlg.querySelectorAll<HTMLElement>('.fit-roles [data-fit]')].filter((b) => b.dataset.fit !== 'ad');
  let table: Promise<Table> | undefined, plain = '', turn = 0;
  const load = () => (table ??= fetch(`/fit-${words.lang}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Table>; }).catch((e) => { table = undefined; throw e; }));

  const leave = () => { turn++; view.hidden = true; go.hidden = true; dlg.classList.remove('is-fit'); };
  const enter = () => { clear(); go.hidden = true; view.hidden = false; dlg.classList.add('is-fit'); out.replaceChildren(); acts.hidden = note.hidden = true; form.hidden = true; view.scrollTop = 0; };

  const mark = (kind: 'yes' | 'part' | 'no') => { const m = el('i', `fit-mark is-${kind}`); m.setAttribute('aria-hidden', 'true'); return m; };
  const kinds = ['no', 'part', 'yes'] as const;
  const link = (t: string, u: string) => {
    const a = el('a', '', t), [path, hash] = u.split('#');
    a.href = hash && path === location.pathname ? `#${hash}` : u;
    if (!u.startsWith('/') || u.endsWith('.pdf')) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  };

  function draw(title: string, r: Result, extras: Extra[], isAd: boolean) {
    const used = r.points.filter((p) => p.l === 2).length, few = r.verdict === 'few', sum = few ? words.none : words.sum.replace('{a}', String(used)).replace('{n}', String(r.points.length));
    const head = el('div', 'fit-head');
    head.append(el('p', 'mono fit-kicker', `${words.kicker}: ${title}`), el('h3', 'fit-verdict', words.verdict[r.verdict]));
    // one dot for every skill: full, half or empty
    if (!few) { const dots = el('div', 'fit-dots'); dots.setAttribute('aria-hidden', 'true'); r.points.forEach((p, i) => { const m = mark(kinds[p.l]); m.style.setProperty('--i', String(i)); dots.append(m); }); head.append(dots); }
    head.append(el('p', 'fit-sum', sum));
    out.replaceChildren(head);
    const lines = [`Rohit Suryaa Saravanan, ${title}`, words.verdict[r.verdict], sum];
    const group = (name: string, rows: HTMLLIElement[]) => { if (!rows.length) return; const s = el('section', 'fit-group'), ul = el('ul'); ul.append(...rows); s.append(el('h4', 'mono', name), ul); out.append(s); };
    for (const l of [2, 1, 0] as const) {
      const list = r.points.filter((p) => p.l === l);
      if (list.length) lines.push('', words.groups[l]);
      group(words.groups[l], list.map((p) => {
        const li = el('li'), proof = el('span', 'fit-proof');
        p.e.forEach((e) => proof.append(link(e.t, e.u)));
        li.append(mark(kinds[l]), el('b', '', p.n), proof);
        lines.push(`${['✗', '○', '✓'][l]} ${p.n}${p.e.length ? `: ${p.e.map((e) => e.t).join(', ')}` : ''}`);
        return li;
      }));
    }
    if (extras.length) lines.push('', words.also);
    group(words.also, extras.map((x) => { const li = el('li', 'is-wide'); li.append(mark(x.mark), el('b', '', words.say[x.say])); lines.push(`${{ yes: '✓', part: '○', no: '✗' }[x.mark]} ${words.say[x.say]}`); return li; }));
    lines.push('', 'https://rohitsuryaa.com');
    plain = lines.join('\n');
    if (isAd) { const again = el('button', 'fit-again mono', words.again); again.type = 'button'; again.addEventListener('click', () => void open('ad')); head.append(again); }
    acts.hidden = note.hidden = false; copy.textContent = words.copy; view.scrollTop = 0;
  }
  const fail = () => { out.replaceChildren(el('p', 'fit-sum', words.fail)); acts.hidden = false; };

  async function open(id: string) {
    enter();
    const mine = ++turn;
    if (id === 'ad') { form.hidden = false; ad.focus(); void load().catch(() => {}); return; }
    view.focus({ preventScroll: true });
    try {
      const [t, { checkRole }] = await Promise.all([load(), import('./fit-check')]);
      if (mine !== turn) return;
      const role = t.roles.find((r) => r.id === id)!;
      draw(role.n, checkRole(role, t.points), ['student', 'hours', 'langs', 'place'].map((say) => ({ say, mark: 'yes' as const })), false);
    } catch { if (mine === turn) fail(); }
  }
  async function read(text: string) {
    const mine = ++turn;
    try {
      const [t, { checkAd }] = await Promise.all([load(), import('./fit-check')]);
      if (mine !== turn) return;
      form.hidden = true;
      const r = checkAd(text, t.points);
      draw(words.adTitle, r, r.extras, true);
      view.focus({ preventScroll: true });
    } catch { if (mine === turn) fail(); }
  }

  // "data scientist" typed into the field above offers the check as well
  const wanted = () => { const q = input.value.trim(); return q.length > 3 ? names.find((b) => b.textContent!.toLowerCase().startsWith(q.toLowerCase()) || q.toLowerCase().includes(b.textContent!.toLowerCase())) : undefined; };
  const typed = () => { const b = wanted(); go.hidden = !b; go.querySelector('b')!.textContent = b?.textContent ?? ''; go.dataset.role = b?.dataset.fit ?? ''; };

  dlg.querySelectorAll<HTMLElement>('.fit-roles [data-fit]').forEach((b) => b.addEventListener('click', () => void open(b.dataset.fit!)));
  go.addEventListener('click', () => void open(go.dataset.role!));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && !go.hidden) { e.preventDefault(); e.stopImmediatePropagation(); void open(go.dataset.role!); } }, true);
  // a whole ad pasted into the one line field goes to the check
  input.addEventListener('paste', (e) => { const text = e.clipboardData?.getData('text') ?? ''; if (text.length > 280) { e.preventDefault(); enter(); ad.value = text; void read(text); } });
  form.addEventListener('submit', (e) => { e.preventDefault(); if (ad.value.trim()) void read(ad.value); else ad.focus(); });
  $('[data-fit-back]').addEventListener('click', () => { leave(); clear(); input.focus(); });
  copy.addEventListener('click', () => { void navigator.clipboard?.writeText(plain).then(() => { copy.textContent = words.copied; }); });
  dlg.addEventListener('close', () => { leave(); ad.value = ''; });
  return { leave, typed, busy: () => !view.hidden };
}
