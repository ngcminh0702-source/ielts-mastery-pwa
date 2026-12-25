import { getTodayISO } from './srs';
import { dayInWeek, weekOf } from './weekPlan';

export const EXTRA_KEY = 'ielts_v2_extra';

export interface ExtraItem {
  id: string;
  source: 'voa';
  title: string;
  /** Bài nói về gì, viết bằng tiếng Việt, không lộ đáp án. */
  vi: string;
  url: string;
  mp3: string;
  sec: number;
  words: number;
  wpm: number;
  /** Điểm khó tính từ từ vựng, tốc độ nói, độ dài câu và số người nói. */
  score: number;
  topic: string;
  /** Người viết hoặc người đọc bài, để ghi nguồn. */
  credit?: string;
  paras: string[];
  questions: { q: string; options: string[]; answer: number; why: string }[];
  hard: { w: string; vi: string }[];
}
/** later: chỗ để dành cho 6 Minute English, sau này đổi id ở đây là xong, tiến độ ghi theo ngày nên không mất. */
export interface ExtraSlot { id: string; later?: 'bbc' }
export interface ExtraData { slots: ExtraSlot[]; items: ExtraItem[] }

export type Level = 'Easy' | 'Medium' | 'Hard';
export const levelOf = (score: number): Level => (score < 30 ? 'Easy' : score < 40 ? 'Medium' : 'Hard');

/** 0 chưa hiểu, 1 hiểu một nửa, 2 hiểu gần hết. */
export type Feel = 0 | 1 | 2;
export interface ExtraRecord { date: string; at: string; right: number; total: number; feel: Feel; lesson: number; relistened?: string }
export interface ExtraState {
  /** Bài đã nghe xong, theo mã bài. */
  done: Record<string, ExtraRecord>;
  /** Bài đã mở hoặc đã đổi cho từng ngày học, để mở lại vẫn đúng bài đó. */
  days: Record<string, string>;
}

let data: Promise<ExtraData> | null = null;
export const loadExtra = (): Promise<ExtraData> => {
  data ??= import('../data/voaListen.json').then((m) => m.default as unknown as ExtraData).catch((err) => { data = null; throw err; });
  return data;
};

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export function readExtra(): ExtraState {
  try {
    const v = JSON.parse(localStorage.getItem(EXTRA_KEY) || '{}');
    return { done: isObject(v?.done) ? (v.done as ExtraState['done']) : {}, days: isObject(v?.days) ? (v.days as ExtraState['days']) : {} };
  } catch {
    return { done: {}, days: {} };
  }
}
const write = (s: ExtraState) => localStorage.setItem(EXTRA_KEY, JSON.stringify(s));

export type ExtraKind = 'new' | 'again' | 'rest';
/** Mỗi tuần 4 bài mới: ngày 1, 2, 4, 5. Ngày 3 và 6 nghe lại, ngày 7 nghỉ. */
export const extraKind = (lesson: number): ExtraKind => { const d = dayInWeek(lesson); return d === 7 ? 'rest' : d === 3 || d === 6 ? 'again' : 'new'; };
const NEW_DAYS = [1, 2, 4, 5];
export const slotIndex = (lesson: number): number => (weekOf(lesson) - 1) * 4 + NEW_DAYS.indexOf(dayInWeek(lesson));

/** Hai bài gần nhất đều chưa hiểu thì hôm nay cho bài dễ hơn. */
export function needsEasier(state: ExtraState): boolean {
  const last = Object.values(state.done).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 2);
  return last.length === 2 && last.every((r) => r.feel === 0);
}

