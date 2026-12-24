import type { ExamAttempt, SrsItem } from '../types';
import type { StudyDay, TaskId } from './studyLog';
import { isDueToday } from './srs';
import { getDayKind, type DayKind } from './weekPlan';

export interface TodayTask {
  id: TaskId;
  title: string;
  detail: string;
  minutes: number;
  done: boolean;
  /** Chưa làm được vì thiếu gói audio, không tính vào số phút còn lại. */
  blocked?: boolean;
}

export const NEW_WORDS: Record<30 | 60 | 90, number> = { 30: 8, 60: 12, 90: 15 };
const MINUTES: Record<30 | 60 | 90, Record<TaskId, number>> = {
  30: { vocab: 8, listen: 10, lesson: 12 },
  60: { vocab: 12, listen: 18, lesson: 30 },
  90: { vocab: 15, listen: 30, lesson: 45 },
};

/** Bài của hôm nay: học xong rồi thì vẫn hiện bài vừa học, không nhảy sang bài mai. */
export const lessonForToday = (currentDay: number, day?: StudyDay): number => (day?.lessons.length ? day.lessons[day.lessons.length - 1] : currentDay);

export function buildToday(input: {
  lessonNumber: number;
  lessonTitle: string;
  coreCount: number;
  answeredCount: number;
  wrongCount: number;
  minutes: 30 | 60 | 90;
  srsItems: SrsItem[];
  hasListeningPack: boolean;
  day?: StudyDay;
}): { kind: DayKind; tasks: TodayTask[] } {
  const kind = getDayKind(input.lessonNumber);
  const done = input.day?.tasks ?? {};
  if (kind === 'rest') return { kind, tasks: [] };
  const due = input.srsItems.filter(isDueToday).length;
  const m = MINUTES[input.minutes];
  const left = input.coreCount - input.answeredCount;
  const lesson: Record<Exclude<DayKind, 'rest'>, Pick<TodayTask, 'title' | 'detail'>> = {
    drill: { title: input.lessonTitle, detail: input.answeredCount > 0 && left > 0 ? `Còn ${left}/${input.coreCount} câu` : `${input.coreCount} câu` },
    exam: { title: 'Làm một đề', detail: 'Chọn một phần Nghe hoặc Đọc trong Thi thử' },
    fix: { title: 'Chữa câu sai', detail: input.wrongCount ? `${input.wrongCount} câu đang chờ chữa` : 'Không còn câu sai nào' },
  };
  return {
    kind,
    tasks: [
      { id: 'vocab', title: 'Từ vựng', detail: `${due ? `${due} từ cần ôn, ` : ''}${NEW_WORDS[input.minutes]} từ mới`, minutes: m.vocab, done: !!done.vocab },
      { id: 'listen', title: 'Luyện nghe', detail: input.hasListeningPack ? 'Một đoạn audio thật' : 'Cần nhập gói audio trước', minutes: m.listen, done: !!done.listen, blocked: !input.hasListeningPack },
      { id: 'lesson', ...lesson[kind], minutes: m.lesson, done: !!done.lesson },
    ],
  };
}

export const examDoneToday = (history: ExamAttempt[], today: string): boolean => history.some((a) => a.date === today && (a.skill === 'Listening' || a.skill === 'Reading'));
