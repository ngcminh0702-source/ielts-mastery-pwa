import type { DuolingoExercise, DuolingoLessonNode, LessonSection } from '../data/duolingoPath';
import type { IeltsSkill } from '../types';
import { exerciseSignature, isFillerExercise } from './exercise';
import { EXAM_PHASE_FROM_WEEK, getDayKind, outputSlot, weekOf, type StudyMinutes } from './weekPlan';

export interface SessionItem {
  secIdx: number;
  exIdx: number;
  /** Trùng khóa tiến độ đã lưu từ bản cũ, không được đổi định dạng. */
  key: string;
}

export interface LessonSession {
  core: SessionItem[];
  extra: SessionItem[];
}

export type { StudyMinutes };

/** Số câu chính của một buổi đủ thời gian cho bài học. Ngày có viết hoặc nói thì bài học ngắn lại. */
export const CORE_SIZE: Record<StudyMinutes, number> = { 30: 15, 60: 25, 90: 35, 120: 45 };
/** Phần soạn thêm từ tuần 7 được ưu tiên hơn bộ câu cũ. Thì bổ sung ở tuần 1, 2 chia đều với ngữ pháp của ngày. */
const PLUS_WEIGHT = 4;
/** Buổi ngắn hơn chừng này câu thì chỉ hỏi vài câu của bài đọc. */
const MIN_FOR_PASSAGE = 17;

const SKILL_WEIGHT: Record<IeltsSkill, number> = {
  Grammar: 0.32,
  Vocab: 0.24,
  Listening: 0.16,
  Reading: 0.2,
  Writing: 0.08,
  Speaking: 0.08,
};

/**
 * Từ tuần 17, phần Đọc và Nói cũ là câu ghép từ khóa vào khuôn có sẵn, nhiều câu sai ngữ pháp hoặc không cần đọc bài cũng trả lời được.
 * Vẫn giữ trong dữ liệu để tiến độ cũ không lệch chỗ, nhưng không đưa vào buổi học nữa.
 */
export const isRetired = (lessonNumber: number, s: LessonSection): boolean =>
  weekOf(lessonNumber) >= EXAM_PHASE_FROM_WEEK && !s.id.startsWith('plus-') && ['Reading', 'Speaking', 'Writing'].includes(s.skill);

/**
 * Bài viết, bài nói gắn ở cuối bài học. Chỉ vài câu ngắn của tuần 1 đến 6 nằm trong giờ học, vào ngày chưa có buổi viết hoặc nói.
 * Từ tuần 7 là cả đoạn 80 đến 250 từ, không có trong số phút của ngày nên chuyển sang phần luyện thêm. Từ tuần 17 đã có đề riêng.
 */
export function lessonOutput(lessonNumber: number): 'core' | 'extra' | null {
  const week = weekOf(lessonNumber);
  if (week >= EXAM_PHASE_FROM_WEEK) return null;
  return week <= 6 && !outputSlot(lessonNumber) ? 'core' : 'extra';
}

export const itemKey = (secIdx: number, exIdx: number): string => `${secIdx}-${exIdx}`;

/** Lấy n phần tử trải đều từ đầu tới cuối, vì trong mỗi phần câu đi từ dễ đến khó. */
function pickEvenly<T>(items: T[], n: number): T[] {
  if (n <= 0) return [];
  if (n >= items.length) return items;
  if (n === 1) return [items[0]];
  const step = (items.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => items[Math.round(i * step)]);
}

function quotas(lesson: DuolingoLessonNode, size: number, available: number[]): number[] {
  const isPlus = (s: LessonSection) => s.id.startsWith('plus-');
  const boost = weekOf(lesson.lessonNumber) >= 7 ? PLUS_WEIGHT : 1;
  // Đã có bài đọc dài thì không lấy thêm câu đọc lẻ một, hai dòng.
  // Đọc cả bài rồi thì trả lời hết câu của bài đó, và mỗi buổi chỉ một bài.
  const passage = lesson.sections.findIndex((s) => isPlus(s) && s.skill === 'Reading');
  const full = passage >= 0 && size >= MIN_FOR_PASSAGE ? available[passage] : 0;
  // Từ tuần 17 phần cũ chỉ góp ngữ pháp và từ vựng của chủ đề, mỗi phần vài câu, để không phải mở ghi chú chỉ cho một câu.
  const late = weekOf(lesson.lessonNumber) >= EXAM_PHASE_FROM_WEEK;
  const share = (s: LessonSection, i: number): number => {
    if (passage >= 0 && s.skill === 'Reading') return i === passage && !full ? boost : 0;
    if (isPlus(s)) return boost;
    return !late ? 1 : s.skill === 'Listening' ? 0 : 2;
  };
  const weights = lesson.sections.map((s, i) => share(s, i) * (SKILL_WEIGHT[s.skill] ?? 0.1));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const out = weights.map((w, i) => (full && i === passage ? full : Math.min(available[i], Math.round((w / total) * (size - full)))));
  // Phần nào thiếu câu thì chia chỗ trống cho phần còn dư.
  let missing = size - out.reduce((a, b) => a + b, 0);
  while (missing > 0) {
    const i = out.findIndex((q, idx) => q < available[idx] && weights[idx] > 0);
    const any = i >= 0 ? i : out.findIndex((q, idx) => q < available[idx]);
    if (any < 0) break;
    for (let k = any; k < out.length && missing > 0; k++) {
      if (out[k] < available[k] && (i < 0 || weights[k] > 0)) {
        out[k]++;
        missing--;
      }
    }
  }
  while (missing < 0) {
    const rest = out.map((q, idx) => (full && idx === passage ? -1 : q));
    out[rest.indexOf(Math.max(...rest))]--;
    missing++;
  }
  return out;
}

