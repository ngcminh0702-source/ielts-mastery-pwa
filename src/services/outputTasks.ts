import { mockSkill, outputSlot, weekOf, type OutputSlot } from './weekPlan';

export type ChartRow = [string, ...number[]];
export type TaskData =
  | { type: 'line' | 'bar' | 'table' | 'pie'; title: string; unit: string; cols: string[]; rows: ChartRow[] }
  | { type: 'process'; title: string; steps: string[] }
  | { type: 'map'; title: string; before: string[]; after: string[] };
/** essay: bài Task 2 rút ngắn, tuần 17 đến 20 tập ghép dần từng phần trước khi viết đủ 250 từ. */
export type WritingKind = 'sentences' | 'paragraph' | 'essay' | 'task1' | 'task2';
export interface WritingTask { week: number; slot: 'a' | 'b'; kind: WritingKind; topic: string; prompt: string; guide: string[]; phrases: string[]; sample: string; data?: TaskData }
export interface SpeakingTask { week: number; slot: 'a' | 'b'; kind: 'minute' | 'part12' | 'part23'; topic: string; part1: string[]; card: string; bullets: string[]; part3: string[]; guide: string[]; phrases: string[]; sample: string }
export interface MockOutput {
  week: number;
  task1: { prompt: string; data: TaskData };
  task2: { prompt: string };
  part1: { topics: { topic: string; questions: string[] }[] };
  part2: { card: string; bullets: string[] };
  part3: string[];
}
export interface OutputBank { writing: WritingTask[]; speaking: SpeakingTask[]; mocks: MockOutput[] }

let bank: Promise<OutputBank> | null = null;
export const loadOutputBank = (): Promise<OutputBank> => {
  bank ??= import('../data/outputBank.json').then((m) => m.default as unknown as OutputBank).catch((err) => { bank = null; throw err; });
  return bank;
};
export const findWriting = (b: OutputBank, s: OutputSlot) => b.writing.find((t) => t.week === s.week && t.slot === s.slot) ?? null;
export const findSpeaking = (b: OutputBank, s: OutputSlot) => b.speaking.find((t) => t.week === s.week && t.slot === s.slot) ?? null;

export const WRITING_RULES: Record<WritingKind, { min: number; minutes: number; label: string }> = {
  sentences: { min: 40, minutes: 10, label: 'Write 5 to 8 sentences' },
  paragraph: { min: 100, minutes: 20, label: 'Write one paragraph' },
  essay: { min: 120, minutes: 30, label: 'Build a Task 2 essay' },
  task1: { min: 150, minutes: 20, label: 'Writing Task 1' },
  task2: { min: 250, minutes: 40, label: 'Writing Task 2' },
};
export const countWords = (s: string): number => (s.trim() ? s.trim().split(/\s+/).length : 0);

