import type { StudyDay } from './studyLog';
import { addDaysISO } from './srs';

export const CHECKUP_KEY = 'ielts_v2_checkups';
export const CHECKUP_EVERY_DAYS = 14;
export interface Checkup { date: string; wordsRight: number; wordsFast: number; wordsTotal: number; heard: number; heardTotal: number }

export function readCheckups(): Checkup[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHECKUP_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export const saveCheckup = (c: Checkup): void => localStorage.setItem(CHECKUP_KEY, JSON.stringify([...readCheckups(), c]));
export const checkupDue = (list: Checkup[], today: string): boolean => !list.length || addDaysISO(list[list.length - 1].date, CHECKUP_EVERY_DAYS) <= today;

export interface WeekSummary { from: string; days: number; answered: number; correct: number; heardPct: number | null; fastPct: number | null; listenMin: number; clips: number }

/** Gộp nhật ký theo từng 7 ngày, tuần gần nhất đứng đầu. */
export function summarizeWeeks(log: Record<string, StudyDay>, today: string, weeks: number): WeekSummary[] {
  return Array.from({ length: weeks }, (_, w) => {
    const dates = Array.from({ length: 7 }, (_, d) => addDaysISO(today, -(w * 7 + 6 - d)));
    const days = dates.map((d) => log[d]).filter(Boolean);
    const sum = (f: (d: StudyDay) => number) => days.reduce((a, d) => a + f(d), 0);
    const words = sum((d) => d.dictWords);
    const reviewed = sum((d) => d.wordsReviewed);
    return {
      from: dates[0],
      days: days.filter((d) => d.answered + d.wordsReviewed + d.clips > 0).length,
      answered: sum((d) => d.answered),
      correct: sum((d) => d.correct),
      heardPct: words ? Math.round((sum((d) => d.dictFirstTry) / words) * 100) : null,
      fastPct: reviewed ? Math.round((sum((d) => d.wordsFast) / reviewed) * 100) : null,
      listenMin: Math.round(sum((d) => d.playedSec) / 60),
      clips: sum((d) => d.clips),
    };
  });
}

/** Lấy trung bình 3 bài gần nhất của mỗi kỹ năng, làm tròn 0,5 như IELTS. */
export function averageBand(bands: number[]): number | null {
  const last = bands.slice(0, 3);
  return last.length ? Math.round((last.reduce((a, b) => a + b, 0) / last.length) * 2) / 2 : null;
}
