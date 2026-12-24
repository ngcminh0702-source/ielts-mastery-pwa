import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDuolingoLesson } from '../data/duolingoPath';
import { cleanTitle, getFixSet, getSession, getStatus, getWrongItems, setCompleted } from '../services/lessonStore';
import { addDaysISO, getTodayISO } from '../services/srs';
import { isStudied, markTask, useStudyLog, type TaskId } from '../services/studyLog';
import { buildToday, lessonForToday, outputMinutes, planDay } from '../services/today';
import { dayInWeek, getDayKind, mockSkill, outputSlot, weekOf } from '../services/weekPlan';
import { focusExam, fullExam, mockTarget, nextExam, requestExam, typeStats, TYPE_LABEL, weakestType } from '../services/examTypes';
import { findSpeaking, findWriting, loadOutputBank, unfinishedEssay, type OutputBank } from '../services/outputTasks';
import { readPlacement } from '../services/placement';
import { ExtraListen } from './listening/ExtraListen';
import { OutputLauncher } from './output/OutputLauncher';
import { useListeningPacks } from '../services/packStore';
import { Button } from './ui';
import { SessionPlayer, type SessionMode } from './lesson/SessionPlayer';
import type { NavTab } from '../App';

const PlacementTest = lazy(() => import('./PlacementTest').then((m) => ({ default: m.PlacementTest })));