/** Số liệu của đề viết thành chữ, để gửi kèm khi nhờ AI chấm. */
export function dataAsText(d?: TaskData): string {
  if (!d) return '';
  if (d.type === 'process') return `${d.title}\n${d.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
  if (d.type === 'map') return `${d.title}\nBefore: ${d.before.join('; ')}\nAfter: ${d.after.join('; ')}`;
  return `${d.title} (${d.unit})\n${['', ...d.cols].join(' | ')}\n${d.rows.map((r) => r.join(' | ')).join('\n')}`;
}

/** Bảng tự chấm: mỗi tiêu chí chọn câu gần đúng nhất với bài của mình. */
export interface CheckItem { name: string; levels: { band: number; text: string }[] }
const L = (a: string, b: string, c: string, d: string) => [{ band: 4, text: a }, { band: 5, text: b }, { band: 6, text: c }, { band: 7, text: d }];
export const WRITING_CHECK: CheckItem[] = [
  { name: 'Answering the task', levels: L('Too short, or one part of the task is missing', 'I answered, but with general ideas and few examples or numbers', 'All parts answered, main ideas are clear', 'Complete and clear, every idea has a reason or numbers') },
  { name: 'Organisation', levels: L('No paragraphs, ideas jump around', 'Paragraphs, but linking words repeat or feel forced', 'One idea in each paragraph, easy to follow', 'Flows well, uses this/these/such as well as linking words') },
  { name: 'Vocabulary', levels: L('I repeat a few basic words', 'Enough words, but I translate word by word', 'Some topic phrases, few mistakes', 'Exact words, little repetition, natural phrases') },
  { name: 'Grammar', levels: L('Mistakes in every sentence, hard to understand', 'Short sentences are right, long ones are often wrong', 'A mix of short and long sentences, still easy to understand', 'Most sentences have no mistakes') },
];
export const SPEAKING_CHECK: CheckItem[] = [
  { name: 'Fluency', levels: L('Many long stops in the middle of sentences', 'I finish my ideas but repeat or say um a lot', 'I keep talking and sometimes stop to think', 'Smooth for the full time, ideas link naturally') },
  { name: 'Vocabulary', levels: L('I leave sentences unfinished because I lack words', 'Enough words for familiar topics', 'I can explain another way when I forget a word', 'Natural phrases, little repetition') },
  { name: 'Grammar', levels: L('I often miss verbs or use the wrong tense', 'Short sentences are right, long ones are often wrong', 'Some long sentences, mistakes do not confuse', 'Most sentences are right') },
  { name: 'Pronunciation', levels: L('Hard to understand, even for me', 'Clear enough, but final sounds are often missing', 'Easy to understand, with final sounds and stress', 'Clear, with natural rhythm and linking') },
];
export function selfBand(items: CheckItem[], picks: Record<number, number>): number | null {
  if (items.some((_, i) => picks[i] === undefined)) return null;
  return Math.round((items.reduce((a, it, i) => a + it.levels[picks[i]].band, 0) / items.length) * 2) / 2;
}

export interface OutputEntry { id: string; date: string; skill: 'Writing' | 'Speaking'; title: string; words?: number; seconds?: number; band?: number; by?: 'ai' | 'self' }
export const OUTPUT_KEY = 'ielts_v2_outputs';
export function readOutputs(): OutputEntry[] {
  try {
    const v = JSON.parse(localStorage.getItem(OUTPUT_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}
export function saveOutput(e: OutputEntry): void {
  try { localStorage.setItem(OUTPUT_KEY, JSON.stringify([e, ...readOutputs().filter((x) => x.id !== e.id || x.date !== e.date)].slice(0, 400))); } catch { /* hết chỗ: thanh báo ở đầu trang đã nhắc */ }
}
export const essayKey = (id: string): string => `ielts_v2_write_${id}`;
/** at: lần cuối sửa chữ, để đồng bộ biết bản nào mới hơn. */
export interface EssayDraft { texts: string[]; sec: number; at?: string }
export function readEssay(id: string): EssayDraft | null {
  try {
    const v = JSON.parse(localStorage.getItem(essayKey(id)) || 'null');
    return v && Array.isArray(v.texts) ? { texts: v.texts.map(String), sec: Number(v.sec) || 0, ...(typeof v.at === 'string' && { at: v.at }) } : null;
  } catch { return null; }
}
/** Bài viết mấy hôm trước còn dở: có chữ mà chưa bấm lưu. Tìm ngược một tuần. */
export function unfinishedEssay(currentLesson: number): number | null {
  const saved = new Set(readOutputs().map((o) => o.id));
  for (let n = currentLesson - 1; n >= Math.max(1, currentLesson - 7); n--) {
    const slot = outputSlot(n);
    const id = mockSkill(n) === 'Writing' ? `mock-w${weekOf(n)}-Writing` : slot?.skill === 'Writing' ? `w${slot.week}${slot.slot}` : null;
    if (id && !saved.has(id) && readEssay(id)?.texts.some((t) => t.trim())) return n;
  }
  return null;
}
export function saveEssay(id: string, d: EssayDraft): boolean {
  // Chỉ mở ra xem thì không tính là vừa sửa.
  const old = readEssay(id);
  const same = !!old && old.texts.length === d.texts.length && old.texts.every((t, i) => t === d.texts[i]);
  try { localStorage.setItem(essayKey(id), JSON.stringify({ texts: d.texts, sec: d.sec, at: same ? old.at : new Date().toISOString() })); return true; } catch { return false; }
}
