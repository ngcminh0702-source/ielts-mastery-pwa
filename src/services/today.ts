import type { ExamAttempt, SrsItem } from '../types';
import type { StudyDay, TaskId } from './studyLog';
import { isDueToday } from './srs';
import { dayInWeek, EXAM_PHASE_FROM_WEEK, getDayKind, mockSkill, outputSlot, weekOf, type DayKind, type StudyMinutes } from './weekPlan';

export interface TodayTask {
  id: TaskId;
  title: string;
  detail: string;
  minutes: number;
  done: boolean;
  /** Chưa làm được vì thiếu gói audio, không tính vào số phút còn lại. */
  blocked?: boolean;
}

export const NEW_WORDS: Record<StudyMinutes, number> = { 30: 8, 60: 12, 90: 15, 120: 15 };
const BASE: Record<StudyMinutes, { vocab: number; listen: number }> = {
  30: { vocab: 8, listen: 10 },
  60: { vocab: 12, listen: 18 },
  90: { vocab: 15, listen: 30 },
  120: { vocab: 15, listen: 35 },
};
/** Số câu làm được trong một phút, theo cỡ buổi học. */
const PER_MINUTE: Record<StudyMinutes, number> = { 30: 1.25, 60: 25 / 30, 90: 35 / 45, 120: 35 / 45 };
const FOCUS_MINUTES = 20;
/** Thời gian thi của từng kỹ năng, bài nghe đã gồm vài phút soát lại. */
export const MOCK_MINUTES = { Listening: 35, Reading: 60, Writing: 60, Speaking: 15 } as const;

/** Một buổi viết hoặc nói đủ bài mất bao lâu. */
export function outputMinutes(lessonNumber: number): number {
  const slot = outputSlot(lessonNumber);
  if (!slot) return 0;
  if (slot.skill === 'Speaking') return mockSkill(lessonNumber) ? MOCK_MINUTES.Speaking : slot.week <= 8 ? 8 : slot.week <= 20 ? 10 : 15;
  if (slot.week <= 8) return 10;
  return slot.week <= 20 ? 20 : slot.slot === 'a' ? 20 : 40;
}

/** Chia số phút của ngày. Tổng luôn bằng mức đã chọn, trừ ngày thi thử dài hơn cả buổi học. */
export function planDay(lessonNumber: number, minutes: StudyMinutes): Partial<Record<TaskId, number>> {
  const kind = getDayKind(lessonNumber);
  if (kind === 'rest') return {};
  const base = BASE[minutes];
  const mock = mockSkill(lessonNumber);
  if (kind === 'exam') {
    // Đủ giờ thì làm cả đề, không thì một phần: bài đọc 20 phút, bài nghe khoảng 10 phút.
    const need = mock ? MOCK_MINUTES[mock] : dayInWeek(lessonNumber) === 2 ? (minutes >= 60 ? 35 : 10) : minutes >= 90 ? 60 : 20;
    const spare = Math.max(0, minutes - need);
    const vocab = spare >= 8 ? Math.min(base.vocab, spare) : 0;
    let listen = Math.min(base.listen, spare - vocab);
    if (listen < 8) listen = 0;
    const lesson = Math.max(need, minutes - vocab - listen);
    const focus = mock && lesson - need >= 30 ? FOCUS_MINUTES : 0;
    return { ...(vocab && { vocab }), ...(listen && { listen }), lesson: lesson - focus, ...(focus && { focus }) };
  }
  const output = Math.min(outputMinutes(lessonNumber), minutes === 30 ? 12 : Math.floor((minutes * 2) / 3));
  const rest = minutes - output;
  const vocab = Math.min(base.vocab, Math.floor(rest / 3));
  const listen = Math.min(base.listen, Math.round(rest * 0.35));
  const left = rest - vocab - listen;
  const focus = kind === 'drill' && weekOf(lessonNumber) >= EXAM_PHASE_FROM_WEEK && left >= 45 ? FOCUS_MINUTES : 0;
  return { vocab, listen, lesson: left - focus, ...(output && { output }), ...(focus && { focus }) };
}

/** Mỗi đoạn nghe đủ các bước mất khoảng 12 phút. */
export const clipGoal = (listenMinutes: number): number => Math.max(1, Math.floor(listenMinutes / 12));

export const coreSize = (lessonNumber: number, minutes: StudyMinutes): number =>
  Math.max(8, Math.round((planDay(lessonNumber, minutes).lesson ?? 0) * PER_MINUTE[minutes]));

