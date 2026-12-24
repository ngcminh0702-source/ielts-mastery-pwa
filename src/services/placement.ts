import { GRAMMAR_BLOCKS, PLACEMENT_READING } from '../data/placementTest';
import { buildChoices, COMMON_WORDS, type DeckEntry } from './deck';
import { hashString } from './exercise';
import { isExamAudio, listClips, pickDictation } from './listening';
import type { ListeningPack } from './packTypes';
import { minutesForWeek, type StudyMinutes } from './weekPlan';

export const PLACEMENT_KEY = 'ielts_v2_placement';
export const DONT_KNOW = '?';
const WORDS_PER_BAND = 5;
const DICTATION_COUNT = 8;

export interface PlacementWord { w: string; m: string; choices: string[]; band: number }
export interface DictationRef { packId: string; trackId: string; sentence: number }
export interface PlacementState {
  startedAt: string;
  /** Mã câu và lựa chọn; "?" là chưa biết. */
  answers: Record<string, string>;
  /** Chọn một lần lúc bắt đầu, để nhập thêm gói giữa chừng không làm đổi câu. null là chưa có gói nghe. */
  dictation: DictationRef[] | null;
  heard: Record<string, { heard: number; total: number }>;
  /** Câu nghe chép đang gõ dở và số lần đã nghe. */
  draft?: { id: string; text: string; plays: number };
  doneAt?: string;
  /** Bài đang học trước khi đổi tuần theo gợi ý, để quay lại được. */
  previousDay?: number;
}
export interface PlacementResult {
  vocabPct: number; vocabSize: number;
  grammar: { fromWeek: number; toWeek: number; label: string; right: number; total: number; missed: string[] }[];
  grammarPct: number;
  readingPct: number;
  /** null là không có phần nghe. */
  listenPct: number | null;
  band: [number, number];
  week: number;
  minutes: StudyMinutes;
  strong: string[];
  weak: string[];
}

/** Năm khúc của bộ từ, mỗi khúc năm từ, để ước lượng biết khoảng bao nhiêu từ. */
export function placementWords(deck: DeckEntry[]): PlacementWord[] {
  const edges = [0, COMMON_WORDS / 2, COMMON_WORDS, COMMON_WORDS + 500, COMMON_WORDS + 1000, deck.length];
  return edges.slice(1).flatMap((end, band) => {
    const slice = deck.slice(edges[band], end).filter((d) => d.w.length >= 4);
    const step = slice.length / WORDS_PER_BAND;
    return Array.from({ length: Math.min(WORDS_PER_BAND, slice.length) }, (_, i) => {
      const d = slice[Math.floor((i + 0.5) * step)];
      let seed = hashString(d.w);
      const random = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
      return { w: d.w, m: d.m, band, choices: buildChoices({ front: d.w, back: d.m, pos: d.p }, deck, random) };
    });
  });
}

/** Tám câu nghe chép, từ câu ngắn đến câu dài. Ưu tiên gói luyện nghe, không lấy audio của đề. */
export function placementDictation(packs: ListeningPack[]): DictationRef[] | null {
  const pool = packs.filter((p) => !isExamAudio(p));
  const seen = new Set<string>();
  const all = pool.flatMap(listClips).flatMap((c) => pickDictation(c.track.sentences.filter((s) => c.clip.sentenceIds.includes(s.id)))
    .filter((s) => s.words.length >= 4 && s.words.every((w) => w.p >= 0.8) && !/\d/.test(s.text) && !seen.has(s.text) && seen.add(s.text))
    .map((s) => ({ packId: c.pack.id, trackId: c.track.id, sentence: s.id, size: s.words.length, order: hashString(s.text) })));
  if (all.length < DICTATION_COUNT) return null;
  const byOrder = [...all].sort((a, b) => a.order - b.order);
  const sizes = [[4, 6], [7, 9], [10, 12], [13, 20]] as const;
  const picked = sizes.flatMap(([lo, hi]) => byOrder.filter((s) => s.size >= lo && s.size <= hi).slice(0, 2));
  for (const s of byOrder) { if (picked.length >= DICTATION_COUNT) break; if (!picked.includes(s)) picked.push(s); }
  return picked.sort((a, b) => a.size - b.size).map(({ packId, trackId, sentence }) => ({ packId, trackId, sentence }));
}

