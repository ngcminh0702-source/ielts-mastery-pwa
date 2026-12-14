import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Flame,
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
}> = ({ onNavigate }) => {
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
  const [showRoadmapOverview, setShowRoadmapOverview] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const currentDay = progress.currentLessonDay || 1;
  const currentLesson = getDuolingoLesson(currentDay);
  const currentWeekNumber = Math.ceil(currentDay / 7);

  // Selected Stage (1..4) and Selected Week (1..36)
  const [selectedStage, setSelectedStage] = useState<1 | 2 | 3 | 4>(currentLesson.stage);
  const [selectedWeek, setSelectedWeek] = useState<number>(currentWeekNumber);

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

  const isLessonCompleted = (lesson: DuolingoLessonNode) => {
    const totalEx = lesson.sections.reduce((acc, s) => acc + s.exercises.length, 0);
    return getLessonStats(lesson.lessonNumber, totalEx).done100 || lesson.lessonNumber < currentDay;
  };

  // Group all 252 lessons into Weeks 1..36
  const allWeeks = useMemo(() => {
    const map = new Map<
      number,
      { weekNumber: number; stage: 1 | 2 | 3 | 4; unitTitle: string; sourceBook: string; lessons: DuolingoLessonNode[] }
    >();
    for (const lesson of DUOLINGO_LESSONS) {
      const wn = Math.ceil(lesson.lessonNumber / 7);
      const existing = map.get(wn);
      if (existing) {
        existing.lessons.push(lesson);
      } else {
        map.set(wn, {
          weekNumber: wn,
          stage: lesson.stage,
          unitTitle: lesson.unitTitle,
          sourceBook: lesson.sourceBook,
          lessons: [lesson],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.weekNumber - b.weekNumber);
  }, []);

  const totalCompleted100 = useMemo(() => {
    void refreshTick;
    return DUOLINGO_LESSONS.filter((l) => isLessonCompleted(l)).length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTick, currentDay]);

  const stageWeeks = useMemo(
    () => allWeeks.filter((w) => w.stage === selectedStage),
    [allWeeks, selectedStage]
  );

  const activeWeekObj = useMemo(() => {
    return stageWeeks.find((w) => w.weekNumber === selectedWeek) || stageWeeks[0] || allWeeks[0];
  }, [stageWeeks, selectedWeek, allWeeks]);

  const handleSelectStage = (st: 1 | 2 | 3 | 4) => {
    setSelectedStage(st);
    const weeksOfStage = allWeeks.filter((w) => w.stage === st);
    if (weeksOfStage.length > 0 && !weeksOfStage.some((w) => w.weekNumber === selectedWeek)) {
      const hasCurrent = weeksOfStage.find((w) => w.weekNumber === currentWeekNumber);
      setSelectedWeek(hasCurrent ? hasCurrent.weekNumber : weeksOfStage[0].weekNumber);
    }
  };

  const dueCount = useMemo(() => srsItems.filter(isDueToday).length, [srsItems]);
  const activeMinutesToday = Math.floor(todayActiveSeconds / 60);
  const activeSecsRem = todayActiveSeconds % 60;
  const dailyGoalPct = Math.min(100, Math.round((activeMinutesToday / 90) * 100));

  const openLessonDirectly = (node: DuolingoLessonNode) => {
    setActiveRunner({
      lesson: node,
      dayNumber: node.lessonNumber,
      isCurrent: node.lessonNumber === currentDay,
    });
  };

  return (
    <div className="space-y-4">
      {/* Compact Top Bar: Today Timer + Progress + Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5 text-emerald-500" />
              Giờ học hôm nay
            </div>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                isStudyingActive
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isStudyingActive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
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
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{dailyGoalPct}%</span>
          </div>

          <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${dailyGoalPct}%` }}
            />
          </div>
        </div>

        <div className="md:col-span-7 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-col justify-between shadow-sm">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              Đã hoàn thành
            </div>
            <div className="text-xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">
              {totalCompleted100}/{DUOLINGO_LESSONS.length}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              Hiện tại: Bài {currentDay} • {progress.totalMinutes}p
            </div>
          </div>

          <div
            onClick={() => onNavigate('srs')}
            className="cursor-pointer rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-col justify-between hover:border-indigo-500 transition shadow-sm"
          >
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-rose-500" />
              Ôn SRS
            </div>
            <div className="text-xl font-extrabold mt-1">{dueCount} thẻ</div>
            <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">Ôn ngay →</div>
          </div>

          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 p-3.5 flex flex-col justify-between shadow-sm">
            <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" />
              Khối A
            </div>
            <button
              onClick={() => openLessonDirectly(currentLesson)}
              className="mt-2 w-full py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition shadow-sm"
            >
              Học Bài {currentDay} →
            </button>
          </div>
        </div>
      </div>

      {/* Scientific Compact Learning Path: Stage -> Week -> 7 Lessons */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-sm">
        {/* Header Row */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-base font-extrabold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Lộ trình 9 Tháng (36 Tuần • {DUOLINGO_LESSONS.length} Bài)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chọn <b>Giai đoạn → Tuần → Bài học</b> để học lý thuyết &amp; trả lời trực tiếp ngay trong bài.
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setShowGuide(true)}
              className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
            >
              Hướng dẫn
            </button>
            <button
              onClick={() =>
                downloadIcsFile(
                  generateStudyIcs(settings.studyReminderTime, progress.startDate)
                )
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-200 transition"
            >
              <Calendar className="w-3.5 h-3.5" />
              Lịch .ics
            </button>
            <button
              onClick={() => setShowChecklist((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-500/25 transition"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              Bảng 252 bài
            </button>
          </div>
        </div>

        {/* Step 1: 4 Stage Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {([
            { id: 1 as const, label: 'GĐ 1: Vá gốc', sub: 'Tuần 1–8 • B1→5.0' },
            { id: 2 as const, label: 'GĐ 2: Tăng tốc', sub: 'Tuần 9–20 • 5.0→6.0' },
            { id: 3 as const, label: 'GĐ 3: Chuyên sâu', sub: 'Tuần 21–28 • 6.0→6.5' },
            { id: 4 as const, label: 'GĐ 4: Về đích', sub: 'Tuần 29–36 • 6.5+' },
          ]).map((st) => {
            const stageLessons = DUOLINGO_LESSONS.filter((l) => l.stage === st.id);
            const doneCount = stageLessons.filter((l) => isLessonCompleted(l)).length;
            const active = selectedStage === st.id;
            const stageAllDone = stageLessons.length > 0 && doneCount === stageLessons.length;
            return (
              <button
                key={st.id}
                onClick={() => handleSelectStage(st.id)}
                className={`p-2.5 rounded-xl border text-left transition ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                    : stageAllDone
                    ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-600/50 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold">{st.label}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      active
                        ? 'bg-white/20 text-white'
                        : stageAllDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {doneCount}/{stageLessons.length}
                  </span>
                </div>
                <div
                  className={`text-[10px] mt-0.5 ${
                    active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {st.sub}
                </div>
              </button>
            );
          })}
        </div>

        {/* Step 2: Compact Week Pill Selector for the Selected Stage */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {stageWeeks.map((w) => {
            const doneInWeek = w.lessons.filter((l) => isLessonCompleted(l)).length;
            const allDone = doneInWeek === w.lessons.length;
            const isSelected = activeWeekObj?.weekNumber === w.weekNumber;
            const isCurWeek = w.weekNumber === currentWeekNumber;
            return (
              <button
                key={w.weekNumber}
                onClick={() => setSelectedWeek(w.weekNumber)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : allDone
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-600'
                    : isCurWeek
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-400'
                    : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                }`}
              >
                {allDone && <Check className="w-3 h-3 stroke-[3]" />}
                Tuần {w.weekNumber}
                <span
                  className={`text-[10px] ${
                    isSelected
                      ? 'text-indigo-100'
                      : allDone
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-400'
                  }`}
                >
                  ({doneInWeek}/{w.lessons.length})
                </span>
              </button>
            );
          })}
        </div>

        {/* Step 3: Active Week's 7 Lessons (Direct In-Lesson Learning) */}
        {activeWeekObj && (() => {
          const weekFormula = getWeeklyFormulaForWeek(activeWeekObj.weekNumber);
          const doneInWeek = activeWeekObj.lessons.filter((l) => isLessonCompleted(l)).length;
          return (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 p-3.5 sm:p-4 space-y-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                      TUẦN {activeWeekObj.weekNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${weekFormula.badgeClass}`}
                    >
                      Tầng {weekFormula.tier} • {weekFormula.bandRange}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Hoàn thành: <strong className="text-emerald-600 dark:text-emerald-400">{doneInWeek}/{activeWeekObj.lessons.length}</strong> bài
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold mt-1">{activeWeekObj.unitTitle}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tài liệu: {activeWeekObj.sourceBook}
                  </p>
                </div>

                {/* Color Legend */}
                <div className="flex items-center gap-2.5 text-[10px] font-semibold">
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Đã xong
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Đang làm
                  </span>
                  <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" /> Hôm nay
                  </span>
                </div>
              </div>

              {/* 7 Lessons Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeWeekObj.lessons.map((node, idx) => {
                  const totalEx = node.sections.reduce((acc, s) => acc + s.exercises.length, 0);
                  const stats = getLessonStats(node.lessonNumber, totalEx);
                  const isCompleted = stats.done100 || node.lessonNumber < currentDay;
                  const isCurrent = node.lessonNumber === currentDay;
                  const isInProgress = !isCompleted && stats.answered > 0;
                  const roleBadge = getLessonRoleBadge(node.lessonNumber, activeWeekObj.weekNumber);

                  return (
                    <button
                      key={node.lessonNumber}
                      onClick={() => openLessonDirectly(node)}
                      className={`p-3 rounded-xl border text-left flex items-center gap-3 transition hover:scale-[1.01] ${
                        isCompleted
                          ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 dark:border-emerald-500/60 shadow-sm'
                          : isInProgress
                          ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-500/50'
                          : isCurrent
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 ring-2 ring-indigo-500/20 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-[11px] font-extrabold ${
                          isCompleted
                            ? 'bg-emerald-600 text-white'
                            : isInProgress
                            ? 'bg-amber-500 text-white'
                            : isCurrent
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-5 h-5 stroke-[3]" />
                        ) : isInProgress ? (
                          `${stats.pct}%`
                        ) : (
                          `N${idx + 1}`
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`text-[10px] font-extrabold uppercase shrink-0 ${
                                isCompleted
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-indigo-600 dark:text-indigo-400'
                              }`}
                            >
                              Bài {String(node.lessonNumber).padStart(2, '0')}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${roleBadge.className}`}
                            >
                              {roleBadge.label}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] font-bold shrink-0 ${
                              isCompleted
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : isInProgress
                                ? 'text-amber-600 dark:text-amber-400'
                                : isCurrent
                                ? 'text-indigo-600 dark:text-indigo-400'
                                : 'text-slate-400'
                            }`}
                          >
                            {isCompleted
                              ? 'Đã xong ✓'
                              : isInProgress
                              ? `${stats.answered}/${totalEx} câu`
                              : isCurrent
                              ? 'Học ngay →'
                              : `${totalEx} câu`}
                          </span>
                        </div>
                        <div
                          className={`text-xs font-bold truncate mt-0.5 ${
                            isCompleted
                              ? 'text-emerald-950 dark:text-emerald-100'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {node.title.replace(/^LESSON \d+:\s*/i, '')}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Collapsible 252-Lesson Completion Heatmap */}
        {showChecklist && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2 text-[11px]">
              <span className="font-bold text-slate-600 dark:text-slate-300">
                Bản đồ 252 bài học (bấm để mở trực tiếp bài bất kỳ)
              </span>
              <div className="flex items-center gap-3 text-[10px]">
                <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Đã xong
                </span>
                <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                  <span className="w-2.5 h-2.5 rounded bg-amber-500" /> Đang làm
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <span className="w-2.5 h-2.5 rounded bg-slate-300 dark:bg-slate-700" /> Chưa học
                </span>
              </div>
            </div>
            <div className="grid grid-cols-7 sm:grid-cols-12 md:grid-cols-14 gap-1.5">
              {DUOLINGO_LESSONS.map((l) => {
                const totalEx = l.sections.reduce((acc, s) => acc + s.exercises.length, 0);
                const stats = getLessonStats(l.lessonNumber, totalEx);
                const done = stats.done100 || l.lessonNumber < currentDay;
                const inProgress = !done && stats.answered > 0;
                return (
                  <button
                    key={l.lessonNumber}
                    title={`Bài ${l.lessonNumber}: ${l.title} (${done ? 'Đã xong' : `${stats.answered}/${totalEx}`})`}
                    onClick={() => openLessonDirectly(l)}
                    className={`h-7 rounded-lg text-[10px] font-bold flex items-center justify-center transition hover:scale-105 ${
                      done
                        ? 'bg-emerald-600 text-white'
                        : inProgress
                        ? 'bg-amber-400/30 border border-amber-500 text-amber-700 dark:text-amber-300'
                        : l.lessonNumber === currentDay
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {done ? '✓' : String(l.lessonNumber).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Collapsible 4 Stages Overview */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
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
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">
              Tổng quan 4 Giai đoạn (9 Tháng · 36 Tuần)
            </span>
          </div>
          <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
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
                  onClick={() => {
                    setStage(st.stage);
                    handleSelectStage(st.stage);
                  }}
                  className={`cursor-pointer rounded-xl border p-3 transition ${
                    isCurrent
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{st.weeks}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                      {st.targetBand}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs mt-1">{st.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {st.books.join(' · ')}
                  </p>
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
