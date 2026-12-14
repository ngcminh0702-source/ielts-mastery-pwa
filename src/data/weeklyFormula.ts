import { ExamTier } from '../types';

export interface WeeklyFormulaMeta {
  weekRange: string;
  formula: string; // e.g., '5-1-1', '4-2-1'
  label: string;
  tier: ExamTier;
  bandRange: string;
  badgeClass: string;
}

export function getWeeklyFormulaForWeek(weekNumber: number): WeeklyFormulaMeta {
  if (weekNumber <= 4) {
    return {
      weekRange: 'Tháng 1 (T1–4)',
      formula: '5-1-1',
      label: '5 Drill · 1 Mini-Check · 1 SRS/Error',
      tier: 1,
      bandRange: 'B1 → 5.0',
      badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
    };
  }
  if (weekNumber <= 8) {
    return {
      weekRange: 'Tháng 2 (T5–8)',
      formula: '4-2-1 nhẹ',
      label: '4 Drill · 2 Mini-Exam · 1 SRS/Error',
      tier: 1,
      bandRange: 'B1 → 5.0',
      badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
    };
  }
  if (weekNumber <= 16) {
    return {
      weekRange: 'Tháng 3–4 (T9–16)',
      formula: '4-2-1',
      label: '4 Drill · 2 Đề kỹ năng · 1 Error Log',
      tier: 2,
      bandRange: '5.0 → 6.0',
      badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30',
    };
  }
  if (weekNumber <= 20) {
    return {
      weekRange: 'Tháng 5 (T17–20)',
      formula: '3-3-1',
      label: '3 Drill · 3 Đề thật · 1 Error Log',
      tier: 2,
      bandRange: '5.5 → 6.0',
      badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30',
    };
  }
  if (weekNumber <= 28) {
    return {
      weekRange: 'Tháng 6–7 (T21–28)',
      formula: '2-4-1',
      label: '2 Drill · 4 Đề thật · 1 Error Log',
      tier: 3,
      bandRange: '6.0 → 6.5',
      badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
    };
  }
  return {
    weekRange: 'Tháng 8–9 (T29–36)',
    formula: '1-5-1',
    label: '1 Drill · 5 Full Test · 1 Error Log',
    tier: 4,
    bandRange: '6.5+ Cam 20',
    badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30',
  };
}

export function getLessonRoleBadge(
  lessonNumber: number,
  weekNumber: number
): { label: string; className: string } {
  const dayInWeek = ((lessonNumber - 1) % 7) + 1; // 1..7
  if (dayInWeek === 7) {
    return {
      label: 'Error Log',
      className: 'bg-purple-500/15 text-purple-600 dark:text-purple-300',
    };
  }
  if (weekNumber <= 4) {
    if (dayInWeek === 6) {
      return {
        label: 'Mini-Check',
        className: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
      };
    }
    return {
      label: 'Drill',
      className: 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
    };
  }
  if (weekNumber <= 16) {
    if (dayInWeek === 5) {
      return {
        label: 'Đề L+R',
        className: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
      };
    }
    if (dayInWeek === 6) {
      return {
        label: 'Đề W+S',
        className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
      };
    }
    return {
      label: 'Drill',
      className: 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
    };
  }
  if (weekNumber <= 20) {
    if (dayInWeek === 4) {
      return {
        label: 'Đề L+R',
        className: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
      };
    }
    if (dayInWeek === 5) {
      return {
        label: 'Đề W+S',
        className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
      };
    }
    if (dayInWeek === 6) {
      return {
        label: 'Mini Mock',
        className: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
      };
    }
    return {
      label: 'Drill',
      className: 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
    };
  }
  if (weekNumber <= 28) {
    if (dayInWeek <= 2) {
      return {
        label: 'Drill',
        className: 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
      };
    }
    if (dayInWeek === 6) {
      return {
        label: 'Full Mock',
        className: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
      };
    }
    return {
      label: 'Đề thật',
      className: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
    };
  }
  // Weeks 29+
  if (dayInWeek === 1) {
    return {
      label: 'Drill',
      className: 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
    };
  }
  return {
    label: 'Full Test',
    className: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
  };
}
