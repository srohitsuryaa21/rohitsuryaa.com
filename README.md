# rohitsuryaa.com

[English](https://rohitsuryaa.com/) · [Deutsch](https://rohitsuryaa.com/de/) · [CV](public/resumes/Rohit-Suryaa-Saravanan-CV-EN.pdf) · [Lebenslauf](public/resumes/Rohit-Suryaa-Saravanan-CV-DE.pdf)

I wanted someone reading my work to be able to follow a calculation without opening a notebook. On the [Silverstone page](https://rohitsuryaa.com/work/silverstone-telemetry/), for example, you can follow the race analysis one chart at a time. The [German version](https://rohitsuryaa.com/de/work/silverstone-telemetry/) uses the same data.

[![Rohit Suryaa Saravanan, software developer and data scientist. Open the portfolio.](public/og/home-en.jpg)](https://rohitsuryaa.com/)

## How a story reaches the page

The site has 13 case studies in two languages. Astro builds each one as a static page. Here’s the path through the source for Silverstone.

1. [The data script](scripts/stories/silverstone-data.py) prepares the [race data](src/data/stories/silverstone.json). Visitors get the figures with the page, so the site never has to fetch a race session.
2. [The project index](src/data/projects.ts) pairs the English copy with its German translation. Both routes use the same slug and [case study template](src/components/CaseStudy.astro).
3. [StorySilverstone](src/components/StorySilverstone.astro) draws the figures. [The site script](src/scripts/site.ts) handles scrolling and motion with GSAP and Lenis. With reduced motion enabled, the reader can move through the content without the pinned animations.

For a smaller place to start, the [boarding pass](src/components/BoardingPass.astro) tells the story of my move from Chennai to Fulda. The [homepage copy](src/i18n/content.ts) lives alongside the translations for the rest of the site.

## Run it locally

Use Node.js 22, the same major version as the deployment workflow.

```sh
npm ci
npm run dev
```

Open [the English homepage](http://127.0.0.1:4321/) or [the German homepage](http://127.0.0.1:4321/de/). To check the production output, run `npm run build` and then `npm run preview`.

The build runs Astro’s type checks, generates the pages and [checks local links and fragment IDs](scripts/verify-build.mjs). [GitHub Actions](.github/workflows/deploy.yml) builds pull requests and publishes pushes to `main` through GitHub Pages.

<details>
<summary>Updating the site</summary>

Edit [Home.astro](src/components/Home.astro) for the homepage structure and [site.css](src/styles/site.css) for typography and layout. For a new case study, add both languages in [projects.ts](src/data/projects.ts), wire the story into [CaseStudy.astro](src/components/CaseStudy.astro) and check both language routes.

The [share images](public/og/) and [résumés](public/resumes/) are already in the repository. To regenerate them after an edit, use Google Chrome and the following commands with a recent Node 22 release that supports TypeScript type stripping.

```sh
npm install --no-save playwright-core
node scripts/brand/render-seo.mjs
node scripts/resume/render.mjs
```

[Brand assets](brand/) · [Résumé template](scripts/resume/resume.html) · [Site metadata](src/data/seo.ts)

</details>