/**
 * Chia câu cho cả tuần một lượt để trong phần chính của tuần không có câu nào lặp lại.
 * Kết quả chỉ phụ thuộc nội dung và cỡ buổi học, nên mở lại lúc nào cũng ra đúng các câu cũ.
 */
export function buildWeekSessions(weekLessons: DuolingoLessonNode[], size: number | ((lessonNumber: number) => number)): Map<number, LessonSession> {
  const usedInWeek = new Set<string>();
  const result = new Map<number, LessonSession>();
  const drills = weekLessons.filter((l) => getDayKind(l.lessonNumber) === 'drill');

  drills.forEach((lesson, drillIdx) => {
    const drillsLeft = drills.length - drillIdx;
    const seenHere = new Set<string>();
    const fresh = lesson.sections.map((sec, secIdx) =>
      (isRetired(lesson.lessonNumber, sec) ? [] : sec.exercises)
        .map((ex, exIdx) => ({ ex, item: { secIdx, exIdx, key: itemKey(secIdx, exIdx) }, sig: exerciseSignature(ex) }))
        .filter(({ ex, sig }) => {
          if (isFillerExercise(ex)) return false;
          if (usedInWeek.has(sig) || seenHere.has(sig)) return false;
          seenHere.add(sig);
          return true;
        })
    );
    // Phần nào cả tuần dùng chung một bộ câu thì chỉ lấy phần của hôm nay, chừa lại cho các ngày sau.
    const laterSigs = new Set(
      drills.slice(drillIdx + 1).flatMap((l) => l.sections.flatMap((s) => s.exercises.map(exerciseSignature)))
    );
    const available = fresh.map((list) => {
      const shared = list.filter((x) => laterSigs.has(x.sig)).length;
      return list.length - shared + Math.ceil(shared / drillsLeft);
    });
    const want = quotas(lesson, typeof size === 'number' ? size : size(lesson.lessonNumber), available);
    const core = fresh.flatMap((list, i) => pickEvenly(list, want[i]));
    core.forEach((x) => usedInWeek.add(x.sig));
    result.set(lesson.lessonNumber, { core: core.map((x) => x.item), extra: [] });
  });

  for (const lesson of weekLessons) {
    const session = result.get(lesson.lessonNumber) ?? { core: [], extra: [] };
    const taken = new Set(session.core.map((c) => c.key));
    const seen = new Set(session.core.map((c) => exerciseSignature(lesson.sections[c.secIdx].exercises[c.exIdx])));
    const extra: SessionItem[] = [];
    lesson.sections.forEach((sec, secIdx) =>
      !isRetired(lesson.lessonNumber, sec) && sec.exercises.forEach((ex, exIdx) => {
        const key = itemKey(secIdx, exIdx);
        const sig = exerciseSignature(ex);
        if (taken.has(key) || seen.has(sig) || isFillerExercise(ex)) return;
        seen.add(sig);
        extra.push({ secIdx, exIdx, key });
      })
    );
    result.set(lesson.lessonNumber, { core: session.core, extra });
  }
  return result;
}

export interface SavedLessonProgress {
  secIdx?: number;
  exIdx?: number;
  answeredTotal?: number;
  answeredMap?: Record<string, boolean>;
}

export interface LessonStatus {
  answered: number;
  total: number;
  correct: number;
  pct: number;
  done: boolean;
}

/** Bài coi là xong khi hết câu chính. Bài đã xong ở bản cũ vẫn được giữ là xong. */
export function lessonStatus(
  session: LessonSession,
  saved: SavedLessonProgress | null,
  completedFlag: boolean
): LessonStatus {
  const map = saved?.answeredMap ?? {};
  const answered = session.core.filter((c) => map[c.key] !== undefined).length;
  const correct = session.core.filter((c) => map[c.key] === true).length;
  const total = session.core.length;
  const done = completedFlag || (total > 0 && answered >= total);
  return { answered, total, correct, done, pct: done ? 100 : total ? Math.round((answered / total) * 100) : 0 };
}

export interface WrongItem extends SessionItem {
  lessonNumber: number;
  exercise: DuolingoExercise;
  signature: string;
}

/** Câu từng làm sai ở các bài trước và chưa chữa, câu mới sai xếp trước. */
export function collectWrongItems(
  lessons: DuolingoLessonNode[],
  readSaved: (lessonNumber: number) => SavedLessonProgress | null,
  fixedSignatures: ReadonlySet<string>
): WrongItem[] {
  const out: WrongItem[] = [];
  const seen = new Set<string>();
  for (const lesson of [...lessons].sort((a, b) => b.lessonNumber - a.lessonNumber)) {
    const map = readSaved(lesson.lessonNumber)?.answeredMap;
    if (!map) continue;
    for (const [key, ok] of Object.entries(map)) {
      if (ok) continue;
      const [secIdx, exIdx] = key.split('-').map(Number);
      const exercise = lesson.sections[secIdx]?.exercises[exIdx];
      if (!exercise) continue;
      const signature = exerciseSignature(exercise);
      if (seen.has(signature) || fixedSignatures.has(signature)) continue;
      seen.add(signature);
      out.push({ lessonNumber: lesson.lessonNumber, secIdx, exIdx, key, exercise, signature });
    }
  }
  return out;
}
