import { mockSkill, outputSlot, weekOf, type OutputSlot } from './weekPlan';

export type ChartRow = [string, ...number[]];
export type TaskData =
  | { type: 'line' | 'bar' | 'table'; title: string; unit: string; cols: string[]; rows: ChartRow[] }
  | { type: 'process'; title: string; steps: string[] }
  | { type: 'map'; title: string; before: string[]; after: string[] };
export type WritingKind = 'sentences' | 'paragraph' | 'task1' | 'task2';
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
  sentences: { min: 40, minutes: 10, label: 'Viết 5 đến 8 câu' },
  paragraph: { min: 100, minutes: 20, label: 'Viết một đoạn văn' },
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
  { name: 'Trả lời đúng đề', levels: L('Thiếu số từ, hoặc bỏ sót một phần đề', 'Có trả lời nhưng ý chung chung, thiếu ví dụ hay số liệu', 'Trả lời đủ các phần, ý chính rõ', 'Đủ, rõ, ý nào cũng có giải thích hoặc số liệu đi kèm') },
  { name: 'Mạch bài', levels: L('Chưa chia đoạn, ý nhảy lung tung', 'Có chia đoạn nhưng từ nối lặp hoặc gượng', 'Mỗi đoạn một ý, đọc trôi', 'Đọc liền mạch, dùng this/these/such để nối thay vì chỉ dùng từ nối') },
  { name: 'Từ vựng', levels: L('Lặp vài từ rất cơ bản', 'Đủ từ để nói ý, còn dịch từng chữ', 'Có cụm từ theo chủ đề, sai ít', 'Từ chính xác, ít lặp, dùng cụm tự nhiên') },
  { name: 'Ngữ pháp', levels: L('Câu nào cũng có lỗi, đọc phải đoán', 'Câu đơn đúng, câu dài hay sai', 'Trộn câu đơn và câu phức, lỗi không làm khó hiểu', 'Phần lớn câu không có lỗi') },
];
export const SPEAKING_CHECK: CheckItem[] = [
  { name: 'Trôi chảy', levels: L('Dừng lâu giữa câu nhiều lần', 'Nói được hết ý nhưng hay lặp lại hoặc ậm ừ', 'Nói liền, thỉnh thoảng dừng để nghĩ', 'Nói liền mạch đủ thời gian, nối ý tự nhiên') },
  { name: 'Từ vựng', levels: L('Thiếu từ nên bỏ dở câu', 'Đủ từ cho chuyện quen thuộc', 'Diễn đạt vòng được khi quên từ', 'Có cụm từ tự nhiên, ít lặp') },
  { name: 'Ngữ pháp', levels: L('Hay thiếu động từ hoặc sai thì', 'Câu ngắn đúng, câu dài hay sai', 'Có câu phức, lỗi không gây hiểu nhầm', 'Phần lớn câu đúng') },
  { name: 'Phát âm', levels: L('Nghe lại chính mình cũng khó hiểu', 'Hiểu được nhưng hay thiếu âm cuối', 'Dễ hiểu, có âm cuối, có nhấn', 'Rõ, có ngữ điệu, nối âm tự nhiên') },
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
