import React, { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getDuolingoLesson } from '../data/duolingoPath';
import { isCompleted, setCompleted } from '../services/lessonStore';
import { addDaysISO, getTodayISO, isDueToday } from '../services/srs';
import { daysOff, isStudied, markTask, setBusy, useStudyLog, type TaskId } from '../services/studyLog';
import { bookOfWeek } from '../data/weekGuide';
import { planDays } from '../services/dayPlan';
import { hardestClip, requestClip } from '../services/listening';
import { usePlanContext } from '../services/usePlanContext';
import { lessonForToday, MAX_REVIEW, outputMinutes, planDay } from '../services/today';
import { dayInWeek, mockSkill, weekOf } from '../services/weekPlan';
import { requestExam } from '../services/examTypes';
import { unfinishedEssay } from '../services/outputTasks';
import { ExtraListen } from './listening/ExtraListen';
import { SoundSession } from './listening/SoundSession';
import { soundLessonOf } from '../services/soundLessons';
import { OutputLauncher } from './output/OutputLauncher';
import { WeekPlan } from './WeekPlan';
import { Button } from './ui';
import { SessionPlayer, type SessionMode } from './lesson/SessionPlayer';
import type { NavTab } from '../App';

const DAY_NAMES = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

const SHORT: Record<string, string> = { vocab: 'Từ vựng', listen: 'Luyện nghe', sound: 'Nối âm', output: 'Viết hoặc nói', focus: 'Luyện dạng yếu', drill: 'Bài học', exam: 'Làm đề', fix: 'Chữa câu sai' };

