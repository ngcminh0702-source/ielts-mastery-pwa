import React, { lazy, Suspense, useEffect, useState } from 'react';
import { BookOpen, CalendarDays, ClipboardCheck, Headphones, Layers, Settings, Sun, TrendingUp } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { SelectionTranslator } from './components/SelectionTranslator';
import { getTodayISO, isDueToday } from './services/srs';
import { setCompleted } from './services/lessonStore';
import { markTask, readLog } from './services/studyLog';
import { examDoneToday } from './services/today';
import { getDayKind } from './services/weekPlan';
import { useListeningPacks } from './services/packStore';
import { TodayView } from './components/TodayView';
import { VocabView } from './components/VocabView';
import { ListeningView } from './components/ListeningView';

const ExamsView = lazy(() => import('./components/ExamsView').then((m) => ({ default: m.ExamsView })));
const LibraryView = lazy(() => import('./components/LibraryView').then((m) => ({ default: m.LibraryView })));
const SettingsView = lazy(() => import('./components/SettingsView').then((m) => ({ default: m.SettingsView })));
const RoadmapView = lazy(() => import('./components/RoadmapView').then((m) => ({ default: m.RoadmapView })));
const ProgressView = lazy(() => import('./components/ProgressView').then((m) => ({ default: m.ProgressView })));

const TABS = ['today', 'listen', 'vocab', 'exam', 'library', 'progress', 'roadmap', 'settings'] as const;
export type NavTab = (typeof TABS)[number];

const NAV: { id: NavTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'roadmap', label: 'Plan', icon: CalendarDays },
  { id: 'listen', label: 'Listening', icon: Headphones },
  { id: 'vocab', label: 'Vocabulary', icon: Layers },
  { id: 'exam', label: 'Tests', icon: ClipboardCheck },
  { id: 'library', label: 'Library', icon: BookOpen },
];

const readHash = (): NavTab => {
  const h = window.location.hash.slice(1);
  return (TABS as readonly string[]).includes(h) ? (h as NavTab) : 'today';
};

/** Ngày làm đề: nộp một đề Nghe hoặc Đọc là xong bài hôm đó, đang mở trang nào cũng tính. */
function useExamDay() {
  const { progress, examHistory, completeCurrentLessonDay } = useApp();
  const { exams, ready } = useListeningPacks();
  const current = progress.currentLessonDay || 1;
  useEffect(() => {
    // Chưa đọc xong danh sách gói thì chưa biết hôm nay cần cả đề hay một phần, tính sớm là nhảy bài oan.
    if (!ready) return;
    const today = getTodayISO();
    // Bài liền trước cũng vừa xong hôm nay thì để đề này cho hôm sau.
    if (getDayKind(current) !== 'exam' || readLog()[today]?.lessons.includes(current - 1) || !examDoneToday(examHistory, today, current, exams.length > 0)) return;
    setCompleted(current);
    markTask('lesson', current);
    completeCurrentLessonDay(0);
  }, [examHistory, current, exams.length, ready]);
}

const MainShell: React.FC = () => {
  const [tab, setTab] = useState<NavTab>(readHash);
  const { srsItems, syncStatus, storageFull } = useApp();
  useExamDay();
  const due = srsItems.filter(isDueToday).length;

  useEffect(() => {
    const onHash = () => setTab(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [tab]);
  const go = (t: NavTab) => { window.location.hash = t; };

  const iconButton = (id: NavTab, label: string, Icon: React.FC<{ className?: string }>) => (
    <button type="button" onClick={() => go(id)} aria-label={label} title={label} aria-current={tab === id ? 'page' : undefined} className={`grid size-11 place-items-center rounded-lg ${tab === id ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-brand-soft'}`}><Icon className="size-5" /></button>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4">
          <button type="button" onClick={() => go('today')} className="text-lg font-bold">IELTS Mastery</button>
          <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <button key={n.id} type="button" onClick={() => go(n.id)} aria-current={tab === n.id ? 'page' : undefined} className={`min-h-11 whitespace-nowrap rounded-lg px-3 text-sm font-semibold ${tab === n.id ? 'bg-brand-soft text-brand' : 'text-muted hover:text-ink'}`}>
                {n.label}{n.id === 'vocab' && due > 0 && <span className="ml-1.5 rounded bg-marker px-1.5 py-0.5 text-xs text-marker-ink tabular-nums">{due}</span>}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center md:ml-0">
            {syncStatus === 'error' && <button type="button" onClick={() => go('settings')} className="mr-1 min-h-11 rounded-lg px-2 text-sm font-medium text-pen">Sync error</button>}
            {iconButton('progress', 'Progress', TrendingUp)}
            {iconButton('settings', 'Settings', Settings)}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-3 py-5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-4 sm:py-8 md:pb-12">
        {storageFull && <p role="alert" className="mb-4 rounded-lg bg-pen-soft px-4 py-3 text-pen">Trình duyệt hết chỗ nên chưa lưu được phần vừa học. Vào Settings tải bản sao lưu, rồi xóa bớt dữ liệu trang web khác.</p>}
        <Suspense fallback={<p className="py-10 text-center text-muted">Loading…</p>}>
          {tab === 'today' && <TodayView onNavigate={go} />}
          {tab === 'listen' && <ListeningView />}
          {tab === 'vocab' && <VocabView onNavigate={go} />}
          {tab === 'exam' && <ExamsView />}
          {tab === 'library' && <LibraryView />}
          {tab === 'progress' && <ProgressView onNavigate={go} />}
          {tab === 'roadmap' && <RoadmapView onNavigate={go} />}
          {tab === 'settings' && <SettingsView />}
        </Suspense>
      </main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        {NAV.map((n) => (
          <button key={n.id} type="button" onClick={() => go(n.id)} aria-current={tab === n.id ? 'page' : undefined} className={`relative flex min-h-15 flex-1 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium ${tab === n.id ? 'text-brand' : 'text-muted'}`}>
            <n.icon className="size-5" />{n.label}
            {n.id === 'vocab' && due > 0 && <span className="absolute right-[calc(50%-1.5rem)] top-1.5 size-2.5 rounded-full bg-pen"><span className="sr-only">{due} words to review</span></span>}
          </button>
        ))}
      </nav>
      <SelectionTranslator />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}

export default App;
