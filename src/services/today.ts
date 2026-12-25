import { pl } from './en';
import type { ExamAttempt, SrsItem } from '../types';
import type { StudyDay, TaskId } from './studyLog';
import { SOUND_MINUTES, SOUND_TITLES, soundLessonOf } from './soundLessons';
import { isPhrase, phrasesPerDay } from './phrases';
import { dueItems } from './srs';
import { BRIDGE_FROM_WEEK, dayInWeek, TAPER_WEEK, getDayKind, mockSkill, outputSlot, weekOf, type DayKind, type StudyMinutes } from './weekPlan';

export interface TodayTask {
  id: TaskId;
  title: string;
  detail: string;
  /** Một dòng cách làm. */
  how?: string;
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
  120: { vocab: 20, listen: 35 },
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
  // Tuần 19, 20 viết bài ngắn đủ bốn đoạn, cần lâu hơn một đoạn.
  if (slot.week <= 20) return slot.week >= 19 && slot.slot === 'a' ? 30 : 20;
  return slot.slot === 'a' ? 20 : 40;
}

/** Chia số phút của ngày. Tổng luôn bằng mức đã chọn, trừ ngày thi thử dài hơn cả buổi học và tuần cuối học nhẹ. */
export function planDay(lessonNumber: number, chosen: StudyMinutes): Partial<Record<TaskId, number>> {
  const minutes = weekOf(lessonNumber) === TAPER_WEEK ? (Math.min(chosen, 60) as StudyMinutes) : chosen;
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
    const focus = lesson - need >= 30 ? FOCUS_MINUTES : 0;
    return { ...(vocab && { vocab }), ...(listen && { listen }), lesson: lesson - focus, ...(focus && { focus }) };
  }
  const output = Math.min(outputMinutes(lessonNumber), minutes === 30 ? 12 : Math.floor((minutes * 2) / 3));
  const rest = minutes - output;
  const vocab = Math.min(base.vocab, Math.floor(rest / 3));
  const listen = Math.min(base.listen, Math.round(rest * 0.35));
  const left = rest - vocab - listen;
  const focus = kind === 'drill' && weekOf(lessonNumber) >= BRIDGE_FROM_WEEK && left >= 45 ? FOCUS_MINUTES : 0;
  // Bài nối âm lấy giờ từ phần nghe. Buổi 30 phút thì hôm đó chỉ học bài nối âm.
  const sound = soundLessonOf(lessonNumber) ? (listen - SOUND_MINUTES >= 10 ? SOUND_MINUTES : listen) : 0;
  return { vocab, ...(listen > sound && { listen: listen - sound }), ...(sound && { sound }), lesson: left - focus, ...(output && { output }), ...(focus && { focus }) };
}

/** Số giây trung bình: ôn một từ, gõ lại một cụm, học một từ mới, học một cụm mới. */
const SEC = { word: 7, phrase: 12, newWord: 20, newPhrase: 30 };
/** Hôm bận chỉ ôn chừng này phút, không học từ mới. */
export const BUSY_VOCAB = 5;
/**
 * Hôm nay ôn thẻ nào, học mấy từ mới. Ôn trước cho kịp hạn, còn giờ mới thêm từ mới,
 * không thì từ cũ dồn lại mỗi ngày một nhiều và học trước quên sau.
 */
