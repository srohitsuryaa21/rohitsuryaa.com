// The role check against real sounding job ads. Needs a build first: node --test scripts/fit.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkAd, checkRole } from '../src/scripts/fit-check.ts';

const load = (l) => JSON.parse(readFileSync(new URL(`../dist/fit-${l}.json`, import.meta.url), 'utf8'));
const en = load('en'), de = load('de');
const keys = (r, l) => r.points.filter((p) => l === undefined || p.l === l).map((p) => p.k);
const say = (r) => r.extras.map((e) => `${e.say}:${e.mark}`);

test('every role gives a full checklist, and every claim has a proof', () => {
  for (const t of [en, de]) for (const r of t.roles) {
    const x = checkRole(r, t.points); assert.equal(x.points.length, r.s.length);
    assert.ok(x.points.some((p) => p.l < 2), `${r.n} looks too perfect`);
    for (const p of x.points) assert.ok(p.l === 0 ? !p.e.length : p.e.length && p.e.every((e) => e.t && /^(\/|https:)/.test(e.u)), p.k);
  }
});
test('a side skill is never called a strong match', () => assert.equal(checkRole(en.roles.find((r) => r.id === 'devops'), en.points).verdict, 'good'));
test('an English ad', () => {
  const r = checkAd(`Working Student Data Science (m/f/d)\n- You are enrolled in computer science\n- Experience with Python, pandas and scikit-learn\n- SQL and dashboards, ideally Tableau\n- Familiar with Git and AWS\n- Fluent in English, German is a plus\n- 20 hours per week`, en.points);
  assert.deepEqual(keys(r, 0), ['AWS', 'Tableau']); for (const k of ['Python', 'pandas', 'scikit-learn', 'SQL', 'Git', 'Data visualization']) assert.ok(keys(r, 2).includes(k), k);
  assert.deepEqual(say(r).sort(), ['english:yes', 'germanPlus:part', 'hours:yes', 'student:yes']);
});
test('a German ad that wants fluent German is not a strong match', () => {
  const r = checkAd(`Werkstudent Data Analytics (w/m/d)\nDein Profil:\n• Studium der Informatik oder Wirtschaftsinformatik\n• Gute Kenntnisse in SQL, Python und Power BI\n• Erfahrung mit maschinellem Lernen und Datenbanken\n• Sehr gute Deutsch- und Englischkenntnisse in Wort und Schrift`, de.points);
  assert.deepEqual(say(r).sort(), ['english:yes', 'german:no', 'student:yes']); assert.equal(r.verdict, 'good');
  for (const k of ['SQL', 'Python', 'Power BI', 'Machine learning']) assert.ok(keys(r, 2).includes(k), k);
});
test('levels of German', () => {
  const g = (s) => say(checkAd(s, en.points)).filter((x) => x.startsWith('german'));
  assert.deepEqual(g('Fluent German (C1) required.'), ['german:no']); assert.deepEqual(g('Deutschkenntnisse auf B2 Niveau'), ['german:no']);
  assert.deepEqual(g('Fluent English and basic German skills'), ['germanBasic:yes']); assert.deepEqual(g('Gute Kenntnisse in Deutsch oder Englisch'), ['germanPlus:part']);
  assert.deepEqual(g('We are a German company with offices in Deutschland.'), []); assert.deepEqual(g('Deutschkenntnisse von Vorteil'), ['germanPlus:part']);
});
test('years of experience', () => {
  const y = (s) => say(checkAd(s, en.points)).filter((x) => x.startsWith('years'));
  assert.deepEqual(y('3+ years of experience with Python'), ['years:no']); assert.deepEqual(y('Mindestens 2 Jahre Berufserfahrung'), ['years:no']); assert.deepEqual(y('1 year of professional experience'), ['yearsOk:yes']);
  assert.deepEqual(y('We have been building software for 25 years.'), []);
});
test('ordinary words are not tools', () => {
  const r = checkAd('You excel in teams, react to change, go further and spark ideas with our R&D and the swift team in Java, Indonesia. JavaScript welcome. You like swift action, an oracle of calm, and rust free cars.', en.points);
  for (const k of ['Microsoft Excel', 'React', 'Go', 'Apache Spark (PySpark)', 'R', 'Swift', 'Oracle', 'Rust']) assert.ok(!keys(r).includes(k), k);
  assert.ok(keys(r).includes('JavaScript'));
  const c = checkAd('C#, C++, .NET, R, ASP.NET Core, Node.js, CI/CD', en.points); for (const k of ['C#', 'C++', '.NET', 'R', 'ASP.NET Core', 'Node.js', 'CI/CD']) assert.ok(keys(c).includes(k), k);
  assert.ok(!keys(checkAd('Azure DevOps', en.points)).includes('Microsoft Azure'));
});
test('a text without skills gets no verdict', () => assert.equal(checkAd('Bakery assistant wanted. You like bread and early mornings.', en.points).verdict, 'few'));
test('a full size text is read quickly', () => { const t = performance.now(); checkAd('Python and SQL, 5 years experience, gute Deutschkenntnisse. '.repeat(330), en.points); assert.ok(performance.now() - t < 600); });
