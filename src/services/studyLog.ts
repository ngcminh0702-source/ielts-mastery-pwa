import { useSyncExternalStore } from 'react';
import { getTodayISO } from './srs';

export type TaskId = 'vocab' | 'listen' | 'lesson' | 'output' | 'focus' | 'extra' | 'sound';

export interface StudyDay {
  answered: number;
  correct: number;
  wordsNew: number;
  phrasesNew: number;
  wordsReviewed: number;
  wordsFast: number;
  clips: number;
  dictWords: number;
  dictFirstTry: number;
  playedSec: number;
  shadowed: number;
  lessons: number[];
  tasks: Partial<Record<TaskId, boolean>>;
}
type Counter = Exclude<keyof StudyDay, 'lessons' | 'tasks'>;

export const LOG_KEY = 'ielts_v2_log';
export const emptyDay = (): StudyDay => ({
  answered: 0, correct: 0, wordsNew: 0, phrasesNew: 0, wordsReviewed: 0, wordsFast: 0, clips: 0,
  dictWords: 0, dictFirstTry: 0, playedSec: 0, shadowed: 0, lessons: [], tasks: {},
});

type Log = Record<string, StudyDay>;
let cache: { raw: string | null; log: Log } = { raw: null, log: {} };
const listeners = new Set<() => void>();

export function readLog(): Log {
  const raw = localStorage.getItem(LOG_KEY);
  if (raw === cache.raw) return cache.log;
  let log: Log = {};
  try {
    const parsed = raw ? (JSON.parse(raw) as Log) : {};
    for (const [date, day] of Object.entries(parsed ?? {})) {
      const d = { ...emptyDay(), ...day };
      log[date] = { ...d, lessons: Array.isArray(d.lessons) ? d.lessons : [], tasks: d.tasks && typeof d.tasks === 'object' ? d.tasks : {} };
    }
  } catch {
    log = {};
  }
  cache = { raw, log };
  return log;
}

function update(fn: (day: StudyDay) => StudyDay, date = getTodayISO()): void {
  const log = readLog();
  const next = { ...log, [date]: fn({ ...emptyDay(), ...log[date] }) };
  localStorage.setItem(LOG_KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function addToLog(inc: Partial<Record<Counter, number>>): void {
  update((day) => {
    const next = { ...day };
    for (const [k, v] of Object.entries(inc) as [Counter, number][]) next[k] = (day[k] || 0) + v;
    return next;
  });
}

export function markTask(task: TaskId, lessonNumber?: number): void {
  update((day) => ({
    ...day,
    tasks: { ...day.tasks, [task]: true },
    lessons: lessonNumber && !day.lessons.includes(lessonNumber) ? [...day.lessons, lessonNumber] : day.lessons,
  }));
}

/** Đổi tuần bắt đầu: hôm nay chuyển sang bài mới, phần từ vựng và nghe đã làm vẫn tính. */
export function resetTodayLesson(): void {
  update((day) => ({ ...day, lessons: [], tasks: { vocab: day.tasks.vocab, listen: day.tasks.listen, extra: day.tasks.extra, sound: day.tasks.sound } }));
}

export function useStudyLog(): Log {
  return useSyncExternalStore((cb) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }, readLog);
}

export const isStudied = (d?: StudyDay): boolean => !!d && (d.answered > 0 || d.wordsReviewed > 0 || d.clips > 0 || d.lessons.length > 0 || !!d.tasks.output || !!d.tasks.extra || !!d.tasks.sound);
