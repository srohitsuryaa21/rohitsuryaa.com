// Everything the finder can show, built from the same data as the page: projects, papers, certificates and jobs.
// A tool counts only where the text really names it, so a logo never promises more than there is.
import { more, projects, localize } from './projects';
import { certs } from './certs';
import { home, localePath, site, type Lang } from '../i18n/content';

export interface Entry { group: 0 | 1 | 2 | 3; title: string; line: string; side: string; href?: string; out?: boolean; app?: string; brand?: string; color?: string; text: string }

const brandFile = (name: string) => `${name}${['bcgx', 'forage', 'srm', 'eigensecure'].includes(name) ? '.webp' : '.svg'}`;

export function entries(lang: Lang): Entry[] {
  const t = home[lang];
  const papers = projects.filter((p) => p.doi);
  const join = (...parts: string[]) => parts.join(' | ').toLowerCase();
  return [
    ...[...projects].sort((a, b) => +more.includes(a) - +more.includes(b)).map((raw) => { const p = localize(raw, lang); return {
      group: 0 as const, title: p.short, line: p.hook, side: more.includes(raw) ? 'GitHub ↗' : p.metric, href: more.includes(raw) ? `${site.github}/${p.repo}` : localePath(lang, `/work/${p.slug}/`), out: more.includes(raw), app: p.slug, color: p.color,
      text: join(p.short, p.name, p.category, raw.category, p.year, p.tags.join(' | '), p.description, p.challenge, p.approach, p.result, raw.description, raw.approach),
    }; }),
    ...papers.map((p, i) => ({
      group: 1 as const, title: t.experience.papers[i], line: `IEEE, ${p.year.match(/\d{4}/)![0]}`, side: '↗', href: `https://doi.org/${p.doi}`, out: true, brand: 'ieee.svg',
      text: join(t.experience.papers[i], 'ieee paper research', p.tags.join(' | '), p.description),
    })),
    ...certs.map((c) => ({
      group: 2 as const, title: c.name, line: c.by, side: c.url ? '↗' : '', href: c.url ?? '#certificates', out: !!c.url, brand: brandFile(c.logo === 'ba' ? 'ba-mark' : c.logo),
      text: join(c.name, c.by, c.logo, c.body[lang], c.body.en, 'certificate zertifikat'),
    })),
    ...t.experience.timeline.map((e, i) => ({
      group: 3 as const, title: e.what, line: e.where, side: e.when, href: '#experience', brand: ['srm.webp', 'eigensecure.webp', 'fulda.svg'][i],
      text: join(e.what, e.where, e.body, e.tags.join(' | ')),
    })),
  ];
}

const alias: Record<string, string[]> = { mcp: ['mcp', 'model context protocol'], 'claude api': ['claude api'], pandas: ['pandas'], sql: ['sql'] };
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
/** the pattern for a tool name as a whole word: "Java" must not find "JavaScript", nor "Git" find "GitHub" */
export const pattern = (tool: string) => `(^|[^a-z0-9])(${(alias[tool.toLowerCase()] ?? [tool.toLowerCase()]).map(escape).join('|')})(?![a-z0-9])`;
const all = entries('en');
export const hits = (tool: string) => { const re = new RegExp(pattern(tool)); return all.filter((e) => re.test(e.text)).length; };

const icons: Record<string, string> = {
  python: 'python', pandas: 'pandas', numpy: 'numpy', 'scikit-learn': 'sklearn', tensorflow: 'tensorflow', pyspark: 'spark', 'power bi': 'powerbi', 'plotly dash': 'plotly', mlflow: 'mlflow',
  fastapi: 'fastapi', react: 'react', azure: 'azure', docker: 'docker', git: 'git', 'ci/cd': 'githubactions', 'github actions': 'githubactions', postgresql: 'postgresql', langgraph: 'langgraph', mcp: 'mcp', 'claude api': 'claude',
  java: 'java', 'spring boot': 'spring', 'c# / .net': 'csharp', solidity: 'solidity', ethereum: 'ethereum',
};
/** the logo of a tool, if it has one (public/images/brands) */
export const toolIcon = (tool: string): string | undefined => icons[tool.toLowerCase()];
