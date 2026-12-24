import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DUOLINGO_LESSONS } from '../data/duolingoPath';
import { cleanTitle, cleanUnit, getSession, getStatus } from '../services/lessonStore';
import { DAY_KIND_LABEL, dayInWeek, getDayKind, weekOf } from '../services/weekPlan';
import { Button } from './ui';
import { SessionPlayer, type SessionMode } from './lesson/SessionPlayer';
import type { NavTab } from '../App';

const STAGES = [
  { from: 1, to: 8, title: 'Lấy lại gốc' },
  { from: 9, to: 20, title: 'Tăng tốc' },
  { from: 21, to: 32, title: 'Vào đề' },
  { from: 33, to: 36, title: 'Nước rút' },
];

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
        {STAGES.map((s) => (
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
      {running && <SessionPlayer key={`${running.mode}-${running.lesson}`} lesson={DUOLINGO_LESSONS[running.lesson - 1]} mode={running.mode} onClose={() => setRunning(null)} />}
    </div>
  );
};
