// The rules of the role check, without any page around them, so they can be tested alone.
import type { Point, Role } from '../data/fit';

export type Mark = 'yes' | 'part' | 'no';
/** something an ad asks for beside the skills: languages, years, a degree. `say` is the key of its sentence. */
export interface Extra { say: string; mark: Mark }
export interface Result { points: Point[]; extras: Extra[]; verdict: 'strong' | 'good' | 'partly' | 'few' }

const named = (p: Point, text: string) => new RegExp(`(^|[^\\p{L}\\p{N}])(?:${p.a})(?![\\p{L}\\p{N}])`, p.c ? 'u' : 'iu').test(text);

const judge = (points: Point[], extras: Extra[], side: boolean): Result['verdict'] => {
  const share = points.reduce((n, p) => n + p.l / 2, 0) / points.length;
  return share >= .8 && !side && !extras.some((e) => e.mark === 'no') ? 'strong' : share >= .55 ? 'good' : 'partly';
};
const order = (points: Point[]) => [...points].sort((a, b) => b.l - a.l);

export const checkRole = (role: Role, all: Point[]): Result => {
  const points = order(role.s.map((k) => all.find((p) => p.k === k)!));
  return { points, extras: [], verdict: judge(points, [], !!role.side) };
};

/** German and English are only counted where the ad speaks about the language itself, line by line */
function languages(text: string): Extra[] {
  const out: Extra[] = [];
  const parts = text.split(/[\n;•]|\.(?=\s)/);
  const strong = /\b(C1|C2|fluent|fluency|native|business fluent|very good|excellent|proficien\p{L}*|fließend\p{L}*|verhandlungssicher\p{L}*|sehr gute?\p{L}*|muttersprach\p{L}*|sicher\p{L}*)/iu;
  const about = /\b(A1|A2|B1|B2|C1|C2|good|basic|skills?|knowledge|language|speak\p{L}*|written|spoken|level|kenntnis\p{L}*|Sprach\p{L}*|Wort|Niveau|gute?\p{L}*|plus|advantage|Vorteil)/iu;
  for (const [id, name] of [['de', /\b(German|Deutsch)(?=kenntnis|sprach|\b)/iu], ['en', /\b(English|Englisch)(?=kenntnis|sprach|\b)/iu]] as const) {
    const lines = parts.filter((l) => name.test(l) && (strong.test(l) || about.test(l)));
    if (!lines.length) continue;
    if (id === 'en') { out.push({ say: 'english', mark: 'yes' }); continue; }
    const soft = /\b(plus|advantage|nice to have|desirable|Vorteil|wünschenswert|or English|oder Englisch\p{L}*|German or|Deutsch oder|not required|nicht erforderlich)/iu;
    // "fluent English and basic German": the words right before the language decide
    const basic = /\b(basic|A1|A2|Grundkenntnis\p{L}*|grundlegende\p{L}*)[^,;]{0,24}\b(German|Deutsch)|\b(German|Deutsch)\p{L}*[^,;]{0,14}\b(A1|A2)/iu;
    const hard = lines.some((l) => !soft.test(l) && !basic.test(l));
    out.push(hard ? { say: 'german', mark: 'no' } : { say: lines.some((l) => basic.test(l)) ? 'germanBasic' : 'germanPlus', mark: lines.some((l) => basic.test(l)) ? 'yes' : 'part' });
  }
  return out;
}

export function checkAd(text: string, all: Point[]): Result {
  const points = order(all.filter((p) => named(p, text))), extras = languages(text);
  const years = [...text.matchAll(/(\d{1,2})\s*(?:\+|(?:-|–|to|bis)\s*\d{1,2})?\s*(?:years?|Jahre?n?)\b(?=[^.\n]{0,50}(?:experience|Erfahrung|Berufserfahrung))/giu)].map((m) => +m[1]);
  const most = Math.max(0, ...years);
  if (most) extras.push(most <= 1 ? { say: 'yearsOk', mark: 'yes' } : { say: 'years', mark: 'no' });
  else if (/\b(senior|mehrjährige\p{L}*|several years|many years)/iu.test(text)) extras.push({ say: 'years', mark: 'no' });
  if (/\b(Werkstudent\p{L}*|working student|internships?|Praktik\p{L}*|immatrikuliert|enrol?led|student\p{L}*|Studium|Studiengang|degree|Bachelor\p{L}*|Master\p{L}*)\b/iu.test(text)) extras.push({ say: 'student', mark: 'yes' });
  if (/\b(20 ?(hours|h\b|Stunden|Std)|(hours|Stunden) (per|a|pro) (week|Woche)|immediately|ab sofort|start date|Startdatum|as soon as possible|nächstmöglich\p{L}*)/iu.test(text)) extras.push({ say: 'hours', mark: 'yes' });
  return { points, extras, verdict: points.length < 3 ? 'few' : judge(points, extras, false) };
}
