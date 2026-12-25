import { compareDictation, normalizeWord, type DictationResult } from './dictation';
import { dayInWeek, weekOf } from './weekPlan';

export const SOUND_KEY = 'ielts_v2_sound';
export type SoundKind = 'noi' | 'so' | 'to' | 'll' | 'of' | 's' | 'can' | 'spell' | 'td' | 'ed' | 'as' | 'stress' | 'gonna' | 'used' | 've' | 'dy' | 'h' | 'flap' | 'dup' | 'vv' | 'was' | 'for' | 'contrast' | 'mix';
/** Có mp3 là câu cắt từ audio VOA. Không có thì đọc bằng giọng máy. say là câu đọc lên khi khác với chữ phải gõ. */
export interface SoundItem { text: string; say?: string; mp3?: string; id?: string; s?: number; e?: number }
export interface SoundLesson { n: number; kind: SoundKind; title: string; rule: string[]; type: SoundItem[]; shadow: SoundItem[] }
export interface SoundState {
  done: Record<number, { date: string; right: number; total: number }>;
  /** Số lần chọn "biết mà nghe không ra" theo từng kiểu, tính từ lần học bài đó gần nhất. */
  misses: Partial<Record<SoundKind, number>>;
}

let data: Promise<SoundLesson[]> | null = null;
export const loadSounds = (): Promise<SoundLesson[]> => {
  data ??= import('../data/soundLessons.json').then((m) => m.default as unknown as SoundLesson[]).catch((err) => { data = null; throw err; });
  return data;
};

/** Tên các bài, để lịch học ghi được tên mà không phải tải cả bộ câu. */
export const SOUND_TITLES = ["Consonant to vowel links", "Numbers: -teen or -ty", "Small words are very weak", "Will becomes 'll", "Of, a, and are weak", "Endings -s and -es", "Can and can't", "Spelling names, emails, codes", "Final t and d disappear", "The -ed ending", "And, as, than in comparisons", "Main words are strong", "Gonna, wanna, gotta, lemme", "Used to and supposed to", "Have, has, had get short", "Did you becomes didja", "H disappears in he, him, her", "T between vowels sounds like d", "Two same sounds become one", "Vowel to vowel links", "Was, were, are are weak", "For, from, but, that", "Unusual stress has a meaning", "Everything at normal speed"];
export const SOUND_MINUTES = 6;
export const SOUND_WEEKS = 12;
/** Tuần 1 đến 12, ngày 1 và ngày 4. */
export function soundLessonOf(lessonNumber: number): number | null {
  const week = weekOf(lessonNumber);
  const day = dayInWeek(lessonNumber);
  return week <= SOUND_WEEKS && (day === 1 || day === 4) ? (week - 1) * 2 + (day === 1 ? 1 : 2) : null;
}

