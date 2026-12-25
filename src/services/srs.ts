import { SrsItem } from '../types';

export const SRS_INTERVALS = [1, 3, 7, 14, 30] as const;

export function getTodayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
}

export function addDaysISO(dateISO: string, days: number): string {
  const d = new Date(dateISO + 'T00:00:00');
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isDueToday(item: SrsItem): boolean {
  if (item.stepIndex >= SRS_INTERVALS.length) return false;
  return item.nextReviewDate <= getTodayISO();
}

/** Thẻ đến hạn, thẻ mới học (dễ quên nhất) lên trước, cùng mốc thì thẻ quá hạn lâu hơn lên trước. */
export const dueItems = (items: SrsItem[]): SrsItem[] =>
  items.filter(isDueToday).sort((a, b) => a.stepIndex - b.stepIndex || a.nextReviewDate.localeCompare(b.nextReviewDate));

export function getIntervalLabel(stepIndex: number): string {
  if (stepIndex >= SRS_INTERVALS.length) return 'Mastered';
  return `${SRS_INTERVALS[stepIndex]}-day step`;
}

/** Bấm 'Nhớ' -> tự nhảy mốc ngày tiếp theo (1 -> 3 -> 7 -> 14 -> 30 -> Mastered) */
export function advanceSrsItem(item: SrsItem): SrsItem {
  const nextStep = Math.min(item.stepIndex + 1, SRS_INTERVALS.length);
  const today = getTodayISO();
  const daysToAdd =
    nextStep < SRS_INTERVALS.length ? SRS_INTERVALS[nextStep] : 365;
  return {
    ...item,
    stepIndex: nextStep,
    nextReviewDate: addDaysISO(today, daysToAdd),
    updatedAt: new Date().toISOString(),
  };
}

export const FAST_MS = 3000;
export type SrsGrade = 'fast' | 'slow' | 'wrong';

/** Đúng nhanh thì giãn ra. Đúng mà chậm thì giữ nguyên mốc, mai ôn lại: thi nghe không có thời gian để dịch. */
export function gradeSrsItem(item: SrsItem, grade: SrsGrade, ms?: number): SrsItem {
  if (grade === 'wrong') return { ...resetSrsItem(item), lastMs: undefined };
  if (grade === 'fast') return { ...advanceSrsItem(item), lastMs: ms };
  return { ...item, stepIndex: Math.min(item.stepIndex, SRS_INTERVALS.length - 1), nextReviewDate: addDaysISO(getTodayISO(), 1), updatedAt: new Date().toISOString(), lastMs: ms };
}

/** Bấm 'Quên' -> reset về mốc 1 ngày */
export function resetSrsItem(item: SrsItem): SrsItem {
  const today = getTodayISO();
  return {
    ...item,
    stepIndex: 0,
    nextReviewDate: addDaysISO(today, SRS_INTERVALS[0]),
    updatedAt: new Date().toISOString(),
  };
}
