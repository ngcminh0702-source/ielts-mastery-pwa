import { en } from './en';
import type { ExamAttempt, SrsItem } from '../types';
import { basicPage, lessonName } from '../data/weekGuide';
import { focusExam, fullExam, mockTarget, nextExam, typeStats, TYPE_LABEL, TYPE_TIP, weakestType, type ExamTarget } from './examTypes';
import { extraMinutes, pickExtra, type ExtraData, type ExtraPick, type ExtraState } from './extraListen';
import { getFixSet, getSession, getStatus, getWrongItems } from './lessonStore';
import { clipQueue, takeClips, trackName, type ClipProgress, type ClipRef } from './listening';
import { findSpeaking, findWriting, type OutputBank } from './outputTasks';
import type { ExamPack, ListeningPack } from './packTypes';
import type { StudyDay, TaskId } from './studyLog';
import { isPhrase, phrasesLeft, phrasesPerDay } from './phrases';
import { buildToday, clipGoal, NEW_WORDS, planDay, vocabToday, type TodayTask } from './today';
import { dayInWeek, EXAM_PHASE_FROM_WEEK, FINAL_WEEKS_FROM, getDayKind, minutesForWeek, mockSkill, outputSlot, TAPER_WEEK, weekOf, type DayKind, type StudyMinutes } from './weekPlan';

export interface PlanContext {
  /** Bài đang học và mức phút hôm nay. */
  currentLesson: number;
  minutes: StudyMinutes;
  autoMinutes: boolean;
  srsItems: SrsItem[];
  packs: ListeningPack[];
  exams: ExamPack[];
  history: ExamAttempt[];
  clipProgress: Record<string, ClipProgress>;
  chosenPack?: string;
  bank: OutputBank | null;
  extra: ExtraData | null;
  extraState: ExtraState;
  /** Số từ mới còn lại trong bộ từ, chưa tải xong thì bỏ trống. */
  deckLeft?: number;
  day?: StudyDay;
}
export interface DayPlan {
  lesson: number;
  kind: DayKind;
  minutes: StudyMinutes;
  tasks: TodayTask[];
  clips: ClipRef[];
  target: ExamTarget | null;
  focus: ExamTarget | null;
  extra: ExtraPick | null;
  extraMinutes: number;
}

const HOW: Record<Exclude<TaskId, 'lesson' | 'output' | 'focus'>, string> = {
  vocab: 'Listen and choose the meaning in 3 seconds.',
  listen: 'Get the main idea, write some sentences, check the script, then copy the speaker.',
  sound: 'Read a short rule, type 8 sentences, then copy 3 aloud.',
  extra: 'Listen once without the script, answer 3 questions, then listen again with it.',
};
const OUTPUT_HOW = { Writing: 'Read the tips, write without stopping, then compare with the sample.', Speaking: 'Read the tips for a minute, record, listen, then speak again.' };

/** Tên đoạn nghe cho người đọc: gói, bài, đoạn, trang sách nếu tra được. */
export function clipLabel(ref: ClipRef): { title: string; detail: string } {
  const page = basicPage(ref.pack.id, ref.track.title);
  const name = ref.pack.title.replace(/ Listening \d+$/, '').replace(/^Cambridge IELTS /, 'Cam ');
  return { title: `${name}, ${trackName(ref.track.title)}, clip ${ref.track.clips.indexOf(ref.clip) + 1}`, detail: page ? `Basic IELTS Listening, page ${page}` : `${Math.round(ref.clip.end - ref.clip.start)} seconds` };
}