export function readSounds(): SoundState {
  try {
    const v = JSON.parse(localStorage.getItem(SOUND_KEY) || '{}');
    const obj = (x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    return { done: obj(v?.done) as SoundState['done'], misses: obj(v?.misses) as SoundState['misses'] };
  } catch {
    return { done: {}, misses: {} };
  }
}
const write = (s: SoundState) => localStorage.setItem(SOUND_KEY, JSON.stringify(s));
export function finishSound(lesson: Pick<SoundLesson, 'n' | 'kind'>, result: { date: string; right: number; total: number }): void {
  const s = readSounds();
  const misses = { ...s.misses };
  delete misses[lesson.kind];
  write({ done: { ...s.done, [lesson.n]: result }, misses });
}

/** Gõ dạng rút gọn hay dạng đầy đủ đều được: gonna và going to, I'll và I will. */
export function longForm(text: string): string {
  return text.replace(/\bgonna\b/gi, 'going to').replace(/\bwanna\b/gi, 'want to').replace(/\bgotta\b/gi, 'got to').replace(/\blemme\b/gi, 'let me')
    .replace(/\bcan['’]t\b/gi, 'can not').replace(/n['’]t\b/gi, ' not').replace(/['’]ll\b/gi, ' will').replace(/['’]ve\b/gi, ' have').replace(/['’]re\b/gi, ' are').replace(/\bI['’]m\b/gi, 'I am').replace(/\b(it|he|she|that|what|there)['’]s\b/gi, '$1 is');
}
export function checkTyped(expected: string, typed: string): DictationResult {
  const plain = compareDictation(expected, typed);
  if (plain.heard === plain.total) return plain;
  const long = compareDictation(longForm(expected), longForm(typed).replace(/\bcannot\b/gi, 'can not'));
  return long.heard === long.total ? { ...long, marks: compareDictation(expected, expected).marks, heard: plain.total, total: plain.total } : plain;
}

const VOWEL = /^[aeiou]/;
/** Đoán vì sao một từ quen mà nghe không ra, dựa vào từ đó và từ đứng cạnh. */
export function soundKindOf(words: string[], at: number): SoundKind | null {
  const w = normalizeWord(words[at] ?? '');
  const raw = (words[at] ?? '').toLowerCase().replace(/’/g, "'");
  const prev = normalizeWord(words[at - 1] ?? '');
  const next = normalizeWord(words[at + 1] ?? '');
  if (!w) return null;
  if (/^(gonna|wanna|gotta|lemme)$/.test(w)) return 'gonna';
  if (/^\d|(teen|ty)$/.test(w) && /\d|thir|for|fif|six|seven|eigh|nine|twen/.test(w)) return 'so';
  if (/^(used|supposed)$/.test(w) && next === 'to') return 'used';
  if (/'ll\b|^will$/.test(raw)) return 'll';
  if (/'ve\b/.test(raw) || /^(have|has|had)$/.test(w)) return 've';
  if (/^(can|cant)$/.test(w)) return 'can';
  if (/^(did|would|could|dont|meet)$/.test(w) && /^(you|your)$/.test(next)) return 'dy';
  if (/^(you|your)$/.test(w) && /[td]$/.test(prev)) return 'dy';
  if (w === 'to') return 'to';
  if (/^(of|and|a|an)$/.test(w)) return 'of';
  if (/^(as|than)$/.test(w)) return 'as';
  if (/^(he|him|his|her)$/.test(w) && at > 0) return 'h';
  if (/^(was|were|are)$/.test(w)) return 'was';
  if (/^(for|from|but|that)$/.test(w)) return 'for';
  if (/[a-z]{2,}ed$/.test(w)) return 'ed';
  if (/[^aeious]t$|[^aeiou]d$/.test(w) && next && !VOWEL.test(next)) return 'td';
  if (/[^s]s$/.test(w) && w.length > 3) return 's';
  if (/[aeiou]tt?(er|y|ing)$/.test(w)) return 'flap';
  if (VOWEL.test(w) && prev && !/[aeiouy]$/.test(prev)) return 'noi';
  if (!/[aeiouy]$/.test(w) && VOWEL.test(next)) return 'noi';
  return null;
}
const KINDS: SoundKind[] = ['noi', 'so', 'to', 'll', 'of', 's', 'can', 'spell', 'td', 'ed', 'as', 'stress', 'gonna', 'used', 've', 'dy', 'h', 'flap', 'dup', 'vv', 'was', 'for', 'contrast', 'mix'];
export const lessonOfKind = (kind: SoundKind): number => KINDS.indexOf(kind) + 1;
export function addSoundMisses(kinds: SoundKind[]): void {
  if (!kinds.length) return;
  const s = readSounds();
  const misses = { ...s.misses };
  for (const k of kinds) misses[k] = (misses[k] ?? 0) + 1;
  write({ ...s, misses });
}
/** Kiểu nối âm sót nhiều nhất, từ 3 lần trở lên mới nhắc. */
export function soundToReview(state: SoundState = readSounds()): { n: number; count: number } | null {
  const [kind, count] = Object.entries(state.misses).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0] ?? [];
  return kind && KINDS.includes(kind as SoundKind) && (count ?? 0) >= 3 ? { n: lessonOfKind(kind as SoundKind), count: count! } : null;
}
