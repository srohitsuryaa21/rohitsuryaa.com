// Prints both CVs from resume.html to public/resumes/. Run from the repo root: node scripts/resume/render.mjs
// Needs playwright-core (npm i --no-save playwright-core) and Google Chrome.
import { chromium } from 'playwright-core';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = resolve(import.meta.dirname, '../..');
const browser = await chromium.launch({ channel: 'chrome' });
for (const lang of ['en', 'de']) {
  const page = await browser.newPage();
  await page.goto(`${pathToFileURL(resolve(repo, 'scripts/resume/resume.html')).href}?lang=${lang}`);
  await page.waitForFunction(() => document.body.dataset.ready === '1');
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  // strictly two pages: stop before replacing the file if an edit makes it longer or shorter
  const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
  if (pages !== 2) { await browser.close(); throw new Error(`${lang} CV has ${pages} pages, it must have exactly 2`); }
  await writeFile(resolve(repo, `public/resumes/Rohit-Suryaa-Saravanan-CV-${lang.toUpperCase()}.pdf`), pdf);
}
await browser.close();
