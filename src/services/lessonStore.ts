import { DUOLINGO_LESSONS, type DuolingoLessonNode } from '../data/duolingoPath';
import { exerciseSignature } from './exercise';
import { coreSize } from './today';
import {
  buildWeekSessions, collectWrongItems, lessonStatus,
  type LessonSession, type LessonStatus, type SavedLessonProgress, type StudyMinutes, type WrongItem,
} from './sessionBuilder';
import { FINAL_WEEKS_FROM, weekOf } from './weekPlan';

const resumeKey = (n: number) => `ielts_lesson_resume_v1_${n}`;
const completedKey = (n: number) => `ielts_lesson_completed_v1_${n}`;
const FIXED_KEY = 'ielts_v2_wrong_fixed';

export function readSaved(n: number): SavedLessonProgress | null {
  try {
    const raw = localStorage.getItem(resumeKey(n));
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' ? (parsed as SavedLessonProgress) : null;
  } catch {
    return null;
  }
}

export function saveAnswer(n: number, key: string, ok: boolean): Record<string, boolean> {
  const saved = readSaved(n) ?? {};
  const answeredMap = { ...saved.answeredMap, [key]: saved.answeredMap?.[key] ?? ok };
  const [secIdx, exIdx] = key.split('-').map(Number);
  try {
    localStorage.setItem(resumeKey(n), JSON.stringify({ ...saved, secIdx, exIdx, answeredMap, answeredTotal: Object.keys(answeredMap).length }));
  } catch {
    // Hết dung lượng: buổi học vẫn chạy tiếp, chỉ không lưu được câu này.
  }
  return answeredMap;
}

export const isCompleted = (n: number): boolean => localStorage.getItem(completedKey(n)) === 'true';
export const setCompleted = (n: number): void => localStorage.setItem(completedKey(n), 'true');
export function resetLesson(n: number): void {
  localStorage.removeItem(resumeKey(n));
  localStorage.removeItem(completedKey(n));
}

const sessionCache = new Map<string, Map<number, LessonSession>>();
export function getSession(n: number, minutes: StudyMinutes): LessonSession {
  // Bốn tuần cuối dùng chung một kho câu nên chia một lượt, để không tuần nào gặp lại câu của tuần khác.
  const group = (lesson: number) => Math.min(weekOf(lesson), FINAL_WEEKS_FROM);
  const week = group(n);
  const cacheKey = `${week}-${minutes}`;
  let sessions = sessionCache.get(cacheKey);
  if (!sessions) {
    sessions = buildWeekSessions(DUOLINGO_LESSONS.filter((l) => group(l.lessonNumber) === week), (lesson) => coreSize(lesson, minutes));
    sessionCache.set(cacheKey, sessions);
  }
  return sessions.get(n) ?? { core: [], extra: [] };
}

export function getStatus(n: number, minutes: StudyMinutes, currentDay: number): LessonStatus {
  return lessonStatus(getSession(n, minutes), readSaved(n), isCompleted(n) || n < currentDay);
}

function readFixed(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(FIXED_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function markFixed(signature: string): void {
  localStorage.setItem(FIXED_KEY, JSON.stringify([...new Set([...readFixed(), signature])].slice(-4000)));
}
export const getWrongItems = (): WrongItem[] => collectWrongItems(DUOLINGO_LESSONS, readSaved, new Set(readFixed()));

export interface FillItem { lessonNumber: number; secIdx: number; key: string; exercise: DuolingoLessonNode['sections'][number]['exercises'][number] }
/** Ngày chữa lỗi: câu từng sai trước, thiếu thì lấy câu chưa làm của các ngày luyện trong tuần cho đủ buổi. */
export function getFixSet(n: number, minutes: StudyMinutes): { wrong: WrongItem[]; fill: FillItem[] } {
  const size = coreSize(n, minutes);
  const wrong = getWrongItems().slice(0, size);
  const seen = new Set(wrong.map((w) => exerciseSignature(w.exercise)));
  const fill: FillItem[] = [];
  const firstDay = (weekOf(n) - 1) * 7 + 1;
  const lessonAt = (d: number) => DUOLINGO_LESSONS.find((l) => l.lessonNumber === d);
  // Câu chính của ngày khác trong tuần đã làm rồi, dù ở ngày này nó mang khóa khác.
  for (let d = firstDay; d < n; d++) for (const c of getSession(d, minutes).core) { const ex = lessonAt(d)?.sections[c.secIdx].exercises[c.exIdx]; if (ex) seen.add(exerciseSignature(ex)); }
  for (let d = firstDay; d < n && wrong.length + fill.length < size; d++) {
    const lesson = lessonAt(d);
    const answered = readSaved(d)?.answeredMap ?? {};
    for (const item of getSession(d, minutes).extra) {
      if (wrong.length + fill.length >= size) break;
      const section = lesson?.sections[item.secIdx];
      const exercise = section?.exercises[item.exIdx];
      // Câu có bài đọc riêng thì cần cả bài đọc mới làm được, nên không lấy lẻ.
      if (!section || !exercise || section.readingPassage || answered[item.key] !== undefined || seen.has(exerciseSignature(exercise))) continue;
      seen.add(exerciseSignature(exercise));
      fill.push({ lessonNumber: d, secIdx: item.secIdx, key: item.key, exercise });
    }
  }
  return { wrong, fill };
}

const SKILL_VI: Record<string, string> = { Grammar: 'Ngữ pháp', Vocab: 'Từ vựng', Listening: 'Nghe', Reading: 'Đọc', Writing: 'Viết', Speaking: 'Nói' };
export const skillLabel = (s: string): string => SKILL_VI[s] ?? s;

/** "LESSON 01: Be Simple Present, … (~100 câu)" → "Be Simple Present, …" */
export const cleanTitle = (lesson: DuolingoLessonNode): string =>
  lesson.title.replace(/^LESSON\s+\d+:\s*/i, '').replace(/\s*\(?~?\s*\d+\s*câu\)?\s*\)?\s*$/i, (m) => (m.includes('(') ? '' : m.trim().endsWith(')') ? ')' : '')).trim();
export const cleanUnit = (lesson: DuolingoLessonNode): string => lesson.unitTitle.replace(/^(Tuần\s+\d+|Tháng[^—]*)\s*—\s*/i, '').trim();