export function vocabToday(lessonNumber: number, minutes: StudyMinutes, items: SrsItem[], day?: StudyDay): { due: SrsItem[]; review: SrsItem[]; newWords: number } {
  const due = dueItems(items);
  const learnedNew = (day?.wordsNew ?? 0) * SEC.newWord + (day?.phrasesNew ?? 0) * SEC.newPhrase;
  const reviewed = Math.max(0, (day?.wordsReviewed ?? 0) - (day?.wordsNew ?? 0) - (day?.phrasesNew ?? 0)) * SEC.word;
  const phrases = day?.busy ? 0 : Math.max(0, phrasesPerDay(weekOf(lessonNumber)) - (day?.phrasesNew ?? 0)) * SEC.newPhrase;
  const total = (day?.busy ? BUSY_VOCAB : planDay(lessonNumber, minutes).vocab ?? BASE[minutes].vocab) * 60;
  let left = total - learnedNew - reviewed - phrases;
  // Mở lại trong ngày khi đã học đủ giờ thì vẫn cho ôn tiếp một lượt ngắn.
  if (left < total / 4) left = total / 4;
  const review: SrsItem[] = [];
  for (const i of due) {
    left -= isPhrase(i) ? SEC.phrase : SEC.word;
    if (left < 0) break;
    review.push(i);
  }
  const room = Math.floor((total - learnedNew - reviewed - phrases - review.reduce((s, i) => s + (isPhrase(i) ? SEC.phrase : SEC.word), 0)) / SEC.newWord);
  const newWords = day?.busy || weekOf(lessonNumber) >= TAPER_WEEK ? 0 : Math.max(0, Math.min(NEW_WORDS[minutes] - (day?.wordsNew ?? 0), room));
  return { due, review, newWords };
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
  /** Số từ mới hôm nay, bỏ trống thì lấy theo mức phút. */
  newWords?: number;
  /** Ngày chưa tới: số từ mới còn tùy hôm đó phải ôn bao nhiêu. */
  ahead?: boolean;
  /** Số cụm từ mới hôm nay, tuần 5 đến 32. */
  newPhrases?: number;
  /** Tên đề viết hoặc nói của hôm nay. */
  outputTitle?: string;
  /** Đề làm hôm nay, đề luyện dạng yếu, dạng nào đang yếu. */
  examTitle?: string;
  focusTitle?: string;
  focusHint?: string;
  /** Đoạn nghe kế tiếp. */
  clip?: { title: string; detail: string };
  day?: StudyDay;
}): { kind: DayKind; tasks: TodayTask[] } {
  const kind = getDayKind(input.lessonNumber);
  const done = input.day?.tasks ?? {};
  if (kind === 'rest') return { kind, tasks: [] };
  const due = vocabToday(input.lessonNumber, input.minutes, input.srsItems, input.day).review.length;
  const plan = planDay(input.lessonNumber, input.minutes);
  const left = input.coreCount - input.answeredCount;
  const mock = mockSkill(input.lessonNumber);
  const slot = outputSlot(input.lessonNumber);
  // Tên kỹ năng trùng luôn với tên hiển thị.
  const lesson: Record<Exclude<DayKind, 'rest'>, Pick<TodayTask, 'title' | 'detail'>> = {
    drill: { title: input.lessonTitle, detail: input.answeredCount > 0 && left > 0 ? `${left} of ${input.coreCount} questions left` : pl(input.coreCount, 'question') },
    exam: mock === 'Writing' ? { title: 'Mock Writing test: Task 1 and Task 2', detail: '60 minutes, timed' }
      : input.examTitle ? { title: `${mock ? `Mock ${mock} test` : 'Test'}: ${input.examTitle}`, detail: mock ? 'All 40 questions' : '' }
        : { title: mock ? `Mock ${mock} test` : `Do one ${dayInWeek(input.lessonNumber) === 2 ? 'Listening' : 'Reading'} test`, detail: 'Chưa có gói đề trên máy này. Mở Tests để nhập gói hoặc chọn đề có sẵn' },
    fix: { title: 'Fix mistakes from this week', detail: [input.wrongCount ? `${pl(input.wrongCount, 'mistake')} to fix` : '', input.fillCount ? `${pl(input.fillCount, 'new question')} from this week` : ''].filter(Boolean).join(', ') || 'No mistakes left' },
  };
  const goal = clipGoal(plan.listen ?? 0);
  const heard = Math.min(goal, input.day?.clips ?? 0);
  const words = input.newWords ?? NEW_WORDS[input.minutes];
  const vocabTitle = [words ? `learn ${input.ahead ? 'up to ' : ''}${pl(words, 'new word')}${input.newPhrases ? ` and ${pl(input.newPhrases, 'phrase')}` : ''}` : input.newPhrases ? `learn ${pl(input.newPhrases, 'phrase')}` : '', due || input.ahead || (!words && !input.newPhrases) ? `review ${due ? pl(due, 'word') : 'words'}` : ''].filter(Boolean).join(', ');
  const all: (Omit<TodayTask, 'minutes' | 'done'> | null)[] = [
    { id: 'vocab', title: vocabTitle[0].toUpperCase() + vocabTitle.slice(1), detail: '' },
    { id: 'listen', title: input.clip ? `Listen: ${input.clip.title}` : input.hasListeningPack ? 'Listen again to your hardest part' : 'Listening with real audio', detail: !input.hasListeningPack ? 'Bấm vào để nhập gói audio trước' : [goal > 1 ? (heard && heard < goal ? `${goal - heard} of ${goal} clips left` : `${goal} clips`) : '', input.clip?.detail ?? ''].filter(Boolean).join('. '), blocked: !input.hasListeningPack },
    { id: 'sound', title: `Connected speech: ${SOUND_TITLES[(soundLessonOf(input.lessonNumber) ?? 1) - 1]}`, detail: '' },
    { id: 'lesson', ...lesson[kind] },
    slot && { id: 'output', title: `${mock === 'Speaking' ? 'Mock Speaking test' : slot.skill}${input.outputTitle ? `: ${input.outputTitle}` : ''}`, detail: '' },
    { id: 'focus', title: `${input.focusHint ? 'Weak question type' : 'Short test practice'}${input.focusTitle ? `: ${input.focusTitle}` : ''}`, detail: input.hasExamPack ? input.focusHint ?? '' : 'Cần nhập gói đề trước', blocked: !input.hasExamPack },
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