const pct = (right: number, total: number) => (total ? Math.round((right / total) * 100) : 0);
const half = (n: number) => Math.round(n * 2) / 2;

export function scorePlacement(words: PlacementWord[], state: PlacementState, deckSize: number): PlacementResult {
  const bands = [...new Set(words.map((w) => w.band))];
  const rate = bands.map((b) => { const list = words.filter((w) => w.band === b); return list.filter((w) => state.answers[`w:${w.w}`] === w.m).length / list.length; });
  const size = [500, 500, 500, 500, Math.max(0, deckSize - 2000)];
  const vocabSize = Math.min(deckSize, Math.round(rate.reduce((a, r, i) => a + r * size[i], 0) / 100) * 100);
  const vocabPct = pct(words.filter((w) => state.answers[`w:${w.w}`] === w.m).length, words.length);
  const grammar = GRAMMAR_BLOCKS.map((b) => {
    const missed = b.items.filter((q) => state.answers[q.id] !== q.answer);
    return { fromWeek: b.fromWeek, toWeek: b.toWeek, label: b.label, right: b.items.length - missed.length, total: b.items.length, missed: missed.map((q) => q.topic) };
  });
  const grammarPct = pct(grammar.reduce((a, g) => a + g.right, 0), grammar.reduce((a, g) => a + g.total, 0));
  const readingPct = pct(PLACEMENT_READING.items.filter((q) => state.answers[q.id] === q.answer).length, PLACEMENT_READING.items.length);
  const heard = Object.values(state.heard);
  // Bỏ qua hết vì mất gói nghe thì là chưa đo, không phải 0%.
  const heardTotal = heard.reduce((a, h) => a + h.total, 0);
  const listenPct = state.dictation?.length && heardTotal ? pct(heard.reduce((a, h) => a + h.heard, 0), heardTotal) : null;

  // Khối đầu tiên chưa đúng 4/5 là chỗ nên học lại từ đó. Từ vựng, nghe quá yếu thì kéo về sớm hơn.
  let week = grammar.find((g) => g.right < 4)?.fromWeek ?? 17;
  if (vocabPct < 40) week = Math.min(week, 1);
  else if (vocabPct < 60) week = Math.min(week, 5);
  if (listenPct !== null && listenPct < 35) week = Math.min(week, 5);
  else if (listenPct !== null && listenPct < 55) week = Math.min(week, 9);
  if (readingPct < 50) week = Math.min(week, 9);

  // Thước đo thô: 0% tương ứng khoảng 2.5, đúng hết khoảng 6.0. Bài này không đủ khó để đo cao hơn.
  const parts = [vocabPct, grammarPct, readingPct, ...(listenPct === null ? [] : [listenPct])];
  const mid = half(2.5 + (parts.reduce((a, p) => a + p, 0) / parts.length / 100) * 3.5);
  const band: [number, number] = [Math.max(2, Math.min(5.5, mid - 0.5)), Math.min(6, Math.max(2.5, mid))];

  const named: [string, number][] = [['Từ vựng khi nghe', vocabPct], ['Ngữ pháp', grammarPct], ['Đọc hiểu', readingPct], ...(listenPct === null ? [] : [['Nghe chép câu', listenPct] as [string, number]])];
  return {
    vocabPct, vocabSize, grammar, grammarPct, readingPct, listenPct, band, week, minutes: minutesForWeek(week),
    strong: named.filter(([, p]) => p >= 75).map(([n]) => n),
    weak: named.filter(([, p]) => p < 55).sort((a, b) => a[1] - b[1]).map(([n]) => n),
  };
}

export function readPlacement(): PlacementState | null {
  try {
    const v = JSON.parse(localStorage.getItem(PLACEMENT_KEY) || 'null');
    return v && typeof v === 'object' && v.answers && typeof v.answers === 'object' ? { ...v, heard: v.heard ?? {}, dictation: Array.isArray(v.dictation) ? v.dictation : null } : null;
  } catch {
    return null;
  }
}
export const savePlacement = (s: PlacementState): void => localStorage.setItem(PLACEMENT_KEY, JSON.stringify(s));
