import React, { useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Cloud,
  Columns,
  LayoutDashboard,
  Lightbulb,
  Repeat,
  Settings,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { DashboardView } from './components/DashboardView';
import { ExamRoomView } from './components/ExamRoomView';
import { SrsView } from './components/SrsView';
import { GrammarVocabView } from './components/GrammarVocabView';
import { IdeaErrorView } from './components/IdeaErrorView';
import { WorkspaceView } from './components/WorkspaceView';
import { SettingsView } from './components/SettingsView';
import { SelectionTranslator } from './components/SelectionTranslator';
import { isDueToday } from './services/srs';
import { ExamSkill, ExamTier } from './types';

type NavTab = 'dashboard' | 'exam' | 'srs' | 'labs' | 'ideas' | 'workspace' | 'settings';

export interface ExamLaunchTarget {
  tier?: ExamTier;
  skill?: ExamSkill;
  lessonTitle?: string;
}

const MainShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [examLaunch, setExamLaunch] = useState<ExamLaunchTarget | null>(null);
  const { srsItems, syncStatus } = useApp();
  const dueCount = srsItems.filter(isDueToday).length;

  const navItems: { id: NavTab; label: string; shortLabel: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Lộ trình & Pomodoro', shortLabel: 'Lộ trình', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'exam', label: 'Phòng Thi', shortLabel: 'Phòng thi', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'srs', label: 'Ôn tập SRS', shortLabel: 'Ôn SRS', icon: <Repeat className="w-4 h-4" />, badge: dueCount },
    { id: 'labs', label: 'Grammar & Vocab', shortLabel: 'Ngữ pháp', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'ideas', label: 'Idea & Error Log', shortLabel: 'Ý tưởng', icon: <Lightbulb className="w-4 h-4" /> },
    { id: 'workspace', label: '4-Skills & Drive', shortLabel: '4 Kỹ năng', icon: <Columns className="w-4 h-4" /> },
    { id: 'settings', label: 'Cài đặt', shortLabel: 'Cài đặt', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center">
              6.5
            </div>
            <div>
              <div className="font-bold text-sm leading-tight">IELTS Mastery</div>
              <div className="text-[10px] text-slate-400">Logic Lab • 9 Months (36 Weeks)</div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === item.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium ${
                syncStatus === 'synced'
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : syncStatus === 'error'
                  ? 'bg-rose-500/15 text-rose-400'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
              }`}
            >
              <Cloud className="w-3.5 h-3.5" />
              {syncStatus === 'synced' ? 'Synced' : syncStatus === 'syncing' ? 'Syncing...' : 'Local'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            onNavigate={(t) => setActiveTab(t as NavTab)}
            onOpenExam={(target) => {
              setExamLaunch(target);
              setActiveTab('exam');
            }}
          />
        )}
        {activeTab === 'exam' && (
          <ExamRoomView
            launchTarget={examLaunch}
            onClearLaunch={() => setExamLaunch(null)}
          />
        )}
        {activeTab === 'srs' && <SrsView />}
        {activeTab === 'labs' && <GrammarVocabView />}
        {activeTab === 'ideas' && <IdeaErrorView />}
        {activeTab === 'workspace' && <WorkspaceView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Mobile Bottom Tab Bar (iPhone / iPad PWA) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md flex justify-between overflow-x-auto pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`relative flex flex-col items-center gap-0.5 px-1 py-1 rounded-xl text-[9.5px] font-semibold min-w-[48px] flex-1 ${
              activeTab === item.id ? 'text-indigo-500 dark:text-indigo-400' : 'text-slate-500'
            }`}
          >
            {item.icon}
            <span className="whitespace-nowrap">{item.shortLabel}</span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="absolute -top-0.5 right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Global AI Selection Translator */}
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
