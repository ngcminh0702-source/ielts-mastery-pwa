/** Nhịp học trong tuần: 6 ngày học, ngày thứ 7 nghỉ. */
export type DayKind = 'drill' | 'exam' | 'fix' | 'rest';

/** Từ tuần này trở đi, câu luyện ít dần và chuyển trọng tâm sang đề thật. */
export const EXAM_PHASE_FROM_WEEK = 17;

export const weekOf = (lessonNumber: number): number => Math.ceil(lessonNumber / 7);
export const dayInWeek = (lessonNumber: number): number => ((lessonNumber - 1) % 7) + 1;

export function getDayKind(lessonNumber: number): DayKind {
  const day = dayInWeek(lessonNumber);
  if (day === 7) return 'rest';
  if (weekOf(lessonNumber) < EXAM_PHASE_FROM_WEEK) return 'drill';
  if (day === 2 || day === 4) return 'exam';
  if (day === 6) return 'fix';
  return 'drill';
}

export const DAY_KIND_LABEL: Record<DayKind, string> = {
  drill: 'Bài học',
  exam: 'Làm đề',
  fix: 'Chữa lỗi',
  rest: 'Nghỉ',
};
