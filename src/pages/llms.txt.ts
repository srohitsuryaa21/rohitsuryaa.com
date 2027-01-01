// llms.txt: a short, plain summary of the site for AI assistants (llmstxt.org), built from the same data as the pages.
import { featured, more, projects } from '../data/projects';
import { certs } from '../data/certs';
import { home, site } from '../i18n/content';
import { origin } from '../data/seo';

export function GET() {
  const t = home.en;
  const text = `# Rohit Suryaa Saravanan

> ${t.description}

${t.about.body.join(' ')}

${t.about.facts.map(([k, v]) => `- ${k}: ${v}`).join('\n')}
- Résumé (English): ${origin}${t.about.cv[0].href}
- Lebenslauf (Deutsch): ${origin}${home.de.about.cv[0].href}

## Projects

${featured.map((p) => `- [${p.short}](${origin}/work/${p.slug}/): ${p.description} Result: ${p.metric} (${p.metricLabel}). Tools: ${p.tags.join(', ')}.`).join('\n')}

## More projects on GitHub

${more.map((p) => `- [${p.short}](${site.github}/${p.repo}): ${p.description}`).join('\n')}

## Experience and education

${t.experience.timeline.map((e) => `- ${e.when}: ${e.what}, ${e.where}. ${e.body}`).join('\n')}

## Papers

${projects.filter((p) => p.doi).map((p, i) => `- [${t.experience.papers[i]}](https://doi.org/${p.doi}), ${p.year}`).join('\n')}

## Certificates

${certs.map((c) => `- ${c.name}, ${c.by}. ${c.body.en}`).join('\n')}

## Optional

- [Deutsche Version](${origin}/de/)
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
