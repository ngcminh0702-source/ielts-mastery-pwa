import type { DuolingoExercise, DuolingoLessonNode } from '../data/duolingoPath';
import type { IeltsSkill } from '../types';
import { exerciseSignature, isFillerExercise } from './exercise';
import { getDayKind, type StudyMinutes } from './weekPlan';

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
/** Phần soạn thêm cho tuần 17 đến 36 được ưu tiên hơn bộ câu cũ dùng chung cả tuần. */
const PLUS_WEIGHT = 2.5;

const SKILL_WEIGHT: Record<IeltsSkill, number> = {
  Grammar: 0.32,
  Vocab: 0.24,
  Listening: 0.16,
  Reading: 0.2,
  Writing: 0.08,
  Speaking: 0.08,
};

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
  const weights = lesson.sections.map((s) => (SKILL_WEIGHT[s.skill] ?? 0.1) * (s.id.startsWith('plus-') ? PLUS_WEIGHT : 1));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const out = weights.map((w, i) => Math.min(available[i], Math.round((w / total) * size)));
  // Phần nào thiếu câu thì chia chỗ trống cho phần còn dư.
  let missing = size - out.reduce((a, b) => a + b, 0);
  while (missing > 0) {
    const i = out.findIndex((q, idx) => q < available[idx]);
    if (i < 0) break;
    for (let k = i; k < out.length && missing > 0; k++) {
      if (out[k] < available[k]) {
        out[k]++;
        missing--;
      }
    }
  }
  while (missing < 0) {
    const i = out.indexOf(Math.max(...out));
    out[i]--;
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
      sec.exercises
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
      sec.exercises.forEach((ex, exIdx) => {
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
