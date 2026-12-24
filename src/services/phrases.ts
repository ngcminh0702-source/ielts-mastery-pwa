import type { SrsItem } from '../types';
import { compareDictation, type DictationResult } from './dictation';
import { FAST_MS } from './srs';

export interface Phrase { week: number; text: string; meaning: string; example: string }
export const PHRASE_FIRST_WEEK = 5;
export const PHRASE_LAST_WEEK = 32;
export const PHRASES_PER_WEEK = 15;
export const PHRASES_PER_DAY = 3;
const NOTE = 'Cụm tuần ';

let data: Promise<Phrase[]> | null = null;
export const loadPhrases = (): Promise<Phrase[]> => {
  data ??= import('../data/phrases.json').then((m) => Object.entries(m.default as unknown as Record<string, [string, string, string][]>)
    .flatMap(([week, list]) => list.map(([text, meaning, example]) => ({ week: Number(week), text, meaning, example }))))
    .catch((err) => { data = null; throw err; });
  return data;
};

/** Thẻ cụm từ lưu như thẻ thường, đánh dấu ở phần ghi chú nên đồng bộ và sao lưu không phải đổi gì. */
export const isPhrase = (i: Pick<SrsItem, 'type' | 'structureNote'>): boolean => i.type === 'phrasal' && !!i.structureNote?.startsWith(NOTE);
export const phraseCard = (p: Phrase) => ({ type: 'phrasal' as const, front: p.text, back: p.meaning, example: p.example, structureNote: `${NOTE}${p.week}` });

/** Số cụm mới còn học được tính đến tuần này. */
export const phrasesLeft = (week: number, known: number): number =>
  Math.max(0, (Math.min(week, PHRASE_LAST_WEEK) - PHRASE_FIRST_WEEK + 1) * PHRASES_PER_WEEK - known);

/** Cụm của tuần này trước, thiếu thì lấy cụm còn sót của tuần gần nhất. */
export function pickPhrases(list: Phrase[], week: number, items: SrsItem[], count: number): Phrase[] {
  const known = new Set(items.map((i) => i.front.toLowerCase()));
  return list.filter((p) => p.week <= week && !known.has(p.text.toLowerCase())).sort((a, b) => b.week - a.week).slice(0, Math.max(0, count));
}
/** Cụm mới học gần nhất, để gợi ý dùng trong bài viết. */
export const recentPhrases = (items: SrsItem[], count = 3): string[] =>
  items.filter(isPhrase).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, count).map((i) => i.front);

/** Tách câu ví dụ quanh chỗ khuyết. Không thấy cụm trong câu thì trả null. */
export function gapOf(example: string | undefined, text: string): [string, string] | null {
  if (!example) return null;
  const m = new RegExp(`(?<![\\p{L}\\p{N}-])${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}-])`, 'iu').exec(example);
  return m ? [example.slice(0, m.index), example.slice(m.index + m[0].length)] : null;
}
export const firstLetters = (text: string): string => text.split(' ').map((w) => (w.length > 1 ? `${w[0]}${'.'.repeat(Math.min(w.length - 1, 9))}` : w)).join(' ');

/** near: đúng cụm, gõ lệch một chữ cái. */
export function checkRecall(expected: string, typed: string): { grade: 'ok' | 'near' | 'wrong'; result: DictationResult } {
  const result = compareDictation(expected, typed);
  const full = result.heard === result.total && result.extras.length === 0;
  return { grade: !full ? 'wrong' : result.marks.some((m) => m.mark === 'near') ? 'near' : 'ok', result };
}

/** Đủ 550 từ thì mỗi ngày hỏi ngược 5 từ, đủ 1.300 từ thì 10 từ. */
export const reverseQuota = (learned: number): number => (learned >= 1300 ? 10 : learned >= 550 ? 5 : 0);
export const learnedWords = (items: SrsItem[]): number => items.filter((i) => i.type === 'vocab').length;
/** Chỉ hỏi ngược từ nghe là nhận ra ngay và đã qua vài lần ôn. */
export const canReverse = (i: SrsItem): boolean =>
  i.type === 'vocab' && !/[\s(]/.test(i.front) && i.lastMs !== undefined && i.lastMs <= FAST_MS && i.stepIndex >= 1 && gapOf(i.example, i.front) !== null;