/** Bài của hôm nay: học xong rồi thì vẫn hiện bài vừa học, không nhảy sang bài mai. */
export const lessonForToday = (currentDay: number, day?: StudyDay): number => (day?.lessons.length ? day.lessons[day.lessons.length - 1] : currentDay);

export function buildToday(input: {
  lessonNumber: number;
  lessonTitle: string;
  coreCount: number;
  answeredCount: number;
  wrongCount: number;
  /** Ngày chữa lỗi: số câu lấy thêm cho đủ buổi. */
  fillCount?: number;
  minutes: StudyMinutes;
  srsItems: SrsItem[];
  hasListeningPack: boolean;
  hasExamPack?: boolean;
  /** Tên đề viết hoặc nói của hôm nay. */
  outputTitle?: string;
  /** Đề nào nên làm hôm nay, dạng câu nào đang yếu. */
  examHint?: string;
  focusHint?: string;
  day?: StudyDay;
}): { kind: DayKind; tasks: TodayTask[] } {
  const kind = getDayKind(input.lessonNumber);
  const done = input.day?.tasks ?? {};
  if (kind === 'rest') return { kind, tasks: [] };
  const due = input.srsItems.filter(isDueToday).length;
  const plan = planDay(input.lessonNumber, input.minutes);
  const left = input.coreCount - input.answeredCount;
  const mock = mockSkill(input.lessonNumber);
  const slot = outputSlot(input.lessonNumber);
  const mockName = { Listening: 'Nghe', Reading: 'Đọc', Writing: 'Viết', Speaking: 'Nói' };
  const lesson: Record<Exclude<DayKind, 'rest'>, Pick<TodayTask, 'title' | 'detail'>> = {
    drill: { title: input.lessonTitle, detail: input.answeredCount > 0 && left > 0 ? `Còn ${left}/${input.coreCount} câu` : `${input.coreCount} câu` },
    exam: mock ? { title: `Thi thử: ${mockName[mock]}`, detail: input.examHint ?? 'Làm một mạch, không dừng' } : { title: 'Làm một đề', detail: input.examHint ?? 'Chọn một phần Nghe hoặc Đọc trong Thi thử' },
    fix: { title: 'Chữa câu sai', detail: [input.wrongCount ? `${input.wrongCount} câu đang chờ chữa` : '', input.fillCount ? `${input.fillCount} câu chưa làm trong tuần` : ''].filter(Boolean).join(', ') || 'Không còn câu sai nào' },
  };
  const goal = clipGoal(plan.listen ?? 0);
  const heard = Math.min(goal, input.day?.clips ?? 0);
  const all: (Omit<TodayTask, 'minutes' | 'done'> | null)[] = [
    { id: 'vocab', title: 'Từ vựng', detail: `${due ? `${due} từ cần ôn, ` : ''}${NEW_WORDS[input.minutes]} từ mới` },
    { id: 'listen', title: 'Luyện nghe', detail: input.hasListeningPack ? (goal === 1 ? 'Một đoạn audio thật' : heard ? `Còn ${goal - heard}/${goal} đoạn` : `${goal} đoạn audio thật`) : 'Cần nhập gói audio trước', blocked: !input.hasListeningPack },
    { id: 'lesson', ...lesson[kind] },
    slot && { id: 'output', title: mock === 'Speaking' ? 'Thi thử: Nói' : slot.skill === 'Writing' ? 'Viết' : 'Nói', detail: input.outputTitle ?? '' },
    { id: 'focus', title: 'Luyện dạng yếu', detail: input.focusHint ?? 'Một phần đề, 20 phút', blocked: !input.hasExamPack },
  ];
  return { kind, tasks: all.flatMap((t) => (t && plan[t.id] ? [{ ...t, minutes: plan[t.id]!, done: !!done[t.id] && (t.id !== 'listen' || heard >= goal) }] : [])) };
}

/** Ngày làm đề coi là xong khi nộp một đề Nghe hoặc Đọc; ngày thi thử Viết thì tính bài viết. */
export const examDoneToday = (history: ExamAttempt[], today: string, lessonNumber?: number, hasExamPack = true): boolean => {
  const mock = lessonNumber === undefined ? null : mockSkill(lessonNumber);
  const counts = (a: ExamAttempt) => {
    if (mock === 'Writing') return a.skill === 'Writing';
    if (mock && hasExamPack) return a.skill === mock && (a.totalCount ?? 0) >= 40;
    return a.skill === 'Listening' || a.skill === 'Reading';
  };
  return history.some((a) => a.date === today && !a.focus && counts(a));
};
