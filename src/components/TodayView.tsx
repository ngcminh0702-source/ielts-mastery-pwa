import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDuolingoLesson } from '../data/duolingoPath';
import { cleanTitle, getSession, getStatus, getWrongItems, setCompleted } from '../services/lessonStore';
import { addDaysISO, getTodayISO } from '../services/srs';
import { isStudied, markTask, useStudyLog, type TaskId } from '../services/studyLog';
import { buildToday, examDoneToday, lessonForToday } from '../services/today';
import { dayInWeek, getDayKind, weekOf } from '../services/weekPlan';
import { useListeningPacks } from '../services/packStore';
import { Button } from './ui';
import { SessionPlayer, type SessionMode } from './lesson/SessionPlayer';
import type { NavTab } from '../App';

const DAY_NAMES = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const TodayView: React.FC<{ onNavigate: (tab: NavTab) => void }> = ({ onNavigate }) => {
  const { progress, settings, srsItems, examHistory, todayActiveSeconds, completeCurrentLessonDay } = useApp();
  const log = useStudyLog();
  const { packs } = useListeningPacks();
  const [running, setRunning] = useState<{ mode: SessionMode; lesson: number } | null>(null);

  const today = getTodayISO();
  const day = log[today];
  const lessonNumber = lessonForToday(progress.currentLessonDay || 1, day);
  const lesson = getDuolingoLesson(lessonNumber);
  // running nằm trong danh sách để số liệu tính lại ngay khi đóng buổi học.
  const { kind, tasks } = useMemo(() => {
    const status = getStatus(lessonNumber, settings.dailyMinutes, progress.currentLessonDay || 1);
    return buildToday({
      lessonNumber,
      lessonTitle: cleanTitle(lesson),
      coreCount: getSession(lessonNumber, settings.dailyMinutes).core.length,
      answeredCount: status.answered,
      wrongCount: getWrongItems().length,
      minutes: settings.dailyMinutes,
      srsItems,
      hasListeningPack: packs.length > 0,
      day,
    });
  }, [lessonNumber, lesson, settings.dailyMinutes, progress.currentLessonDay, srsItems, packs.length, day, running]);

  // Ngày làm đề: nộp một đề trong hôm nay là xong phần này.
  useEffect(() => {
    const current = progress.currentLessonDay || 1;
    if (getDayKind(current) !== 'exam' || day?.tasks.lesson || !examDoneToday(examHistory, today)) return;
    setCompleted(current);
    markTask('lesson', current);
    completeCurrentLessonDay(0);
  }, [examHistory, day, today, progress.currentLessonDay, completeCurrentLessonDay]);

  const start = (id: TaskId) => {
    if (id === 'vocab') onNavigate('vocab');
    else if (id === 'listen') onNavigate('listen');
    else if (kind === 'exam') onNavigate('exam');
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

      {running && <SessionPlayer key={`${running.mode}-${running.lesson}`} lesson={getDuolingoLesson(running.lesson)} mode={running.mode} onClose={() => setRunning(null)} />}
    </div>
  );
};
