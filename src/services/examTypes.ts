import type { ExamAttempt, ExamSkill } from '../types';
import type { ExamPack, ExamPackPart, ExamPackTest } from './packTypes';
import { answerKinds } from './examGrade';
import { MOCK_WEEKS } from './weekPlan';

export type QuestionType = 'gap' | 'tfng' | 'ynng' | 'heading' | 'matching' | 'choice' | 'map' | 'letter' | 'other';
export const TYPE_LABEL: Record<QuestionType, string> = {
  gap: 'Gap fill', tfng: 'True, False, Not Given', ynng: 'Yes, No, Not Given', heading: 'Matching headings',
  matching: 'Matching information', choice: 'Multiple choice', map: 'Maps and plans', letter: 'Choose a letter', other: 'Other types',
};
/** Một câu nhắc cách làm cho từng dạng, hiện khi đó là dạng yếu nhất. */
export const TYPE_TIP: Record<QuestionType, string> = {
  gap: 'Before you start, guess the type of word for each gap: noun or verb, singular or plural.',
  tfng: 'FALSE means the text says the opposite. NOT GIVEN means the text does not say. Find the sentence first.',
  ynng: 'These ask for the opinion of the writer, not facts. NO means the writer says the opposite.',
  heading: 'Read the first and last sentences. Choose the heading for the whole paragraph, not one detail.',
  matching: 'Underline names and key words. The text almost always uses different words.',
  choice: 'Get the full idea before you choose. An option with the same words as the text is often a trap.',
  map: 'Find the starting point and north first, then follow the directions.',
  letter: 'Find proof for the right option and a reason to reject each wrong one.',
  other: 'Read the instructions carefully before you answer.',
};

const ROMAN = /^(x{0,1})(ix|iv|v?i{0,3})$/;
/** Dạng của từng câu. Gói mới ghi sẵn trong types, gói cũ thì suy từ đáp án. */
export function questionTypes(test: ExamPackTest, part: ExamPackPart): Record<number, QuestionType> {
  const out: Record<number, QuestionType> = {};
  const kinds = answerKinds(test, part);
  const pairs = new Set((test.swaps?.[part.skill] ?? []).flat());
  for (let n = part.from; n <= part.to; n++) {
    const first = test.answers[part.skill][n][0];
    const kind = kinds[n];
    out[n] = kind === 'tfng' || kind === 'ynng' ? kind : kind === 'letter' ? (pairs.has(n) ? 'choice' : 'letter') : first && ROMAN.test(first) ? 'heading' : 'gap';
  }
  for (const [range, type] of Object.entries(part.types ?? {})) {
    const [from, to] = range.split('-').map(Number);
    if (!(type in TYPE_LABEL)) continue;
    for (let n = Math.max(from, part.from); n <= Math.min(to || from, part.to); n++) out[n] = type as QuestionType;
  }
  return out;
}

/** Dạng câu của đề đã gõ sẵn, ghi bằng chữ tự do như "T/F/NG" hay "Matching Headings". */
export function typeFromName(name: string): QuestionType {
  const s = name.toLowerCase();
  if (/heading/.test(s)) return 'heading';
  if (/y\s*\/\s*n|yes/.test(s)) return 'ynng';
  if (/t\s*\/\s*f|true/.test(s)) return 'tfng';
  if (/map|plan|diagram label/.test(s)) return 'map';
  if (/match|classif|ending/.test(s)) return 'matching';
  if (/multiple|choice|mcq/.test(s)) return 'choice';
  if (/complet|gap|fill|short answer|note|form|summary|table|sentence/.test(s)) return 'gap';
  return 'other';
}

export type TypeTally = Record<string, [number, number]>;
export function tallyTypes(items: { type: QuestionType; right: boolean }[]): TypeTally {
  const out: TypeTally = {};
  for (const { type, right } of items) {
    const t = (out[type] ??= [0, 0]);
    t[1]++;
    if (right) t[0]++;
  }
  return out;
}

export interface TypeStat { skill: 'Listening' | 'Reading'; type: QuestionType; right: number; total: number; pct: number }
/** Tỉ lệ đúng theo dạng, chỉ lấy khoảng 40 câu gần nhất của mỗi dạng để thấy được tiến bộ. */
export function typeStats(history: ExamAttempt[]): TypeStat[] {
  const acc = new Map<string, TypeStat>();
  for (const a of history) {
    if ((a.skill !== 'Listening' && a.skill !== 'Reading') || !a.byType || typeof a.byType !== 'object') continue;
    for (const [type, pair] of Object.entries(a.byType)) {
      if (!(type in TYPE_LABEL) || !Array.isArray(pair)) continue;
      const id = `${a.skill}|${type}`;
      const s = acc.get(id) ?? { skill: a.skill, type: type as QuestionType, right: 0, total: 0, pct: 0 };
      if (s.total >= 40) continue;
      s.right += Number(pair[0]) || 0;
      s.total += Number(pair[1]) || 0;
      acc.set(id, s);
    }
  }
  return [...acc.values()].filter((s) => s.total > 0).map((s) => ({ ...s, pct: Math.round((s.right / s.total) * 100) })).sort((a, b) => a.pct - b.pct);
}
/** Dạng yếu nhất, chỉ xét khi đã làm đủ 8 câu và còn sai đáng kể. */
export const weakestType = (stats: TypeStat[]): TypeStat | null => stats.find((s) => s.total >= 8 && s.pct < 85 && s.type !== 'other') ?? null;