export const TodayView: React.FC<{ onNavigate: (tab: NavTab) => void }> = ({ onNavigate }) => {
  const { progress, settings, todayActiveSeconds, completeCurrentLessonDay, srsItems } = useApp();
  const log = useStudyLog();
  const [running, setRunning] = useState<{ mode: SessionMode; lesson: number } | null>(null);
  // Giữ số bài và số phút lúc mở, để qua nửa đêm màn đang viết hoặc nói không bị đổi hay đóng mất.
  const [output, setOutput] = useState<{ lesson: number; minutes: number } | null>(null);

  const today = getTodayISO();
  const day = log[today];
  const lessonNumber = lessonForToday(progress.currentLessonDay || 1, day);
  const minutes = settings.dailyMinutes;
  const plan = planDay(lessonNumber, minutes);
  const mock = mockSkill(lessonNumber);
  const ctx = usePlanContext(running ?? output);
  const bank = ctx.bank;
  const plan0 = useMemo(() => planDays(ctx, lessonNumber, lessonNumber)[0], [ctx, lessonNumber]);
  const { kind, target, focus, clips } = plan0;
  // Hôm nay bận: chỉ ôn từ đến hạn và một bài nghe. Bài học giữ nguyên chỗ, hôm sau học tiếp.
  const busy = !!day?.busy && kind !== 'rest';
  const due = Math.min(MAX_REVIEW, srsItems.filter(isDueToday).length);
  const tasks = !busy ? plan0.tasks : due || day?.tasks.vocab
    ? [{ id: 'vocab' as const, title: due ? `Ôn ${due} từ đến hạn` : 'Ôn từ đến hạn', detail: '', how: 'Nghe từ rồi chọn nghĩa trong 3 giây. Hôm nay không có từ mới.', minutes: Math.max(2, Math.ceil(due / 5)), done: !!day?.tasks.vocab }] : [];
  const off = daysOff(log, progress.completedDays, today);
  const [sound, setSound] = useState<number | null>(null);
  const [showWeek, setShowWeek] = useState(false);
  const firstOfWeek = (weekOf(lessonNumber) - 1) * 7 + 1;
  const weekDays = useMemo(() => (showWeek ? planDays(ctx, firstOfWeek, firstOfWeek + 5) : []), [ctx, showWeek, firstOfWeek]);
  const book = bookOfWeek(weekOf(lessonNumber));

  const leftover = useMemo(() => unfinishedEssay(lessonNumber), [lessonNumber, output]);

  const start = (id: TaskId) => {
    if (id === 'vocab') onNavigate('vocab');
    else if (id === 'listen') { const again = clips[0] ? null : hardestClip(ctx.packs, ctx.clipProgress); if (clips[0]) requestClip(clips[0]); else if (again) requestClip(again, true); onNavigate('listen'); }
    else if (id === 'sound') setSound(soundLessonOf(lessonNumber));
    else if (id === 'output' || (id === 'lesson' && mock === 'Writing')) { if (bank) setOutput({ lesson: lessonNumber, minutes: plan.output ?? plan.lesson ?? 20 }); }
    else if (id === 'focus') { requestExam(focus); onNavigate('exam'); }
    else if (kind === 'exam') { requestExam(target); onNavigate('exam'); }
    else setRunning({ mode: kind === 'fix' ? 'fix' : 'core', lesson: lessonNumber });
  };

  const next = tasks.find((t) => !t.done && !('blocked' in t && t.blocked));
  const busyListening = busy && !next && !day?.tasks.extra;
  const startedAny = tasks.some((t) => t.done) || (day?.answered ?? 0) > 0;
  const minutesLeft = tasks.filter((t) => !t.done && !('blocked' in t && t.blocked)).reduce((a, t) => a + t.minutes, 0) + (busy && !day?.tasks.extra ? plan0.extraMinutes : 0);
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
              {off > 0 && !startedAny && !busy && <p className="mt-3 max-w-prose leading-relaxed">Nghỉ {off} ngày rồi. Học tiếp đúng bài đang dở, không phải học bù.</p>}
              {busy && <p className="mt-3 max-w-prose leading-relaxed">Ôn từ rồi nghe một bài là đủ. Bài học để hôm sau, không bị tính là bỏ.</p>}
              <Button size="lg" className="mt-6 w-full sm:w-auto sm:px-8" onClick={() => start(next.id)}>
                {startedAny ? 'Học tiếp' : 'Bắt đầu'}: {SHORT[next.id === 'lesson' ? kind : next.id]} <ArrowRight className="size-5" />
              </Button>
            </>
          ) : busyListening ? (
            <>
              <h1 className="mt-1 text-3xl font-bold text-balance sm:text-4xl">Còn một bài nghe {plan0.extraMinutes} phút</h1>
              <Button size="lg" className="mt-6 w-full sm:w-auto sm:px-8" onClick={() => document.getElementById('nghe-them')?.scrollIntoView({ behavior: 'smooth' })}>Tới bài nghe <ArrowRight className="size-5" /></Button>
            </>
          ) : (
            <>
              <h1 className="mt-1 text-3xl font-bold text-balance sm:text-4xl">Xong việc hôm nay</h1>
              <p className="mt-3 text-lg">Đã học {studiedMin} phút. {busy ? 'Mai học tiếp bài đang dở.' : 'Mai mở lại là có bài mới.'}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {!busy && kind === 'drill' && <Button variant="secondary" onClick={() => setRunning({ mode: 'extra', lesson: lessonNumber })}>Luyện thêm 20 câu</Button>}
                <Button variant="secondary" onClick={() => onNavigate('progress')}>Xem tiến bộ</Button>
              </div>
            </>
          )}
        </div>
      </section>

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
                  {t.done ? <span className="block text-sm text-muted">Đã xong</span> : <>{t.detail && <span className="block text-sm">{t.detail}</span>}{t.how && <span className="block text-sm text-muted">{t.how}</span>}</>}
                </span>
                <span className="shrink-0 text-sm text-muted tabular-nums">{t.minutes} phút</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {kind !== 'rest' && <div id="nghe-them" className="scroll-mt-20"><ExtraListen lesson={lessonNumber} done={!!day?.tasks.extra} /></div>}

      {kind !== 'rest' && !day?.tasks.lesson && (
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          {busy ? 'Đang ở chế độ bận, chỉ ôn từ và nghe.' : 'Không đủ giờ? Chỉ ôn từ và nghe một bài thôi.'}
          <Button size="sm" variant="secondary" onClick={() => setBusy(!busy)}>{busy ? 'Có giờ rồi, học đủ' : 'Hôm nay bận'}</Button>
        </p>
      )}

      {kind !== 'rest' && !busy && book && <p className="mt-4 text-sm text-muted">Còn sức thì mở sách <span className="font-medium text-ink">{book.book}</span>: {book.part}. Mỗi tuần một unit, không bắt buộc.</p>}

      <section className="mt-6">
        <Button variant="secondary" aria-expanded={showWeek} onClick={() => setShowWeek((v) => !v)}>{showWeek ? 'Ẩn kế hoạch tuần' : 'Xem trước cả tuần'}</Button>
        {showWeek && <WeekPlan days={weekDays} current={lessonNumber} isDone={(l) => l < (progress.currentLessonDay || 1) || isCompleted(l)} />}
      </section>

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

      {sound && <SoundSession n={sound} onClose={() => setSound(null)} />}
      {output && bank && <OutputLauncher lessonNumber={output.lesson} today={lessonNumber} minutes={output.minutes} bank={bank} onClose={() => setOutput(null)} />}
      {running && <SessionPlayer key={`${running.mode}-${running.lesson}`} lesson={getDuolingoLesson(running.lesson)} mode={running.mode} onClose={() => setRunning(null)} />}
    </div>
  );
};
