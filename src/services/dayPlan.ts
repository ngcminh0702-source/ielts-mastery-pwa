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
import { buildToday, clipGoal, NEW_WORDS, planDay, type TodayTask } from './today';
import { dayInWeek, getDayKind, minutesForWeek, mockSkill, outputSlot, weekOf, type DayKind, type StudyMinutes } from './weekPlan';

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
  vocab: 'Nghe từ rồi chọn nghĩa trong 3 giây, chậm quá thì mai hỏi lại.',
  listen: 'Nghe bắt ý, chép vài câu, mở lời thoại soát chỗ sót, rồi nói theo.',
  sound: 'Đọc quy tắc 3 dòng, nghe gõ 8 câu, nói theo 3 câu.',
  extra: 'Nghe một lượt không nhìn chữ, trả lời 3 câu, rồi nghe lại kèm lời thoại.',
};
const OUTPUT_HOW = { Writing: 'Đọc gợi ý, viết một mạch, xong mới so với bài mẫu.', Speaking: 'Xem gợi ý một phút, thu âm, nghe lại rồi nói lần hai.' };

/** Tên đoạn nghe cho người đọc: gói, bài, đoạn, trang sách nếu tra được. */
export function clipLabel(ref: ClipRef): { title: string; detail: string } {
  const page = basicPage(ref.pack.id, ref.track.title);
  const name = ref.pack.title.replace(/ Listening \d+$/, '').replace(/^Cambridge IELTS /, 'Cam ');
  return { title: `${name}, ${trackName(ref.track.title)}, đoạn ${ref.track.clips.indexOf(ref.clip) + 1}`, detail: page ? `Sách Basic IELTS Listening trang ${page}` : `${Math.round(ref.clip.end - ref.clip.start)} giây` };
}

/** Kế hoạch của một dãy ngày. Ngày sau được tính như thể các ngày trước đã học đúng lịch. */
export function planDays(ctx: PlanContext, from: number, to: number): DayPlan[] {
  const out: DayPlan[] = [];
  const history: Pick<ExamAttempt, 'examId'>[] = [...ctx.history];
  const weak = weakestType(typeStats(ctx.history));
  const chosen = ctx.chosenPack ?? '';
  let queue = clipQueue(ctx.packs, ctx.clipProgress, chosen);
  let deckLeft = ctx.deckLeft;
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
    const clips = past ? [] : takeClips(queue, history, Math.max(0, goal - (day?.clips ?? 0)) || (goal ? 1 : 0), chosen);
    const examSkill = dayInWeek(lesson) === 2 ? 'Listening' as const : 'Reading' as const;
    const target = kind !== 'exam' || past || mock === 'Writing' ? null
      : mock === 'Listening' || mock === 'Reading' ? mockTarget(weekOf(lesson), mock, ctx.exams) ?? fullExam(ctx.exams, history, mock)
        : nextExam(ctx.exams, history, examSkill, plan.lesson ?? 0);
    const focus = plan.focus && !past ? focusExam(ctx.exams, history as ExamAttempt[], weak?.skill ?? (lesson % 2 ? 'Listening' : 'Reading'), weak?.type) : null;
    const newWords = deckLeft === undefined ? undefined : Math.min(deckLeft, NEW_WORDS[minutes]);
    if (deckLeft !== undefined && !past && kind !== 'rest') deckLeft -= newWords ?? 0;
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
        newPhrases,
        hasListeningPack: ctx.packs.length > 0,
        hasExamPack: !!focus,
        outputTitle: mock === 'Speaking' ? 'đủ ba phần' : topic,
        examTitle: target?.label,
        focusTitle: focus?.label,
        focusHint: weak ? `Dạng ${TYPE_LABEL[weak.type]} đang đúng ${weak.pct}%` : undefined,
        clip: clips[0] && clipLabel(clips[0]),
        day,
      });
      const how = (id: TaskId): string => {
        if (id === 'vocab' && newPhrases) return 'Từ thì nghe rồi chọn nghĩa trong 3 giây. Cụm thì xem một lần, cuối buổi tự gõ lại.';
        if (id === 'output') return slot ? OUTPUT_HOW[slot.skill] : '';
        if (id === 'focus') return weak ? TYPE_TIP[weak.type] : 'Làm bấm giờ, sai câu nào tìm lại đúng chỗ có đáp án trong bài.';
        if (id !== 'lesson') return HOW[id];
        if (mock === 'Writing') return 'Task 1 trong 20 phút, Task 2 trong 40 phút, không tra từ.';
        if (kind === 'exam') return mock ? 'Làm một mạch như ngày thi, không dừng, không tra từ.' : examSkill === 'Listening' ? 'Nghe một lượt, không tua. Nộp xong mới mở lời thoại.' : 'Mỗi bài đọc 20 phút, câu nào quá 1 phút thì bỏ qua làm sau.';
        if (kind === 'fix') return 'Làm lại câu từng sai, đọc lời giải trước khi sang câu sau.';
        return 'Đọc lý thuyết 3 phút, làm từng câu, sai thì đọc lời giải ngay.';
      };
      const extra = ctx.extra ? pickExtra(ctx.extra, lesson, ctx.extraState) : null;
      out.push({ lesson, kind, minutes, tasks: tasks.map((t) => ({ ...t, how: how(t.id) })), clips, target, focus, extra, extraMinutes: extra ? extraMinutes(extra.item, extra.kind) : 0 });
    }
    if (past) continue;
    // Coi như ngày này học xong để tính ngày sau.
    const used = new Set(clips.map((c) => c.key));
    if (used.size) queue = queue.filter((c) => !used.has(c.key));
    for (const t of [target, focus]) if (t) history.push({ examId: `${t.testId}-${t.skill}${t.scope ? `-p${t.scope}` : ''}` });
  }
  return out;
}