export interface ExtraPick { item: ExtraItem; kind: 'new' | 'again'; easier?: boolean }
export function pickExtra(data: ExtraData, lesson: number, state: ExtraState, today = getTodayISO()): ExtraPick | null {
  const kind = extraKind(lesson);
  if (kind === 'rest') return null;
  const byId = new Map(data.items.map((i) => [i.id, i]));
  const kept = byId.get(state.days[lesson]);
  // Hôm trước nghe rồi mà bài học chưa xong thì hôm nay nghe lại bài đó, không tiêu bài của ngày sau.
  if (kept) return { item: kept, kind: state.done[kept.id] && state.done[kept.id].date < today ? 'again' : kind };
  if (kind === 'again') {
    // Bài hai ngày liền trước, ưu tiên bài hiểu ít hơn. Chưa nghe bài nào thì lấy bài xếp sẵn.
    const recent = [lesson - 1, lesson - 2].map((l) => ({ lesson: l, item: byId.get(state.days[l]) ?? byId.get(data.slots[slotIndex(l)]?.id) }))
      .filter((x): x is { lesson: number; item: ExtraItem } => !!x.item);
    const heard = recent.filter((x) => state.done[x.item.id]).sort((a, b) => state.done[a.item.id].feel - state.done[b.item.id].feel);
    const pick = heard[0] ?? recent[0];
    return pick ? { item: pick.item, kind } : null;
  }
  const base = byId.get(data.slots[slotIndex(lesson)]?.id);
  if (!base) return null;
  // Bài đã mở cho một ngày khác thì không giao lại.
  const used = new Set([...Object.keys(state.done), ...Object.entries(state.days).filter(([l]) => Number(l) !== lesson).map(([, id]) => id)]);
  if (needsEasier(state)) {
    const last = Object.entries(state.done).sort((a, b) => b[1].at.localeCompare(a[1].at)).slice(0, 2).map(([id]) => byId.get(id)?.score ?? base.score);
    const limit = Math.min(base.score, ...last);
    const easier = data.items.filter((i) => i.score < limit && !used.has(i.id)).sort((a, b) => b.score - a.score)[0];
    // Không còn bài mới nào dễ hơn thì nghe lại bài dễ đã hiểu.
    const known = data.items.filter((i) => i.score < limit && (state.done[i.id]?.feel ?? 0) > 0).sort((a, b) => b.score - a.score)[0];
    const item = easier ?? known;
    if (item) return { item, kind, easier: true };
  }
  if (!used.has(base.id)) return { item: base, kind };
  return { item: nearest(data, base, used) ?? base, kind };
}

const nearest = (data: ExtraData, base: ExtraItem, used: ReadonlySet<string>): ExtraItem | undefined =>
  data.items.filter((i) => i.id !== base.id && !used.has(i.id)).sort((a, b) => Math.abs(a.score - base.score) - Math.abs(b.score - base.score))[0];

/** Nút "Đổi bài khác": bài chưa nghe có độ khó gần nhất. */
export function swapExtra(data: ExtraData, lesson: number, current: ExtraItem): ExtraItem | null {
  const state = readExtra();
  const used = new Set([...Object.keys(state.done), ...Object.values(state.days), current.id]);
  const next = nearest(data, current, used);
  if (!next) return null;
  write({ ...state, days: { ...state.days, [lesson]: next.id } });
  return next;
}
export function openExtra(lesson: number, id: string): void {
  const state = readExtra();
  if (state.days[lesson] !== id) write({ ...state, days: { ...state.days, [lesson]: id } });
}
export function finishExtra(lesson: number, id: string, kind: 'new' | 'again', result: { date: string; right: number; total: number; feel: Feel }): void {
  const state = readExtra();
  const old = state.done[id];
  const at = new Date().toISOString();
  const record: ExtraRecord = kind === 'again' && old ? { ...old, feel: result.feel, relistened: result.date } : { ...result, at, lesson };
  write({ done: { ...state.done, [id]: record }, days: { ...state.days, [lesson]: id } });
}

/** Nghe hai lượt, trả lời câu hỏi. Ngày nghe lại chỉ một lượt kèm lời thoại. */
export const extraMinutes = (item: ExtraItem, kind: 'new' | 'again'): number => Math.max(3, Math.round((item.sec * (kind === 'new' ? 2 : 1)) / 60) + (kind === 'new' ? 3 : 1));
export const clock = (sec: number): string => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** Mỗi tuần đầu có thêm một bài ELLLO khớp ngữ pháp, không bắt buộc. */
const ELLLO: [string, string][] = [
  ['A1-01-Be-Verbs-Introductions', 'The verb be, introductions'], ['A2-04-Will', 'Will'], ['A2-23-Much-Many', 'Much and many'], ['A2-12-May-Might', 'May and might'],
  ['A2-13-Connectors', 'Linking words'], ['A2-09-Comparatives', 'Comparatives'], ['A2-06-Past-Tense-Ed', 'Past simple with -ed'], ['A2-10-Superlatives', 'Superlatives'],
];
export const BBC_LIST = 'https://www.bbc.co.uk/learningenglish/features/6-minute-english';
export function moreListening(lesson: number): { label: string; url: string } {
  const e = ELLLO[weekOf(lesson) - 1];
  return e ? { label: `ELLLO: ${e[1]}`, url: `https://elllo.org/book/${e[0].slice(0, 2)}/${e[0]}.html` } : { label: 'BBC 6 Minute English', url: BBC_LIST };
}
