import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DUOLINGO_LESSONS } from '../data/duolingoPath';
import { stageOfWeek, STUDY_STAGES, type StudyResource, type StudyStage } from '../data/studyResources';
import { loadDriveCurriculum } from '../services/curriculum';
import { bookOfWeek, passOfWeek, WEEK_GOALS } from '../data/weekGuide';
import { planDays } from '../services/dayPlan';
import { requestExam } from '../services/examTypes';
import { getSession, getStatus } from '../services/lessonStore';
import { usePlanContext } from '../services/usePlanContext';
import { dayInWeek, weekOf } from '../services/weekPlan';
import { WeekPlan } from './WeekPlan';
import { Button } from './ui';
import { SessionPlayer, type SessionMode } from './lesson/SessionPlayer';
import type { DriveResource } from '../types';
import type { NavTab } from '../App';

/** Sách và nguồn miễn phí của giai đoạn chứa tuần đang xem. */
const StageResources: React.FC<{ stage: StudyStage; onNavigate: (tab: NavTab) => void }> = ({ stage, onNavigate }) => {
  const [docs, setDocs] = useState<DriveResource[]>([]);
  useEffect(() => { loadDriveCurriculum().then(setDocs, () => setDocs([])); }, []);
  const link = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-brand-soft';
  const row = (r: StudyResource) => {
    const href = r.url ?? (r.drive ? docs.find((d) => d.name.toLowerCase().includes(r.drive!))?.viewUrl : undefined);
    return (
      <li key={r.title} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3.5 sm:px-5">
        <div className="min-w-0 flex-1 basis-64"><p className="font-semibold">{r.title}</p><p className="text-sm text-muted">{r.use}</p></div>
        <div className="-ml-3 flex sm:ml-0">
          {r.tab && <button type="button" className={link} onClick={() => onNavigate(r.tab!)}>{r.tab === 'listen' ? 'Listening' : 'Tests'}</button>}
          {href && <a className={link} href={href} target="_blank" rel="noreferrer" aria-label={`Open ${r.title}`}>Open <ExternalLink className="size-4" /></a>}
        </div>
      </li>
    );
  };
  const list = 'mt-2 divide-y divide-line rounded-xl border border-line bg-surface';
  return (
    <section className="mt-9">
      <h2 className="text-xl font-bold">Books for weeks {stage.from} to {stage.to}</h2>
      <p className="mt-1 max-w-prose text-muted">The lessons here come first. Use a book only if you have extra energy, one at a time.</p>
      <ul className={list}>{stage.books.map(row)}</ul>
      <h3 className="mt-5 font-semibold">Free websites</h3>
      <ul className={list}>{stage.free.map(row)}</ul>
    </section>
  );
};

export const RoadmapView: React.FC<{ onNavigate: (tab: NavTab) => void }> = ({ onNavigate }) => {
  const { progress, settings } = useApp();
  const currentDay = progress.currentLessonDay || 1;
  const [week, setWeek] = useState(weekOf(currentDay));
  const [running, setRunning] = useState<{ mode: SessionMode; lesson: number } | null>(null);
  const ctx = usePlanContext(running);
  const days = useMemo(() => planDays(ctx, week * 7 - 6, week * 7), [ctx, week]);
  const book = bookOfWeek(week);

  return (
    <div className="mx-auto max-w-4xl">
      <Button variant="quiet" className="-ml-3" onClick={() => onNavigate('today')}><ArrowLeft className="size-4" /> Today</Button>
      <h1 className="mt-2 text-3xl font-bold">36-week plan</h1>
      <p className="mt-2 max-w-prose text-muted">You can open any lesson. You are in week {weekOf(currentDay)}, day {dayInWeek(currentDay)}.</p>

      <div className="mt-6 space-y-5">
        {STUDY_STAGES.map((s) => (
          <div key={s.from} className="sm:flex sm:items-start sm:gap-5">
            <h2 className="w-32 shrink-0 pt-2 font-semibold">{s.title}</h2>
            <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-0">
              {Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i).map((w) => (
                <button key={w} type="button" onClick={() => setWeek(w)} aria-pressed={w === week} aria-label={`Week ${w}`}
                  className={`size-11 rounded-lg border text-sm font-semibold tabular-nums ${w === week ? 'border-brand bg-brand text-on-brand' : w < weekOf(currentDay) ? 'border-transparent bg-marker text-marker-ink' : 'border-line bg-surface hover:border-brand'}`}>
                  {w}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <section className="mt-9">
        <h2 className="text-xl font-bold text-balance">Week {week}: {WEEK_GOALS[week - 1][0]}</h2>
        <p className="mt-2 max-w-prose"><span className="font-semibold">Goal:</span> {WEEK_GOALS[week - 1][1]}</p>
        <p className="mt-1 max-w-prose text-muted">{passOfWeek(week)}</p>
        <WeekPlan days={days} current={ctx.currentLesson} isDone={(l) => getStatus(l, settings.dailyMinutes, currentDay).done} actions={(d) => {
          const st = d.kind === 'drill' ? getStatus(d.lesson, d.minutes, currentDay) : null;
          return (
            <>
              {st && <Button size="sm" variant="secondary" onClick={() => setRunning({ mode: 'core', lesson: d.lesson })}>{st.done ? 'Do it again' : st.answered ? 'Continue' : 'Open lesson'}</Button>}
              {getSession(d.lesson, d.minutes).extra.length > 0 && <Button size="sm" variant="quiet" onClick={() => setRunning({ mode: 'extra', lesson: d.lesson })}>More practice</Button>}
              {d.kind === 'exam' && <Button size="sm" variant="secondary" onClick={() => { requestExam(d.target); onNavigate('exam'); }}>{d.target ? 'Open test' : 'Choose a test'}</Button>}
              {d.kind === 'fix' && <Button size="sm" variant="secondary" onClick={() => setRunning({ mode: 'fix', lesson: d.lesson })}>Fix mistakes</Button>}
            </>
          );
        }} />
        {book && <p className="mt-3 text-sm text-muted">Optional book for this week: <span className="font-medium text-ink">{book.book}</span>, {book.part}.</p>}
      </section>
      <StageResources stage={stageOfWeek(week)} onNavigate={onNavigate} />
      {running && <SessionPlayer key={`${running.mode}-${running.lesson}`} lesson={DUOLINGO_LESSONS[running.lesson - 1]} mode={running.mode} onClose={() => setRunning(null)} />}
    </div>
  );
};