const DAY_NAMES = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const TodayView: React.FC<{ onNavigate: (tab: NavTab) => void }> = ({ onNavigate }) => {
  const { progress, settings, srsItems, todayActiveSeconds, completeCurrentLessonDay, examHistory } = useApp();
  const log = useStudyLog();
  const { packs, exams } = useListeningPacks();
  const [running, setRunning] = useState<{ mode: SessionMode; lesson: number } | null>(null);
  // Giữ số bài và số phút lúc mở, để qua nửa đêm màn đang viết hoặc nói không bị đổi hay đóng mất.
  const [output, setOutput] = useState<{ lesson: number; minutes: number } | null>(null);
  const [placement, setPlacement] = useState(false);
  const [bank, setBank] = useState<OutputBank | null>(null);
  useEffect(() => { loadOutputBank().then(setBank, () => undefined); }, []);

  const today = getTodayISO();
  const day = log[today];
  const lessonNumber = lessonForToday(progress.currentLessonDay || 1, day);
  const lesson = getDuolingoLesson(lessonNumber);
  const minutes = settings.dailyMinutes;
  const plan = planDay(lessonNumber, minutes);
  const mock = mockSkill(lessonNumber);
  const slot = outputSlot(lessonNumber);
  const outputTitle = !bank || !slot ? '' : mock === 'Speaking' ? 'Đủ ba phần, khoảng 15 phút' : slot.skill === 'Writing' ? findWriting(bank, slot)?.topic : findSpeaking(bank, slot)?.topic;
  // Đề của ngày làm đề và phần đề luyện dạng yếu, lấy theo lịch sử làm bài.
  const examSkill = dayInWeek(lessonNumber) === 2 ? 'Listening' as const : 'Reading' as const;
  const { target, focus, weak } = useMemo(() => {
    const weakest = weakestType(typeStats(examHistory));
    return {
      target: mock === 'Listening' || mock === 'Reading' ? mockTarget(weekOf(lessonNumber), mock, exams) ?? fullExam(exams, examHistory, mock) : nextExam(exams, examHistory, examSkill, plan.lesson ?? 0),
      weak: weakest,
      focus: focusExam(exams, examHistory, weakest?.skill ?? (lessonNumber % 2 ? 'Listening' : 'Reading'), weakest?.type),
    };
  }, [examHistory, exams, lessonNumber, mock, examSkill, plan.lesson]);
  const examHint = mock === 'Writing' ? 'Task 1 và Task 2, 60 phút' : target ? target.label : undefined;
  const focusHint = !focus ? undefined : weak ? `${TYPE_LABEL[weak.type]} đang đúng ${weak.pct}%. ${focus.label}` : focus.label;

  // running nằm trong danh sách để số liệu tính lại ngay khi đóng buổi học.
  const { kind, tasks } = useMemo(() => {
    const status = getStatus(lessonNumber, minutes, progress.currentLessonDay || 1);
    return buildToday({
      lessonNumber,
      lessonTitle: cleanTitle(lesson),
      coreCount: getSession(lessonNumber, minutes).core.length,
      answeredCount: status.answered,
      wrongCount: getWrongItems().length,
      fillCount: getDayKind(lessonNumber) === 'fix' ? getFixSet(lessonNumber, minutes).fill.length : 0,
      minutes: minutes,
      srsItems,
      hasListeningPack: packs.length > 0,
      hasExamPack: !!focus,
      outputTitle,
      examHint,
      focusHint,
      day,
    });
  }, [lessonNumber, lesson, minutes, progress.currentLessonDay, srsItems, packs.length, day, running, output, focus, outputTitle, examHint, focusHint]);

  // Chỉ mời khi còn ở tuần đầu, hoặc khi đang làm dở. Làm xong rồi thì vào lại từ Cài đặt.
  const testState = useMemo(readPlacement, [placement]);
  const invite = testState ? !testState.doneAt : lessonNumber <= 7;

  const leftover = useMemo(() => unfinishedEssay(lessonNumber), [lessonNumber, output]);

  const start = (id: TaskId) => {
    if (id === 'vocab') onNavigate('vocab');
    else if (id === 'listen') onNavigate('listen');
    else if (id === 'output' || (id === 'lesson' && mock === 'Writing')) { if (bank) setOutput({ lesson: lessonNumber, minutes: plan.output ?? plan.lesson ?? 20 }); }
    else if (id === 'focus') { requestExam(focus); onNavigate('exam'); }
    else if (kind === 'exam') { requestExam(target); onNavigate('exam'); }
    else setRunning({ mode: kind === 'fix' ? 'fix' : 'core', lesson: lessonNumber });
  };

  const next = tasks.find((t) => !t.done && !t.blocked);
  const startedAny = tasks.some((t) => t.done) || (day?.answered ?? 0) > 0;
  const minutesLeft = tasks.filter((t) => !t.done && !t.blocked).reduce((a, t) => a + t.minutes, 0);
  const studiedMin = Math.floor(todayActiveSeconds / 60);
  const week = Array.from({ length: 7 }, (_, i) => addDaysISO(today, i - 6));
  const studied = (d: string) => isStudied(log[d]) || progress.completedDays.includes(d);

  return (
    <div className="mx-auto max-w-3xl">
      <section className="notebook overflow-hidden rounded-xl border border-line">
        <div className="notebook-margin ml-5 px-5 pb-8 pt-7 sm:ml-14 sm:px-8 sm:pb-10 sm:pt-9">
          <p className="text-muted">Tuần {weekOf(lessonNumber)}, ngày {dayInWeek(lessonNumber)}</p>
          {kind === 'rest' ? (
            <>
              <h1 className="mt-1 text-3xl font-bold text-balance sm:text-4xl">{day?.tasks.lesson ? 'Nghỉ thôi, mai học tiếp' : 'Hôm nay nghỉ'}</h1>
              <p className="mt-3 max-w-prose text-lg leading-relaxed">Não cần một ngày để nhớ lâu những gì đã học. Muốn thì ôn vài từ, không bắt buộc.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {!day?.tasks.lesson && (
                  <Button size="lg" onClick={() => { setCompleted(lessonNumber); markTask('lesson', lessonNumber); completeCurrentLessonDay(0); }}>Nghỉ, mai sang tuần mới</Button>
                )}
                <Button size="lg" variant="secondary" onClick={() => onNavigate('vocab')}>Ôn từ vựng</Button>
              </div>
            </>
          ) : next ? (
            <>
              <h1 className="mt-1 text-3xl font-bold text-balance sm:text-4xl">{startedAny ? `Còn khoảng ${minutesLeft} phút nữa` : `Hôm nay học ${minutesLeft} phút`}</h1>
              <Button size="lg" className="mt-6 w-full sm:w-auto sm:px-8" onClick={() => start(next.id)}>
                {startedAny ? 'Học tiếp' : 'Bắt đầu'}: {next.id === 'lesson' && kind === 'drill' ? 'Bài học' : next.title} <ArrowRight className="size-5" />
              </Button>
            </>
          ) : (
            <>
              <h1 className="mt-1 text-3xl font-bold text-balance sm:text-4xl">Xong việc hôm nay</h1>
              <p className="mt-3 text-lg">Đã học {studiedMin} phút. Mai mở lại là có bài mới.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {kind === 'drill' && <Button variant="secondary" onClick={() => setRunning({ mode: 'extra', lesson: lessonNumber })}>Luyện thêm 20 câu</Button>}
                <Button variant="secondary" onClick={() => onNavigate('progress')}>Xem tiến bộ</Button>
              </div>
            </>
          )}
        </div>
      </section>

      {invite && (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-line bg-surface px-4 py-4 sm:px-5">
          <div className="min-w-0 flex-1 basis-64"><h2 className="font-semibold">{testState ? 'Bài kiểm tra đầu vào còn dở' : 'Chưa chắc nên học từ tuần nào?'}</h2><p className="text-sm text-muted">{testState ? 'Mở ra là làm tiếp câu đang dừng.' : 'Làm bài kiểm tra 30 phút, web gợi ý tuần bắt đầu.'}</p></div>
          <Button variant="secondary" onClick={() => setPlacement(true)}>{testState ? 'Làm tiếp' : 'Làm thử'}</Button>
        </section>
      )}

      {leftover !== null && (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-line bg-surface px-4 py-4 sm:px-5">
          <div className="min-w-0 flex-1 basis-64"><h2 className="font-semibold">Còn một bài viết dở</h2><p className="text-sm text-muted">Tuần {weekOf(leftover)}, ngày {dayInWeek(leftover)}. Chữ đã gõ vẫn còn nguyên.</p></div>
          <Button variant="secondary" disabled={!bank} onClick={() => setOutput({ lesson: leftover, minutes: outputMinutes(leftover) || 60 })}>Viết tiếp</Button>
        </section>
      )}

      {tasks.length > 0 && (
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
          {tasks.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => start(t.id)} className="flex min-h-18 w-full items-center gap-4 px-4 py-3 text-left hover:bg-brand-soft sm:px-5">
                <span className={`grid size-7 shrink-0 place-items-center rounded-md border-2 ${t.done ? 'border-ok bg-ok text-surface' : 'border-line'}`}>{t.done && <Check className="size-4" strokeWidth={3} />}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block font-semibold ${t.done ? 'text-muted' : ''}`}>{t.title}</span>
                  <span className="block text-sm text-muted">{t.done ? 'Đã xong' : t.detail}</span>
                </span>
                <span className="shrink-0 text-sm text-muted tabular-nums">{t.minutes} phút</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {kind !== 'rest' && <ExtraListen lesson={lessonNumber} done={!!day?.tasks.extra} />}

      <section className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h2 className="font-semibold">7 ngày qua</h2>
          <ol className="mt-3 flex gap-2">
            {week.map((d) => (
              <li key={d} className="text-center">
                <span className={`grid size-9 place-items-center rounded-md border text-sm font-semibold ${studied(d) ? 'border-transparent bg-marker text-marker-ink' : 'border-line text-muted'} ${d === today ? 'ring-2 ring-brand' : ''}`} title={studied(d) ? 'Có học' : 'Chưa học'}>
                  {Number(d.slice(8))}<span className="sr-only">{studied(d) ? ' có học' : ' chưa học'}</span>
                </span>
                <span className="mt-1 block text-xs text-muted">{DAY_NAMES[new Date(`${d}T00:00:00`).getDay()]}</span>
              </li>
            ))}
          </ol>
        </div>
        <Button variant="secondary" onClick={() => onNavigate('roadmap')}>Lộ trình 36 tuần</Button>
      </section>

      {placement && <Suspense fallback={null}><PlacementTest onClose={() => setPlacement(false)} /></Suspense>}
      {output && bank && <OutputLauncher lessonNumber={output.lesson} today={lessonNumber} minutes={output.minutes} bank={bank} onClose={() => setOutput(null)} />}
      {running && <SessionPlayer key={`${running.mode}-${running.lesson}`} lesson={getDuolingoLesson(running.lesson)} mode={running.mode} onClose={() => setRunning(null)} />}
    </div>
  );
};