/** Kế hoạch của một dãy ngày. Ngày sau được tính như thể các ngày trước đã học đúng lịch. */
export function planDays(ctx: PlanContext, from: number, to: number): DayPlan[] {
  const out: DayPlan[] = [];
  const history: Pick<ExamAttempt, 'examId'>[] = [...ctx.history];
  const weak = weakestType(typeStats(ctx.history));
  const chosen = ctx.chosenPack ?? '';
  let queue = clipQueue(ctx.packs, ctx.clipProgress, chosen);
  // Cụm học trong hôm nay đã thành thẻ, trừ ra để tên việc không đổi giữa buổi.
  let phrases = ctx.srsItems.filter(isPhrase).length - (ctx.day?.phrasesNew ?? 0);
  const wrong = getWrongItems().length;
  for (let lesson = Math.min(from, ctx.currentLesson); lesson <= to; lesson++) {
    const isToday = lesson === ctx.currentLesson;
    const past = lesson < ctx.currentLesson;
    const minutes = isToday || !ctx.autoMinutes ? ctx.minutes : minutesForWeek(weekOf(lesson));
    const kind = getDayKind(lesson);
    const plan = planDay(lesson, minutes);
    const mock = mockSkill(lesson);
    const slot = outputSlot(lesson);
    const day = isToday ? ctx.day : undefined;
    const goal = plan.listen ? clipGoal(plan.listen) : 0;
    const clips = past ? [] : takeClips(queue, history, Math.max(0, goal - (day?.clips ?? 0)) || (goal ? 1 : 0), chosen, weekOf(lesson));
    const examSkill = dayInWeek(lesson) === 2 ? 'Listening' as const : 'Reading' as const;
    const target = kind !== 'exam' || past || mock === 'Writing' ? null
      : mock === 'Listening' || mock === 'Reading' ? mockTarget(weekOf(lesson), mock, ctx.exams) ?? fullExam(ctx.exams, history, mock)
        : nextExam(ctx.exams, history, examSkill, plan.lesson ?? 0, weekOf(lesson) >= FINAL_WEEKS_FROM);
    // Tuần 13 đến 16 mới tập làm quen, chỉ lấy bài đọc số 1 là bài dễ nhất của mỗi đề.
    const focus = !plan.focus || past ? null : weekOf(lesson) < EXAM_PHASE_FROM_WEEK ? focusExam(ctx.exams, history as ExamAttempt[], 'Reading', undefined, true) : focusExam(ctx.exams, history as ExamAttempt[], weak?.skill ?? (lesson % 2 ? 'Listening' : 'Reading'), weak?.type);
    // Hôm nay tính cả từ đã học trong ngày, để con số trên màn không nhảy giữa buổi.
    const most = isToday ? vocabToday(lesson, minutes, ctx.srsItems, day).newWords + (day?.wordsNew ?? 0) : weekOf(lesson) >= TAPER_WEEK ? 0 : NEW_WORDS[minutes];
    const newWords = Math.min(ctx.deckLeft ?? most, most);
    const newPhrases = past || kind === 'rest' ? 0 : Math.min(phrasesPerDay(weekOf(lesson)), phrasesLeft(weekOf(lesson), phrases));
    phrases += newPhrases;

    if (lesson >= from) {
      const topic = !ctx.bank || !slot ? undefined : slot.skill === 'Writing' ? findWriting(ctx.bank, slot)?.topic : findSpeaking(ctx.bank, slot)?.topic;
      const { tasks } = buildToday({
        lessonNumber: lesson,
        lessonTitle: lessonName(lesson),
        coreCount: getSession(lesson, minutes).core.length,
        answeredCount: getStatus(lesson, minutes, ctx.currentLesson).answered,
        wrongCount: isToday ? wrong : 0,
        fillCount: kind === 'fix' ? getFixSet(lesson, minutes).fill.length : 0,
        minutes,
        srsItems: isToday ? ctx.srsItems : [],
        newWords,
        ahead: !isToday,
        newPhrases,
        hasListeningPack: ctx.packs.length > 0,
        hasExamPack: !!focus,
        outputTitle: mock === 'Speaking' ? 'all three parts' : topic && en(topic),
        examTitle: target?.label,
        focusTitle: focus?.label,
        focusHint: weak ? `${TYPE_LABEL[weak.type]}: ${weak.pct}% correct now` : undefined,
        clip: clips[0] && clipLabel(clips[0]),
        day,
      });
      const how = (id: TaskId): string => {
        if (id === 'vocab' && newPhrases) return 'Words: choose the meaning in 3 seconds. Phrases: read once, then type them at the end.';
        if (id === 'output') return slot ? OUTPUT_HOW[slot.skill] : '';
        if (id === 'focus') return weak ? TYPE_TIP[weak.type] : 'Use the timer. For each mistake, find the answer in the text.';
        if (id !== 'lesson') return HOW[id];
        if (mock === 'Writing') return 'Task 1 in 20 minutes, Task 2 in 40 minutes, no dictionary.';
        if (kind === 'exam') return mock ? 'Do it like the real test: no breaks, no dictionary.' : examSkill === 'Listening' ? 'Listen once, no rewinding. Open the script only after you submit.' : '20 minutes for each passage. Skip a question after 1 minute and come back.';
        if (kind === 'fix') return 'Do your past mistakes again and read each explanation.';
        return 'Read the notes for 3 minutes, then answer. Read the explanation when you are wrong.';
      };
      const extra = ctx.extra ? pickExtra(ctx.extra, lesson, ctx.extraState) : null;
      out.push({ lesson, kind, minutes, tasks: tasks.map((t) => ({ ...t, how: how(t.id) })), clips, target, focus, extra, extraMinutes: extra ? extraMinutes(extra.item, extra.kind) : 0 });
    }
    if (past) continue;
    // Coi như ngày này học xong để tính ngày sau.
    const used = new Set(clips.map((c) => c.key));
    if (used.size) queue = queue.filter((c) => !used.has(c.key));
    for (const t of [target, focus]) if (t) history.unshift({ examId: `${t.testId}-${t.skill}${t.scope ? `-p${t.scope}` : ''}` });
  }
  return out;
}