export interface ExamTarget { packId: string; testId: string; skill: 'Listening' | 'Reading'; /** 0 là cả đề. */ scope: number; label: string; purpose?: 'focus' | 'mock' }
/** Cam 19 và 20 để dành cho các tuần thi thử, làm trước thì điểm thi thử không còn đúng. */
export const isReserved = (packId: string): boolean => /cam(19|20)$/.test(packId);
const SHORT: Record<'Listening' | 'Reading', string> = { Listening: 'Listening', Reading: 'Reading' };

const label = (pack: ExamPack, test: ExamPackTest, skill: 'Listening' | 'Reading', scope: number) =>
  `${pack.title.replace(/^Cambridge IELTS /, 'Cam ')} ${test.title}, ${SHORT[skill]}${scope ? `, part ${scope}` : ', full test'}`;
const packNo = (p: ExamPack) => Number(/(\d+)$/.exec(p.id)?.[1] ?? 0);

export function mockTarget(week: number, skill: 'Listening' | 'Reading', exams: ExamPack[]): ExamTarget | null {
  const i = MOCK_WEEKS.indexOf(week);
  if (i < 0) return null;
  const id = i < 4 ? `cam19-t${i + 1}` : 'cam20-t1';
  for (const pack of exams) {
    const test = pack.tests?.find((t) => t.id === id && t.parts.some((p) => p.skill === skill));
    if (test) return { packId: pack.id, testId: id, skill, scope: 0, label: label(pack, test, skill, 0), purpose: 'mock' };
  }
  return null;
}

/** Đề kế tiếp chưa làm. Đủ giờ thì cả đề, không thì từng phần. */
export function nextExam(exams: ExamPack[], history: Pick<ExamAttempt, 'examId'>[], skill: 'Listening' | 'Reading', minutes: number, newest = false): ExamTarget | null {
  const done = new Set(history.map((a) => a.examId));
  // Mấy tuần cuối làm đề mới trước. Cam 17, 18 đã dùng để luyện từng phần nên xếp sau.
  const order = (p: ExamPack) => (newest ? (packNo(p) <= 16 ? -packNo(p) : packNo(p)) : packNo(p));
  const packs = exams.filter((p) => p.tests?.length && !isReserved(p.id)).sort((a, b) => order(a) - order(b));
  const whole = minutes >= (skill === 'Listening' ? 35 : 60);
  for (const pack of packs) for (const test of pack.tests) {
    const id = `${test.id}-${skill}`;
    const parts = test.parts.filter((p) => p.skill === skill);
    if (!parts.length || done.has(id)) continue;
    const left = parts.filter((p) => !done.has(`${id}-p${p.part}`));
    if (whole && left.length === parts.length) return { packId: pack.id, testId: test.id, skill, scope: 0, label: label(pack, test, skill, 0) };
    if (left.length) return { packId: pack.id, testId: test.id, skill, scope: left[0].part, label: label(pack, test, skill, left[0].part) };
  }
  return null;
}

/** Ngày thi thử cần đủ 40 câu một mạch. Không có Cam 19, 20 thì lấy đề chưa đụng tới, hết nữa mới lấy đề đã làm vài phần. */
export function fullExam(exams: ExamPack[], history: Pick<ExamAttempt, 'examId'>[], skill: 'Listening' | 'Reading'): ExamTarget | null {
  const done = history.map((a) => a.examId ?? '');
  const packs = exams.filter((p) => p.tests?.length && !isReserved(p.id)).sort((a, b) => packNo(a) - packNo(b));
  const all = packs.flatMap((pack) => pack.tests.map((test) => ({ pack, test, id: `${test.id}-${skill}` })))
    .filter(({ test, id }) => !done.includes(id) && test.parts.filter((p) => p.skill === skill).reduce((n, p) => n + p.to - p.from + 1, 0) >= 40);
  const best = all.find(({ id }) => !done.some((d) => d.startsWith(`${id}-p`))) ?? all[0];
  return best ? { packId: best.pack.id, testId: best.test.id, skill, scope: 0, label: label(best.pack, best.test, skill, 0), purpose: 'mock' } : null;
}

/** Một phần đề có nhiều câu thuộc dạng yếu. Lấy từ cuốn mới nhất lùi về, để không giẫm vào đề của ngày thi. */
export function focusExam(exams: ExamPack[], history: ExamAttempt[], skill: 'Listening' | 'Reading', type?: QuestionType, firstPartOnly = false): ExamTarget | null {
  const done = new Set(history.map((a) => a.examId));
  const packs = exams.filter((p) => p.tests?.length && !isReserved(p.id)).sort((a, b) => packNo(b) - packNo(a));
  for (const strict of type ? [true, false] : [false]) {
    for (const pack of packs) for (const test of [...pack.tests].reverse()) {
      const id = `${test.id}-${skill}`;
      if (done.has(id)) continue;
      for (const part of test.parts.filter((p) => p.skill === skill)) {
        if (done.has(`${id}-p${part.part}`) || (firstPartOnly && part.part !== 1)) continue;
        if (strict && Object.values(questionTypes(test, part)).filter((t) => t === type).length < 3) continue;
        return { packId: pack.id, testId: test.id, skill, scope: part.part, label: label(pack, test, skill, part.part), purpose: 'focus' };
      }
    }
  }
  return null;
}

let pending: ExamTarget | null = null;
/** Màn Hôm nay nhờ màn Thi thử mở sẵn một đề. */
export const requestExam = (t: ExamTarget | null): void => { pending = t; };
export const takeRequestedExam = (): ExamTarget | null => { const t = pending; pending = null; return t; };

export const MOCK_SKILLS: ExamSkill[] = ['Listening', 'Reading', 'Writing', 'Speaking'];
