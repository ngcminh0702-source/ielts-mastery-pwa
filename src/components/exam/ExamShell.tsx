import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const formatClock = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Khung toàn màn hình cho mọi loại đề: nút thoát, tên đề, đồng hồ. */
export const ExamShell: React.FC<{ title: string; clock?: string; clockAlert?: boolean; onClose: () => void; tools?: React.ReactNode; children: React.ReactNode }> = ({ title, clock, clockAlert, onClose, tools, children }) => {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
  return (
    <div role="dialog" data-studying={clock ? '' : undefined} aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex flex-col bg-paper text-ink">
      <header className="shrink-0 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
        <div className="flex h-14 items-center gap-2 px-2 sm:px-4">
          <button type="button" onClick={onClose} aria-label="Close test" className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-brand-soft"><X className="size-5" /></button>
          <h1 className="min-w-0 flex-1 truncate font-semibold">{title}</h1>
          {tools}
          {clock && <span role="timer" className={`shrink-0 rounded-lg px-2.5 py-1 font-semibold tabular-nums ${clockAlert ? 'bg-pen-soft text-pen' : 'bg-brand-soft text-brand'}`}>{clock}</span>}
        </div>
      </header>
      {children}
    </div>
  );
};

/** Đếm giây khi đang làm bài. */
export function useSeconds(running: boolean, initial = 0): number {
  const [sec, setSec] = React.useState(initial);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);
  return sec;
}
