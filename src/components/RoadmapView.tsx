import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DUOLINGO_LESSONS } from '../data/duolingoPath';
import { stageOfWeek, STUDY_STAGES, type StudyResource, type StudyStage } from '../data/studyResources';
import { loadDriveCurriculum } from '../services/curriculum';
import { cleanTitle, cleanUnit, getSession, getStatus } from '../services/lessonStore';
import { DAY_KIND_LABEL, dayInWeek, getDayKind, weekOf } from '../services/weekPlan';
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
          {r.tab && <button type="button" className={link} onClick={() => onNavigate(r.tab!)}>{r.tab === 'listen' ? 'Luyện nghe' : 'Thi thử'}</button>}
          {href && <a className={link} href={href} target="_blank" rel="noreferrer" aria-label={`Mở ${r.title}`}>Mở <ExternalLink className="size-4" /></a>}
        </div>
      </li>
    );
  };
  const list = 'mt-2 divide-y divide-line rounded-xl border border-line bg-surface';
  return (
    <section className="mt-9">
      <h2 className="text-xl font-bold">Sách cho tuần {stage.from} đến {stage.to}</h2>
      <p className="mt-1 max-w-prose text-muted">Bài trong web vẫn là chính. Còn sức thì mới học thêm, mỗi lúc một cuốn thôi.</p>
      <ul className={list}>{stage.books.map(row)}</ul>
      <h3 className="mt-5 font-semibold">Nguồn miễn phí</h3>
      <ul className={list}>{stage.free.map(row)}</ul>
    </section>
  );
};

export const RoadmapView: React.FC<{ onNavigate: (tab: NavTab) => void }> = ({ onNavigate }) => {
  const { progress, settings } = useApp();
  const currentDay = progress.currentLessonDay || 1;
  const [week, setWeek] = useState(weekOf(currentDay));
  const [running, setRunning] = useState<{ mode: SessionMode; lesson: number } | null>(null);
  const lessons = useMemo(() => DUOLINGO_LESSONS.filter((l) => weekOf(l.lessonNumber) === week), [week]);

  return (
    <div className="mx-auto max-w-4xl">
      <Button variant="quiet" className="-ml-3" onClick={() => onNavigate('today')}><ArrowLeft className="size-4" /> Hôm nay</Button>
      <h1 className="mt-2 text-3xl font-bold">Lộ trình 36 tuần</h1>
      <p className="mt-2 max-w-prose text-muted">Bài nào cũng mở được. Bài đang học là tuần {weekOf(currentDay)}, ngày {dayInWeek(currentDay)}.</p>

      <div className="mt-6 space-y-5">
        {STUDY_STAGES.map((s) => (
          <div key={s.from} className="sm:flex sm:items-start sm:gap-5">
            <h2 className="w-32 shrink-0 pt-2 font-semibold">{s.title}</h2>
            <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-0">
              {Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i).map((w) => (
                <button key={w} type="button" onClick={() => setWeek(w)} aria-pressed={w === week} aria-label={`Tuần ${w}`}
                  className={`size-11 rounded-lg border text-sm font-semibold tabular-nums ${w === week ? 'border-brand bg-brand text-on-brand' : w < weekOf(currentDay) ? 'border-transparent bg-marker text-marker-ink' : 'border-line bg-surface hover:border-brand'}`}>
                  {w}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <section className="mt-9">
        <h2 className="text-xl font-bold text-balance">Tuần {week}: {cleanUnit(lessons[0])}</h2>
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
          {lessons.map((l) => {
            const kind = getDayKind(l.lessonNumber);
            const st = getStatus(l.lessonNumber, settings.dailyMinutes, currentDay);
            const extra = getSession(l.lessonNumber, settings.dailyMinutes).extra.length;
            return (
              <li key={l.lessonNumber} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 sm:px-5 ${l.lessonNumber === currentDay ? 'bg-brand-soft' : ''}`}>
                <span className={`grid size-9 shrink-0 place-items-center rounded-md text-sm font-semibold ${st.done ? 'bg-ok-soft text-ok' : 'border border-line text-muted'}`}>{st.done ? <Check className="size-5" /> : dayInWeek(l.lessonNumber)}</span>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-semibold leading-snug">{kind === 'drill' ? cleanTitle(l) : DAY_KIND_LABEL[kind]}</p>
                  <p className="text-sm text-muted">{kind === 'drill' ? (st.answered > 0 && !st.done ? `${st.answered}/${st.total} câu` : `${st.total} câu chính`) : kind === 'exam' ? 'Một phần Nghe hoặc Đọc' : kind === 'fix' ? 'Làm lại câu từng sai' : 'Không bắt buộc học'}</p>
                </div>
                <div className="flex gap-1">
                  {extra > 0 && <Button size="sm" variant="quiet" onClick={() => setRunning({ mode: 'extra', lesson: l.lessonNumber })}>Luyện thêm</Button>}
                  {kind === 'drill' && <Button size="sm" variant="secondary" onClick={() => setRunning({ mode: 'core', lesson: l.lessonNumber })}>{st.done ? 'Học lại' : st.answered ? 'Học tiếp' : 'Học'}</Button>}
                  {kind === 'exam' && <Button size="sm" variant="secondary" onClick={() => onNavigate('exam')}>Chọn đề</Button>}
                  {kind === 'fix' && <Button size="sm" variant="secondary" onClick={() => setRunning({ mode: 'fix', lesson: l.lessonNumber })}>Chữa lỗi</Button>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <StageResources stage={stageOfWeek(week)} onNavigate={onNavigate} />
      {running && <SessionPlayer key={`${running.mode}-${running.lesson}`} lesson={DUOLINGO_LESSONS[running.lesson - 1]} mode={running.mode} onClose={() => setRunning(null)} />}
    </div>
  );
};
