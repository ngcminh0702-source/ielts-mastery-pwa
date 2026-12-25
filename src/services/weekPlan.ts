import type { ExamSkill } from '../types';

/** Nhịp học trong tuần: 6 ngày học, ngày thứ 7 nghỉ. */
export type DayKind = 'drill' | 'exam' | 'fix' | 'rest';

/** Từ tuần này trở đi, câu luyện ít dần và chuyển trọng tâm sang đề thật. */
export const EXAM_PHASE_FROM_WEEK = 17;
export const FINAL_WEEKS_FROM = 33;
/** Từ tuần này tập làm từng bài đọc của đề thật, để tuần 17 không phải nhảy thẳng vào cả đề. */
export const BRIDGE_FROM_WEEK = 13;
/** Tuần sát ngày thi học nhẹ, nhiều nhất 60 phút. */
export const TAPER_WEEK = 36;

export const weekOf = (lessonNumber: number): number => Math.ceil(lessonNumber / 7);
export const dayInWeek = (lessonNumber: number): number => ((lessonNumber - 1) % 7) + 1;

export function getDayKind(lessonNumber: number): DayKind {
  const day = dayInWeek(lessonNumber);
  if (day === 7) return 'rest';
  if (weekOf(lessonNumber) < EXAM_PHASE_FROM_WEEK) return 'drill';
  if (day === 2 || day === 4 || mockSkill(lessonNumber) === 'Writing') return 'exam';
  if (day === 6) return 'fix';
  return 'drill';
}

export type StudyMinutes = 30 | 60 | 90 | 120;
export const STUDY_MINUTES: StudyMinutes[] = [30, 60, 90, 120];
/** Số phút mỗi ngày theo lộ trình, dùng khi người học không tự chọn. */
export const minutesForWeek = (week: number): StudyMinutes => (week <= 8 || week === TAPER_WEEK ? 60 : week <= 20 ? 90 : 120);

/** Tuần thi thử đủ bốn kỹ năng, chia ra bốn ngày để ngày nào cũng vừa sức. */
export const MOCK_WEEKS = [20, 24, 28, 32, 35];
export function mockSkill(lessonNumber: number): ExamSkill | null {
  if (!MOCK_WEEKS.includes(weekOf(lessonNumber))) return null;
  return ({ 2: 'Listening', 4: 'Reading', 5: 'Writing', 6: 'Speaking' } as Record<number, ExamSkill>)[dayInWeek(lessonNumber)] ?? null;
}

export interface OutputSlot { skill: 'Writing' | 'Speaking'; week: number; slot: 'a' | 'b' }
/** Mỗi tuần hai buổi viết, hai buổi nói. */
export function outputSlot(lessonNumber: number): OutputSlot | null {
  if (mockSkill(lessonNumber) === 'Writing') return null;
  const week = weekOf(lessonNumber);
  const day = dayInWeek(lessonNumber);
  const writing = week < EXAM_PHASE_FROM_WEEK ? [2, 5] : [1, 5];
  if (writing.includes(day)) return { skill: 'Writing', week, slot: day === writing[0] ? 'a' : 'b' };
  if (day === 3 || day === 6) return { skill: 'Speaking', week, slot: day === 3 ? 'a' : 'b' };
  return null;
}

export const DAY_KIND_LABEL: Record<DayKind, string> = {
  drill: 'Lesson',
  exam: 'Test',
  fix: 'Fix mistakes',
  rest: 'Rest',
};
