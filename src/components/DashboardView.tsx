import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Compass,
  Flame,
  Play,
  Sparkles,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROADMAP_STAGES } from '../data/roadmapData';
import { DUOLINGO_LESSONS, DuolingoLessonNode, getDuolingoLesson } from '../data/duolingoPath';
import { getLessonRoleBadge, getWeeklyFormulaForWeek } from '../data/weeklyFormula';
import { downloadIcsFile, generateStudyIcs } from '../services/icsExport';
import { isDueToday } from '../services/srs';
import { DuolingoLessonRunner } from './DuolingoLessonRunner';
import { GuideModal } from './GuideModal';

import { ExamSkill, ExamTier } from '../types';

export const DashboardView: React.FC<{
  onNavigate: (tab: string) => void;
  onOpenExam?: (target: { tier?: ExamTier; skill?: ExamSkill; lessonTitle?: string }) => void;
}> = ({ onNavigate, onOpenExam }) => {
  const {
    progress,
    setStage,
    srsItems,
    examHistory,
    settings,
    todayActiveSeconds,
    isStudyingActive,
  } = useApp();

  const examsLast7Days = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 7);
    const iso = cutoff.toISOString().slice(0, 10);
    return examHistory.filter((e) => e.date >= iso).length;
  }, [examHistory]);

  const [activeRunner, setActiveRunner] = useState<{
    lesson: DuolingoLessonNode;
    dayNumber: number;
    isCurrent: boolean;
  } | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [stageFilter, setStageFilter] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [showRoadmapOverview, setShowRoadmapOverview] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const getLessonStats = (lessonNumber: number, totalEx: number) => {
    void refreshTick;
    let answered = 0;
    let done100 = localStorage.getItem(`ielts_lesson_completed_v1_${lessonNumber}`) === 'true';
    try {
      const raw = localStorage.getItem(`ielts_lesson_resume_v1_${lessonNumber}`);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          answeredTotal?: number;
          answeredMap?: Record<string, boolean>;
        };
        if (parsed.answeredMap) answered = Object.keys(parsed.answeredMap).length;
        else if (typeof parsed.answeredTotal === 'number') answered = parsed.answeredTotal;
      }
    } catch {
      // ignore
    }
    if (totalEx > 0 && answered >= totalEx) done100 = true;
    const pct = totalEx > 0 ? Math.min(100, Math.round((answered / totalEx) * 100)) : done100 ? 100 : 0;
    return { answered, pct, done100 };
  };

  const totalCompleted100 = useMemo(() => {
    void refreshTick;
    return DUOLINGO_LESSONS.filter((l) => {
      const totalEx = l.sections.reduce((acc, s) => acc + s.exercises.length, 0);
      return getLessonStats(l.lessonNumber, totalEx).done100 || l.lessonNumber < (progress.currentLessonDay || 1);
    }).length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTick, progress.currentLessonDay]);

  const currentDay = progress.currentLessonDay || 1;
  const currentLesson = getDuolingoLesson(currentDay);

  // Track which unitTitle accordions are open; default only the unit containing currentDay
  const [openUnits, setOpenUnits] = useState<Record<string, boolean>>(() => ({
    [currentLesson.unitTitle]: true,
  }));

  const visibleLessons = useMemo(
    () =>
      stageFilter === 0
        ? DUOLINGO_LESSONS
        : DUOLINGO_LESSONS.filter((l) => l.stage === stageFilter),
    [stageFilter]
  );

  // Group lessons by unitTitle while preserving order
  const groupedUnits = useMemo(() => {
    const groups: { unitTitle: string; stage: number; lessons: DuolingoLessonNode[] }[] = [];
    for (const lesson of visibleLessons) {
      const last = groups[groups.length - 1];
      if (last && last.unitTitle === lesson.unitTitle) {
        last.lessons.push(lesson);
      } else {
        groups.push({
          unitTitle: lesson.unitTitle,
          stage: lesson.stage,
          lessons: [lesson],
        });
      }
    }
    return groups;
  }, [visibleLessons]);

  const toggleUnit = (unitTitle: string) => {
    setOpenUnits((prev) => ({ ...prev, [unitTitle]: !prev[unitTitle] }));
  };

  const collapseAll = () => setOpenUnits({});

  const dueCount = useMemo(() => srsItems.filter(isDueToday).length, [srsItems]);
  const activeMinutesToday = Math.floor(todayActiveSeconds / 60);
  const activeSecsRem = todayActiveSeconds % 60;
  const dailyGoalPct = Math.min(100, Math.round((activeMinutesToday / 90) * 100));

  return (
    <div className="space-y-4">
      {/* Compact Top Bar: Timer + Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Auto-Tracking 90m Goal */}
        <div className="md:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              Giờ học hôm nay
            </div>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                isStudyingActive
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-amber-500/15 text-amber-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isStudyingActive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {isStudyingActive ? 'Đang học' : 'Tạm dừng'}
            </span>
          </div>

          <div className="mt-2 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-extrabold font-mono">
                {activeMinutesToday}:{String(activeSecsRem).padStart(2, '0')}
              </span>
              <span className="text-xs text-slate-400 ml-1.5">/ 90p</span>
            </div>
            <span className="text-xs font-bold text-emerald-400">{dailyGoalPct}%</span>
          </div>

          <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${dailyGoalPct}%` }}
            />
          </div>
        </div>

        {/* Right Quick Actions */}
        <div className="md:col-span-7 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-col justify-between">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Tiến độ
            </div>
            <div className="text-xl font-extrabold mt-1">Bài {currentDay}</div>
            <div className="text-[10px] text-slate-400 truncate">
              {progress.completedDays.length} buổi • {progress.totalMinutes}p
            </div>
          </div>

          <div
            onClick={() => onNavigate('srs')}
            className="cursor-pointer rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-col justify-between hover:border-indigo-500 transition"
          >
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-rose-400" />
              Ôn SRS
            </div>
            <div className="text-xl font-extrabold mt-1">{dueCount} thẻ</div>
            <div className="text-[10px] text-indigo-400 font-semibold">Ôn ngay →</div>
          </div>

          <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 flex flex-col justify-between">
            <div className="text-[11px] font-bold text-indigo-300 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" />
              Khối A
            </div>
            <button
              onClick={() => setShowGuide(true)}
              className="mt-2 w-full py-1.5 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition"
            >
              Cách học
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Learning Path */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-base font-extrabold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Lộ trình Học Tập ({DUOLINGO_LESSONS.length} Bài)
            </h2>
            <p className="text-[11px] text-slate-400">
              Bấm vào từng Tuần để mở ra hoặc thu gọn
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={collapseAll}
              className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-700 transition"
            >
              Thu gọn tất cả
            </button>
            <button
              onClick={() =>
                downloadIcsFile(
                  generateStudyIcs(settings.studyReminderTime, progress.startDate)
                )
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition"
            >
              <Calendar className="w-3.5 h-3.5" />
              .ics
            </button>
            <button
              onClick={() => onNavigate('exam')}
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white transition"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Phòng Thi ({examsLast7Days} tuần này)
            </button>
            <button
              onClick={() =>
                setActiveRunner({
                  lesson: currentLesson,
                  dayNumber: currentDay,
                  isCurrent: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition"
            >
              <Play className="w-3.5 h-3.5" />
              Học tiếp Bài {currentDay}
            </button>
          </div>
        </div>

        {/* Stage Filter Pills */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex gap-1.5 flex-wrap">
            {([
              { id: 0, label: `Tất cả (${DUOLINGO_LESSONS.length})` },
              { id: 1, label: 'GĐ 1: Nền tảng' },
              { id: 2, label: 'GĐ 2: Tăng tốc' },
              { id: 3, label: 'GĐ 3: Chuyên sâu' },
              { id: 4, label: 'GĐ 4: Về đích' },
            ] as const).map((s) => (
              <button
                key={s.id}
                onClick={() => setStageFilter(s.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  stageFilter === s.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowChecklist((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25 transition"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            Bảng hoàn thành ({totalCompleted100}/{DUOLINGO_LESSONS.length})
          </button>
        </div>

        {/* Collapsible 100% Completion Checklist Board */}
        {showChecklist && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2 text-[11px]">
              <span className="font-bold text-slate-500 dark:text-slate-300">
                Bảng đánh dấu tất cả bài học (bấm để mở bài bất kỳ)
              </span>
              <div className="flex items-center gap-3 text-[10px]">
                <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> 100%
                </span>
                <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
                  <span className="w-2.5 h-2.5 rounded bg-amber-500" /> Đang làm
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <span className="w-2.5 h-2.5 rounded bg-slate-300 dark:bg-slate-700" /> Chưa làm
                </span>
              </div>
            </div>
            <div className="grid grid-cols-7 sm:grid-cols-10 md:grid-cols-14 gap-1.5">
              {DUOLINGO_LESSONS.map((l) => {
                const totalEx = l.sections.reduce((acc, s) => acc + s.exercises.length, 0);
                const stats = getLessonStats(l.lessonNumber, totalEx);
                const done = stats.done100 || l.lessonNumber < currentDay;
                const inProgress = !done && stats.answered > 0;
                return (
                  <button
                    key={l.lessonNumber}
                    title={`Lesson ${l.lessonNumber}: ${l.title} (${done ? '100%' : `${stats.answered}/${totalEx}`})`}
                    onClick={() =>
                      setActiveRunner({
                        lesson: l,
                        dayNumber: l.lessonNumber,
                        isCurrent: l.lessonNumber === currentDay,
                      })
                    }
                    className={`h-8 rounded-lg text-[11px] font-bold flex items-center justify-center transition hover:scale-105 ${
                      done
                        ? 'bg-emerald-600 text-white'
                        : inProgress
                        ? 'bg-amber-500/25 border border-amber-500/60 text-amber-600 dark:text-amber-300'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {done ? '✓' : String(l.lessonNumber).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Accordion Units */}
        <div className="space-y-2.5">
          {groupedUnits.map((unit) => {
            const isOpen = !!openUnits[unit.unitTitle];
            const firstLessonNum = unit.lessons[0]?.lessonNumber || 1;
            const weekNumber = Math.ceil(firstLessonNum / 7);
            const weekFormula = getWeeklyFormulaForWeek(weekNumber);
            const completedInUnit = unit.lessons.filter(
              (l) => l.lessonNumber < currentDay
            ).length;
            const hasCurrent = unit.lessons.some(
              (l) => l.lessonNumber === currentDay
            );
            const allCompleted =
              unit.lessons.length > 0 && completedInUnit === unit.lessons.length;

            return (
              <div
                key={unit.unitTitle}
                className={`rounded-xl border transition ${
                  hasCurrent
                    ? 'border-indigo-500/50 bg-indigo-500/5'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                }`}
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleUnit(unit.unitTitle)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-100/60 dark:hover:bg-slate-800/40 rounded-xl transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold uppercase text-indigo-400">
                          GĐ {unit.stage}
                        </span>
                        <span
                          title={weekFormula.label}
                          className={`px-1.5 py-0.2 rounded-full border text-[9.5px] font-bold ${weekFormula.badgeClass}`}
                        >
                          {weekFormula.formula} • Tầng {weekFormula.tier} ({weekFormula.bandRange})
                        </span>
                        {hasCurrent && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                            Đang học
                          </span>
                        )}
                        {allCompleted && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-600/20 text-emerald-400 text-[10px] font-bold">
                            Hoàn thành
                          </span>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm font-bold truncate">
                        {unit.unitTitle}
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold shrink-0">
                    {completedInUnit}/{unit.lessons.length} bài
                  </span>
                </button>

                {/* Accordion Body: Compact Grid of Lessons */}
                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-slate-200/70 dark:border-slate-800/70">
                    {unit.lessons.map((node) => {
                      const totalEx = node.sections.reduce(
                        (acc, s) => acc + s.exercises.length,
                        0
                      );
                      const stats = getLessonStats(node.lessonNumber, totalEx);
                      const isCompleted = stats.done100 || node.lessonNumber < currentDay;
                      const isCurrent = node.lessonNumber === currentDay;
                      const isInProgress = !isCompleted && stats.answered > 0;

                      const weekNum = Math.ceil(node.lessonNumber / 7);
                      const roleBadge = getLessonRoleBadge(node.lessonNumber, weekNum);
                      const weekMeta = getWeeklyFormulaForWeek(weekNum);
                      const isExamLesson =
                        roleBadge.label !== 'Drill' && roleBadge.label !== 'Error Log';
                      const isErrorLogLesson = roleBadge.label === 'Error Log';

                      const handleLessonClick = () => {
                        if (isErrorLogLesson) {
                          onNavigate('ideas');
                          return;
                        }
                        if (isExamLesson && onOpenExam) {
                          const preferredSkill: ExamSkill =
                            roleBadge.label === 'Đề W+S'
                              ? 'Writing'
                              : roleBadge.label === 'Đề L+R'
                              ? 'Reading'
                              : 'Listening';
                          onOpenExam({
                            tier: weekMeta.tier,
                            skill: preferredSkill,
                            lessonTitle: `Lesson ${String(node.lessonNumber).padStart(2, '0')} (${roleBadge.label}) — ${node.title.replace(/^LESSON \d+:\s*/i, '')}`,
                          });
                          return;
                        }
                        setActiveRunner({
                          lesson: node,
                          dayNumber: node.lessonNumber,
                          isCurrent,
                        });
                      };

                      return (
                        <button
                          key={node.lessonNumber}
                          onClick={handleLessonClick}
                          className={`p-2.5 rounded-xl border text-left flex items-center gap-3 transition hover:scale-[1.01] ${
                            isCompleted
                              ? 'border-emerald-500/40 bg-emerald-500/10'
                              : isInProgress
                              ? 'border-amber-500/40 bg-amber-500/10'
                              : isCurrent
                              ? 'border-emerald-400 bg-indigo-600/15 ring-1 ring-emerald-400/50'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400/60'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-[11px] font-extrabold ${
                              isCompleted
                                ? 'bg-emerald-600 text-white'
                                : isInProgress
                                ? 'bg-amber-500 text-slate-950'
                                : isCurrent
                                ? 'bg-indigo-600 text-white'
                                : 'bg-indigo-500/15 text-indigo-500 dark:text-indigo-300'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="w-5 h-5 stroke-[3]" />
                            ) : isInProgress ? (
                              `${stats.pct}%`
                            ) : (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-[10px] font-bold uppercase text-indigo-400 shrink-0">
                                  Lesson {String(node.lessonNumber).padStart(2, '0')}
                                </span>
                                <span
                                  className={`px-1.5 py-0.2 rounded text-[9px] font-bold shrink-0 ${
                                    getLessonRoleBadge(node.lessonNumber, Math.ceil(node.lessonNumber / 7)).className
                                  }`}
                                >
                                  {getLessonRoleBadge(node.lessonNumber, Math.ceil(node.lessonNumber / 7)).label}
                                </span>
                              </div>
                              <span
                                className={`text-[10px] font-semibold ${
                                  isCompleted
                                    ? 'text-emerald-500'
                                    : isInProgress
                                    ? 'text-amber-500'
                                    : 'text-slate-400'
                                }`}
                              >
                                {isCompleted
                                  ? '100% ✓'
                                  : isExamLesson
                                  ? 'Vào Phòng Thi →'
                                  : isErrorLogLesson
                                  ? 'Mở Error Log →'
                                  : isInProgress
                                  ? `${stats.answered}/${totalEx} câu`
                                  : `${totalEx} câu`}
                              </span>
                            </div>
                            <div className="text-xs font-bold truncate">
                              {node.title.replace(/^LESSON \d+:\s*/i, '')}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Collapsible 4 Stages Overview */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setShowRoadmapOverview((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-2xl transition"
        >
          <div className="flex items-center gap-2">
            {showRoadmapOverview ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
            <span className="text-xs font-bold text-slate-400 uppercase">
              Tổng quan 4 Giai đoạn (10 Tháng)
            </span>
          </div>
          <span className="text-[11px] font-semibold text-indigo-400">
            Đang ở GĐ {progress.currentStage}
          </span>
        </button>

        {showRoadmapOverview && (
          <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {ROADMAP_STAGES.map((st) => {
              const isCurrent = st.stage === progress.currentStage;
              return (
                <div
                  key={st.stage}
                  onClick={() => setStage(st.stage)}
                  className={`cursor-pointer rounded-xl border p-3 transition ${
                    isCurrent
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-indigo-400">{st.weeks}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-semibold">
                      {st.targetBand}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs mt-1">{st.title}</h4>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {activeRunner && (
        <DuolingoLessonRunner
          lesson={activeRunner.lesson}
          dayNumber={activeRunner.dayNumber}
          isCurrentActiveDay={activeRunner.isCurrent}
          onClose={() => {
            setActiveRunner(null);
            setRefreshTick((t) => t + 1);
          }}
        />
      )}

      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}
    </div>
  );
};
