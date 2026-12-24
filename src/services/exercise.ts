import type { DuolingoExercise } from '../data/duolingoPath';

/** Chuẩn hóa để so đáp án gõ tay: bỏ khác biệt hoa/thường, dấu nháy cong của điện thoại, dấu câu cuối. */
export function normalizeAnswer(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.,!?;:]+$/, '')
    .trim()
    .toLowerCase();
}

export function isTypedAnswerCorrect(typed: string, accepted: string[] = []): boolean {
  const clean = normalizeAnswer(typed);
  return clean.length > 0 && accepted.some((a) => normalizeAnswer(a) === clean);
}

/** Hai câu có cùng chữ ký là cùng một câu, dù nằm ở bài khác. */
export function exerciseSignature(ex: DuolingoExercise): string {
  return [ex.kind, ex.prompt, ex.sentenceWithBlank, ex.targetSentence, ex.audioText]
    .map((s) => (s ?? '').replace(/\s+/g, ' ').trim().toLowerCase())
    .join('|');
}

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIXED_SETS = /^(true|false|not given|yes|no|đúng|sai)$/i;
const LABELLED = /^(option|paragraph|section|passage|speaker|đoạn)\s+[a-h0-9]+\b|^[a-h]$/i;
const KEEP_LAST = /^(none|all|both|neither)\b.*(these|above|them|correct)?$|^(cả|tất cả|không có)\b/i;

export function hasFixedOrder(options: string[]): boolean {
  return options.every((o) => FIXED_SETS.test(o.trim())) || options.every((o) => LABELLED.test(o.trim()));
}

/**
 * Thứ tự hiển thị: phần tử thứ i là chỉ số gốc của lựa chọn hiện ở vị trí i.
 * Chấm điểm vẫn dùng chỉ số gốc nên dữ liệu cũ không bị ảnh hưởng.
 */
export function optionOrder(ex: DuolingoExercise, salt = ''): number[] {
  const options = ex.options ?? [];
  const identity = options.map((_, i) => i);
  if (options.length < 2 || hasFixedOrder(options)) return identity;

  const pinned = identity.filter((i) => i === options.length - 1 && KEEP_LAST.test(options[i].trim()));
  const movable = identity.filter((i) => !pinned.includes(i));
  const rand = seededRandom(hashString(`${exerciseSignature(ex)}#${salt}`));
  for (let i = movable.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [movable[i], movable[j]] = [movable[j], movable[i]];
  }
  return [...movable, ...pinned];
}

/** Câu "Sẵn sàng chưa? Yes! / Yes! / Yes! / Yes!" chỉ để đủ số lượng, không dạy gì nên không đưa vào buổi học. */
export function isFillerExercise(ex: DuolingoExercise): boolean {
  const options = ex.options;
  return !!options && options.length > 1 && new Set(options.map((o) => normalizeAnswer(o))).size === 1;
}

/** Câu điền từ in luôn đáp án trong ngoặc, trừ khi đúng ý là giữ nguyên dạng từ. */
export function leakedAnswer(ex: DuolingoExercise): string | null {
  if (ex.kind !== 'fill' || !ex.acceptedAnswers) return null;
  const text = ex.sentenceWithBlank || ex.prompt;
  const hints = [...text.matchAll(/\(([^)]*)\)/g)].map((m) => normalizeAnswer(m[1]));
  const hit = ex.acceptedAnswers.find((a) => hints.includes(normalizeAnswer(a)));
  return hit ?? null;
}
