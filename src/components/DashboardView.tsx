import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Compass,
  Flame,
  Lock,
  Play,
  Sparkles,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROADMAP_STAGES } from '../data/roadmapData';
import { DUOLINGO_LESSONS, DuolingoLessonNode, getDuolingoLesson } from '../data/duolingoPath';
import { downloadIcsFile, generateStudyIcs } from '../services/icsExport';
import { isDueToday } from '../services/srs';
import { DuolingoLessonRunner } from './DuolingoLessonRunner';
import { GuideModal } from './GuideModal';

export const DashboardView: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  const {
    progress,
    setStage,
    srsItems,
    settings,
    todayActiveSeconds,
    isStudyingActive,
  } = useApp();

  const [activeRunner, setActiveRunner] = useState<{
    lesson: DuolingoLessonNode;
    dayNumber: number;
    isCurrent: boolean;
  } | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [stageFilter, setStageFilter] = useState<0 | 1 | 2 | 3 | 4>(0);

  const visibleLessons = useMemo(
    () =>
      stageFilter === 0
        ? DUOLINGO_LESSONS
        : DUOLINGO_LESSONS.filter((l) => l.stage === stageFilter),
    [stageFilter]
  );

  const currentDay = progress.currentLessonDay || 1;
  const dueCount = useMemo(() => srsItems.filter(isDueToday).length, [srsItems]);

  const activeMinutesToday = Math.floor(todayActiveSeconds / 60);
  const activeSecsRem = todayActiveSeconds % 60;
  const dailyGoalPct = Math.min(100, Math.round((activeMinutesToday / 90) * 100));

  const currentLesson = getDuolingoLesson(currentDay);

  return (
    <div className="space-y-6">
      {/* Top Auto-Timer & Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Auto-Tracking 90m Goal */}
        <div className="md:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-400">
              <Clock className="w-4 h-4 text-emerald-400" />
              Tự động tính giờ học hôm nay
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                isStudyingActive
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-amber-500/15 text-amber-400'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isStudyingActive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {isStudyingActive ? 'Đang học' : 'Tạm dừng (idle)'}
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono">
              {activeMinutesToday}:{String(activeSecsRem).padStart(2, '0')}
            </span>
            <span className="text-sm text-slate-400">/ 90 phút mục tiêu</span>
          </div>

          <div className="mt-3 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${dailyGoalPct}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Không cần bấm giờ — app tự cộng thời gian khi bạn đọc/làm bài và tự dừng khi rời màn hình.
          </p>
        </div>

        {/* Right Quick Actions */}
        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-400" />
              Tiến độ lộ trình
            </div>
            <div className="text-2xl font-extrabold mt-2">Bài {currentDay}</div>
            <div className="text-[11px] text-slate-400">
              {progress.completedDays.length} buổi • {progress.totalMinutes}p tích lũy
            </div>
          </div>

          <div
            onClick={() => onNavigate('srs')}
            className="cursor-pointer rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between hover:border-indigo-500 transition"
          >
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-rose-400" />
              Ôn SRS 1-3-7-14-30
            </div>
            <div className="text-2xl font-extrabold mt-2">{dueCount} thẻ</div>
            <div className="text-[11px] text-indigo-400 font-semibold">Ôn ngay →</div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 flex flex-col justify-between">
            <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
              <Compass className="w-4 h-4" />
              Hướng dẫn Khối A
            </div>
            <button
              onClick={() => setShowGuide(true)}
              className="mt-3 w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
            >
              Xem cách học hiệu quả
            </button>
          </div>
        </div>
      </div>

      {/* Duolingo-Style Learning Path */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Bản đồ Học Tập Từng Bước (Kiểu Duolingo)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Học xong bài hiện tại mới mở khóa bài tiếp theo • Chưa xong hôm nay sẽ tự động giữ lại cho ngày mai
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                downloadIcsFile(
                  generateStudyIcs(settings.studyReminderTime, progress.startDate)
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition"
            >
              <Calendar className="w-3.5 h-3.5" />
              Lịch nhắc (.ics)
            </button>
            <button
              onClick={() =>
                setActiveRunner({
                  lesson: currentLesson,
                  dayNumber: currentDay,
                  isCurrent: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition"
            >
              <Play className="w-3.5 h-3.5" />
              Học tiếp Bài {currentDay}
            </button>
          </div>
        </div>

        {/* Stage Filter Pills */}
        <div className="flex gap-2 flex-wrap">
          {([
            { id: 0, label: `Tất cả (${DUOLINGO_LESSONS.length} Lesson)` },
            { id: 1, label: 'GĐ 1: Nền tảng' },
            { id: 2, label: 'GĐ 2: Tăng tốc' },
            { id: 3, label: 'GĐ 3: Chuyên sâu' },
            { id: 4, label: 'GĐ 4: Về đích' },
          ] as const).map((s) => (
            <button
              key={s.id}
              onClick={() => setStageFilter(s.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                stageFilter === s.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Winding Path Nodes */}
        <div className="max-w-xl mx-auto py-4 space-y-4">
          {visibleLessons.map((node, index) => {
            const isCompleted = node.lessonNumber < currentDay;
            const isCurrent = node.lessonNumber === currentDay;
            const isLocked = node.lessonNumber > currentDay;
            const totalEx = node.sections.reduce((acc, s) => acc + s.exercises.length, 0);
            // Winding offset: center -> right -> center -> left
            const offsets = ['translate-x-0', 'translate-x-8 sm:translate-x-12', 'translate-x-0', '-translate-x-8 sm:-translate-x-12'];
            const offsetClass = offsets[index % 4];
            const showUnitHeader =
              index === 0 || visibleLessons[index - 1].unitTitle !== node.unitTitle;

            return (
              <React.Fragment key={node.lessonNumber}>
                {showUnitHeader && (
                  <div className="mt-4 mb-2 px-4 py-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold uppercase text-indigo-400">
                        Giai đoạn {node.stage}
                      </div>
                      <div className="text-sm font-bold">{node.unitTitle}</div>
                    </div>
                    <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 text-emerald-400 font-semibold shrink-0">
                      5 Sections
                    </span>
                  </div>
                )}

                <div className={`flex flex-col items-center ${offsetClass} transition-transform`}>
                  {isCurrent && (
                    <div className="mb-1.5 px-3 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold uppercase tracking-wider animate-bounce shadow">
                      Học ngay
                    </div>
                  )}

                  <button
                    onClick={() =>
                      setActiveRunner({
                        lesson: node,
                        dayNumber: node.lessonNumber,
                        isCurrent,
                      })
                    }
                    className={`w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center shadow-lg transition transform hover:scale-105 ${
                      isCompleted
                        ? 'bg-emerald-600 border-emerald-400 text-white'
                        : isCurrent
                        ? 'bg-indigo-600 border-emerald-400 text-white ring-4 ring-emerald-500/30'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-7 h-7 stroke-[3]" />
                    ) : isCurrent ? (
                      <Play className="w-7 h-7 fill-current ml-0.5" />
                    ) : (
                      <Lock className="w-6 h-6" />
                    )}
                    <span className="text-[10px] font-bold mt-0.5">
                      Lesson {String(node.lessonNumber).padStart(2, '0')}
                    </span>
                  </button>

                  <div className="mt-1.5 text-center max-w-[260px]">
                    <div className={`text-xs font-bold ${isLocked ? 'text-slate-500' : 'text-slate-200'}`}>
                      {node.title}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      5 Sections • {totalEx} câu sẵn + AI mở rộng • {node.sourceBook}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* 4 Stages Overview */}
      <div>
        <h3 className="text-sm font-bold text-slate-400 uppercase mb-3">
          Lộ trình tổng thể 4 Giai đoạn (10 Tháng)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {ROADMAP_STAGES.map((st) => {
            const isCurrent = st.stage === progress.currentStage;
            return (
              <div
                key={st.stage}
                onClick={() => setStage(st.stage)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  isCurrent
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-indigo-400">{st.weeks}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-semibold">
                    {st.targetBand}
                  </span>
                </div>
                <h4 className="font-bold text-sm mt-1.5">{st.title}</h4>
              </div>
            );
          })}
        </div>
      </div>

      {activeRunner && (
        <DuolingoLessonRunner
          lesson={activeRunner.lesson}
          dayNumber={activeRunner.dayNumber}
          isCurrentActiveDay={activeRunner.isCurrent}
          onClose={() => setActiveRunner(null)}
        />
      )}

      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}
    </div>
  );
};
