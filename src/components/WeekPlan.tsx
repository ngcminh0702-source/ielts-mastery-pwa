import React from 'react';
import { Check } from 'lucide-react';
import type { DayPlan } from '../services/dayPlan';
import { DAY_KIND_LABEL, dayInWeek } from '../services/weekPlan';

/** Sáu ngày học của một tuần, mỗi ngày ghi đủ việc phải làm. */
export const WeekPlan: React.FC<{ days: DayPlan[]; current: number; isDone: (lesson: number) => boolean; actions?: (day: DayPlan) => React.ReactNode }> = ({ days, current, isDone, actions }) => (
  <ol className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
    {days.map((d) => {
      const done = isDone(d.lesson);
      const total = d.tasks.reduce((a, t) => a + t.minutes, 0);
      return (
        <li key={d.lesson} className={`px-4 py-4 sm:px-5 ${d.lesson === current ? 'bg-brand-soft' : ''}`}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className={`grid size-9 shrink-0 place-items-center rounded-md text-sm font-semibold ${done ? 'bg-ok-soft text-ok' : 'border border-line bg-surface text-muted'}`}>{done ? <Check className="size-5" /> : dayInWeek(d.lesson)}</span>
            <p className="min-w-0 flex-1 basis-40 font-semibold">{d.lesson === current ? 'Today' : `Day ${dayInWeek(d.lesson)}`}{d.kind === 'rest' ? ', rest' : `, ${DAY_KIND_LABEL[d.kind].toLowerCase()}`}</p>
            {total > 0 && <span className="text-sm text-muted tabular-nums">{total} min{d.extraMinutes ? ` + ${d.extraMinutes} extra listening` : ''}</span>}
          </div>
          {d.kind === 'rest' ? <p className="mt-1 text-sm text-muted sm:pl-13">Review a few words if you like.</p> : (
            <ul className="mt-2 space-y-1.5 text-sm sm:pl-13">
              {d.tasks.map((t) => <li key={t.id} className="flex gap-3"><span className="w-7 shrink-0 text-right text-muted tabular-nums">{t.minutes}'</span><span className="min-w-0"><span className="font-medium">{t.title}</span>{t.detail && <span className="text-muted">. {t.detail}</span>}</span></li>)}
              {d.extra && <li className="flex gap-3"><span className="w-7 shrink-0 text-right text-muted tabular-nums">{d.extraMinutes}'</span><span className="min-w-0"><span className="font-medium">{d.extra.kind === 'again' ? 'Listen again' : 'Extra listening'}: {d.extra.item.title}</span></span></li>}
            </ul>
          )}
          {actions && <div className="mt-2 flex flex-wrap gap-1 sm:pl-13">{actions(d)}</div>}
        </li>
      );
    })}
  </ol>
);
