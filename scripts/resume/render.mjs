// Prints both résumés from resume.html to public/resumes/. Run from the repo root: node scripts/resume/render.mjs
// Needs playwright-core (npm i --no-save playwright-core) and Google Chrome.
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = resolve(import.meta.dirname, '../..');
const browser = await chromium.launch({ channel: 'chrome' });
for (const lang of ['en', 'de']) {
  const page = await browser.newPage();
  await page.goto(`${pathToFileURL(resolve(repo, 'scripts/resume/resume.html')).href}?lang=${lang}`);
  await page.waitForFunction(() => document.body.dataset.ready === '1');
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: resolve(repo, `public/resumes/Rohit-Suryaa-Saravanan-CV-${lang.toUpperCase()}.pdf`), preferCSSPageSize: true, printBackground: true });
}
await browser.close();
