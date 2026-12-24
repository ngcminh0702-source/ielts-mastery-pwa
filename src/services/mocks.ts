import type { ExamAttempt, ExamSkill } from '../types';
import { MOCK_WEEKS } from './weekPlan';

/** Mục tiêu theo tuần, không phải lời hứa. Tuần 24 nằm giữa 5.5 và 6.0. */
export const MILESTONES: { week: number; low: number; high: number }[] = [{ week: 16, low: 5, high: 5 }, { week: 24, low: 5.5, high: 6 }, { week: 32, low: 6.5, high: 6.5 }];
const SKILLS: ExamSkill[] = ['Listening', 'Reading', 'Writing', 'Speaking'];

/** Mã đề của từng kỹ năng trong tuần thi thử. */
export function mockExamId(week: number, skill: ExamSkill): string {
  if (skill === 'Writing' || skill === 'Speaking') return `mock-w${week}-${skill}`;
  const i = MOCK_WEEKS.indexOf(week);
  return `${i < 4 ? `cam19-t${i + 1}` : 'cam20-t1'}-${skill}`;
}
export interface MockResult { week: number; bands: Partial<Record<ExamSkill, number>>; overall: number | null }

/** Lấy lần làm đầu tiên: làm lại cùng một đề thì điểm không còn phản ánh đúng trình. */
export function mockResults(history: ExamAttempt[]): MockResult[] {
  return MOCK_WEEKS.map((week) => {
    const bands: MockResult['bands'] = {};
    for (const skill of SKILLS) {
      const mine = history.filter((a) => (a.mockWeek === undefined ? a.examId === mockExamId(week, skill) : a.mockWeek === week && a.skill === skill) && Number.isFinite(a.estimatedBand));
      const first = mine.sort((a, b) => (a.createdAt ?? a.date).localeCompare(b.createdAt ?? b.date))[0];
      if (first) bands[skill] = first.estimatedBand;
    }
    return { week, bands, overall: overallBand(SKILLS.map((s) => bands[s])) };
  });
}
/** Cách tính của IELTS: trung bình bốn kỹ năng, lẻ .25 và .75 thì làm tròn lên. Thiếu kỹ năng thì chưa có điểm chung. */
export function overallBand(bands: (number | undefined)[]): number | null {
  if (bands.some((b) => b === undefined)) return null;
  const avg = (bands as number[]).reduce((a, b) => a + b, 0) / bands.length;
  return Math.floor(avg * 2 + 0.5) / 2;
}
