import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  Loader2,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
  SkipForward,
  Sparkles,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROADMAP_STAGES } from '../data/roadmapData';
import { downloadIcsFile, generateStudyIcs } from '../services/icsExport';
import { getTodayISO, isDueToday } from '../services/srs';
import { DriveResource, PomodoroMode } from '../types';
import { getTodayCurriculum, getWeekCurriculum, loadDriveCurriculum } from '../services/curriculum';
import { suggestLessonFocus } from '../services/gemini';
import { DailyPracticeModal } from './DailyPracticeModal';
import { GuidedSessionView } from './GuidedSessionView';

interface PhaseBlock {
  label: string;
  minutes: number;
  isBreak: boolean;
}

const POMODORO_PRESETS: Record<PomodoroMode, PhaseBlock[]> = {
  '25-5-25-5-25': [
    { label: 'Hiệp 1 (Tập trung)', minutes: 25, isBreak: false },
    { label: 'Nghỉ ngắn 1', minutes: 5, isBreak: true },
    { label: 'Hiệp 2 (Tập trung)', minutes: 25, isBreak: false },
    { label: 'Nghỉ ngắn 2', minutes: 5, isBreak: true },
    { label: 'Hiệp 3 (Tổng kết)', minutes: 25, isBreak: false },
  ],
  '45-5-40': [
    { label: 'Hiệp 1 (Deep Work)', minutes: 45, isBreak: false },
    { label: 'Nghỉ giải lao', minutes: 5, isBreak: true },
    { label: 'Hiệp 2 (Thực hành)', minutes: 40, isBreak: false },
  ],
};

function playChime() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio context restriction if user hasn't interacted
  }
}

export const DashboardView: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  const { progress, setStage, toggleDayCompleted, toggleDocCompleted, logPomodoro, srsItems, settings } = useApp();
  const [mode, setMode] = useState<PomodoroMode>('45-5-40');
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(POMODORO_PRESETS['45-5-40'][0].minutes * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  // Auto-Curriculum state
  const [allDocs, setAllDocs] = useState<DriveResource[]>([]);
  const [lessonFocusMap, setLessonFocusMap] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('ielts_lesson_focus_cache_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [loadingFocusId, setLoadingFocusId] = useState<string | null>(null);
  const [focusError, setFocusError] = useState<Record<string, string>>({});
  const [practiceDoc, setPracticeDoc] = useState<DriveResource | null>(null);
  const [showGuided, setShowGuided] = useState(false);

  useEffect(() => {
    loadDriveCurriculum().then(setAllDocs).catch(() => {});
  }, []);

  const todayPlan = useMemo(
    () =>
      getTodayCurriculum(
        allDocs,
        progress.currentStage,
        progress.currentLessonDay || 1,
        progress.completedDocs || []
      ),
    [allDocs, progress.currentStage, progress.currentLessonDay, progress.completedDocs]
  );

  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);

  useEffect(() => {
    setSelectedWeek(todayPlan.weekNumber);
    setSelectedDayNum(todayPlan.dayNumber);
  }, [todayPlan.weekNumber, todayPlan.dayNumber]);

  const weekSchedule = useMemo(
    () => getWeekCurriculum(allDocs, selectedWeek),
    [allDocs, selectedWeek]
  );

  const activeDaySchedule = useMemo(
    () => weekSchedule.find((d) => d.dayNumber === selectedDayNum) || weekSchedule[0],
    [weekSchedule, selectedDayNum]
  );

  const handleSuggestFocus = async (doc: DriveResource) => {
    if (lessonFocusMap[doc.id]) return;
    setLoadingFocusId(doc.id);
    setFocusError((p) => ({ ...p, [doc.id]: '' }));
    try {
      const tip = await suggestLessonFocus(
        settings.geminiApiKey,
        settings.geminiModel,
        doc.name,
        doc.skill,
        doc.stage
      );
      const next = { ...lessonFocusMap, [doc.id]: tip };
      setLessonFocusMap(next);
      localStorage.setItem('ielts_lesson_focus_cache_v1', JSON.stringify(next));
    } catch (err) {
      setFocusError((p) => ({
        ...p,
        [doc.id]: err instanceof Error ? err.message : 'Lỗi gọi Gemini AI',
      }));
    } finally {
      setLoadingFocusId(null);
    }
  };

  const blocks = POMODORO_PRESETS[mode];
  const currentBlock = blocks[phaseIdx] || blocks[0];

  const todayISO = getTodayISO();
  const isSunday = new Date().getDay() === 0;
  const dueCount = useMemo(() => srsItems.filter(isDueToday).length, [srsItems]);
  const todayDone = progress.completedDays.includes(todayISO);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          playChime();
          if (!currentBlock.isBreak) {
            logPomodoro(currentBlock.minutes, mode);
          }
          if (phaseIdx + 1 < blocks.length) {
            const nextIdx = phaseIdx + 1;
            setPhaseIdx(nextIdx);
            return blocks[nextIdx].minutes * 60;
          } else {
            setRunning(false);
            setPhaseIdx(0);
            return blocks[0].minutes * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, phaseIdx, blocks, currentBlock, logPomodoro, mode]);

  const handleModeChange = (newMode: PomodoroMode) => {
    setRunning(false);
    setMode(newMode);
    setPhaseIdx(0);
    setSecondsLeft(POMODORO_PRESETS[newMode][0].minutes * 60);
  };

  const handleReset = () => {
    setRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(blocks[0].minutes * 60);
  };

  const handleSkipPhase = () => {
    setRunning(false);
    const nextIdx = (phaseIdx + 1) % blocks.length;
    setPhaseIdx(nextIdx);
    setSecondsLeft(blocks[nextIdx].minutes * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const activeStage = ROADMAP_STAGES.find((s) => s.stage === progress.currentStage) || ROADMAP_STAGES[0];

  return (
    <div className="space-y-6">
      {/* Guided 90-Minute Study Hero Banner */}
      <div className="rounded-2xl border border-indigo-500/40 bg-gradient-to-r from-indigo-600/20 via-slate-900 to-emerald-600/15 p-5 flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Học Dẫn Dắt 90 Phút • Không cần mở sách PDF
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold">
            Ngày {todayPlan.dayNumber}/280 (Tuần {todayPlan.weekNumber}/40) — {todayPlan.focusMode}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            App dẫn từng bước: <strong>15p Ôn SRS</strong> → <strong>45p Lý thuyết &amp; 10+ câu Bài tập</strong> →{' '}
            <strong>30p Thực hành Output</strong>. Chưa học xong hôm nay sẽ tự động dồn sang ngày mai!
          </p>
        </div>
        <button
          onClick={() => setShowGuided(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg transition shrink-0"
        >
          <PlayCircle className="w-5 h-5" />
          Bắt đầu Buổi học 90 phút
        </button>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Target className="w-4 h-4 text-indigo-500" />
            Mục tiêu 10 tháng
          </div>
          <div className="mt-2 text-2xl font-bold">B1 → 6.5</div>
          <div className="text-xs text-emerald-500 mt-1">Không kỹ năng nào &lt; 6.0</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Flame className="w-4 h-4 text-amber-500" />
            Số buổi hoàn thành
          </div>
          <div className="mt-2 text-2xl font-bold">{progress.completedDays.length} buổi</div>
          <div className="text-xs text-slate-500 mt-1">Tổng {progress.totalMinutes} phút học</div>
        </div>

        <div
          onClick={() => onNavigate('srs')}
          className="cursor-pointer rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-500/60 transition"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Clock className="w-4 h-4 text-rose-500" />
            Thẻ SRS đến hạn
          </div>
          <div className="mt-2 text-2xl font-bold">{dueCount} thẻ</div>
          <div className="text-xs text-indigo-400 mt-1">Nhấn để ôn tập ngay →</div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Calendar className="w-4 h-4 text-cyan-500" />
            Chế độ hôm nay ({isSunday ? 'Chủ nhật' : 'Thứ 2–7'})
          </div>
          <div className="mt-2 text-lg font-bold">
            {isSunday ? '30% Tổng kết & SRS' : '70% Kỹ năng trọng tâm'}
          </div>
          <button
            onClick={() => toggleDayCompleted(todayISO)}
            className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition ${
              todayDone
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-500/20'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {todayDone ? 'Đã điểm danh hôm nay' : 'Điểm danh xong 90p'}
          </button>
        </div>
      </div>

      {/* Pomodoro 90-min + Today 70/30 Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pomodoro */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-lg font-bold">Đồng hồ Pomodoro 90p</h2>
              <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs">
                {(['25-5-25-5-25', '45-5-40'] as PomodoroMode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => handleModeChange(m)}
                    className={`px-2.5 py-1 rounded-lg font-medium transition ${
                      mode === m
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 text-center">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                  currentBlock.isBreak
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-indigo-500/15 text-indigo-400'
                }`}
              >
                {currentBlock.label} ({phaseIdx + 1}/{blocks.length})
              </span>
              <div className="mt-4 text-6xl font-mono font-extrabold tracking-tight">
                {mm}:{ss}
              </div>
            </div>

            {/* Phase progress pills */}
            <div className="mt-5 flex gap-1.5">
              {blocks.map((b, i) => (
                <div
                  key={i}
                  className={`h-2 flex-1 rounded-full transition ${
                    i < phaseIdx
                      ? 'bg-emerald-500'
                      : i === phaseIdx
                      ? b.isBreak
                        ? 'bg-emerald-400 animate-pulse'
                        : 'bg-indigo-500 animate-pulse'
                      : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                  title={`${b.label}: ${b.minutes}p`}
                />
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Tạm dừng' : 'Bắt đầu'}
            </button>
            <button
              onClick={handleSkipPhase}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              title="Chuyển hiệp tiếp theo"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              title="Đặt lại đồng hồ"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Stage Detail & ICS Export */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  {activeStage.weeks} • Mục tiêu {activeStage.targetBand}
                </span>
                <h2 className="text-xl font-bold mt-0.5">{activeStage.title}</h2>
              </div>
              <button
                onClick={() =>
                  downloadIcsFile(
                    generateStudyIcs(settings.studyReminderTime, progress.startDate)
                  )
                }
                className="inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition"
              >
                <Calendar className="w-4 h-4" />
                Xuất lịch nhắc (.ics)
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                <div className="font-semibold text-indigo-400">Thứ 2 – Thứ 7 (70% Trọng tâm)</div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{activeStage.monToSat70}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <div className="font-semibold text-emerald-400">Chủ nhật (30% Duy trì & Tổng kết)</div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{activeStage.sunday30}</p>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-xs font-semibold uppercase text-slate-400 mb-2">
                Cấu trúc 90 phút mỗi tối:
              </div>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {activeStage.dailyPlan.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 40-Week Day-by-Day Auto-Curriculum from tai-lieu-drive.csv */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold">Lộ trình từng ngày & Bài tập (40 Tuần / 280 Ngày)</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Đã hoàn thành{' '}
              <span className="font-semibold text-emerald-400">
                {(progress.completedDocs || []).length}/{allDocs.length}
              </span>{' '}
              tài liệu • Chia 70% Input (Thứ 2–6) &amp; 30% Output (Thứ 7–CN)
            </p>
          </div>

          {/* Week Navigator */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                const w = Math.max(1, selectedWeek - 1);
                setSelectedWeek(w);
                setSelectedDayNum((w - 1) * 7 + 1);
              }}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition"
              title="Tuần trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <select
              value={selectedWeek}
              onChange={(e) => {
                const w = Number(e.target.value);
                setSelectedWeek(w);
                setSelectedDayNum((w - 1) * 7 + 1);
              }}
              className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold outline-none"
            >
              {Array.from({ length: 40 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>
                  Tuần {w}/40
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                const w = Math.min(40, selectedWeek + 1);
                setSelectedWeek(w);
                setSelectedDayNum((w - 1) * 7 + 1);
              }}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition"
              title="Tuần sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setSelectedWeek(todayPlan.weekNumber);
                setSelectedDayNum(todayPlan.dayNumber);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition"
            >
              Hôm nay
            </button>
          </div>
        </div>

        {/* 7-Day Strip (Thứ 2 -> Chủ nhật) */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {weekSchedule.map((day) => {
            const isSelected = day.dayNumber === activeDaySchedule?.dayNumber;
            const isToday = day.dayNumber === todayPlan.dayNumber;
            const allDone =
              day.lessons.length > 0 &&
              day.lessons.every((l) => (progress.completedDocs || []).includes(l.id));
            return (
              <button
                key={day.dayNumber}
                onClick={() => setSelectedDayNum(day.dayNumber)}
                className={`p-2 rounded-xl border text-center transition ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-600 text-white shadow'
                    : allDone
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-indigo-500/50'
                }`}
              >
                <div className="text-[10px] font-bold opacity-80">{day.weekdayLabel}</div>
                <div className="text-xs sm:text-sm font-extrabold mt-0.5">
                  Ngày {day.dayNumber}
                </div>
                <div
                  className={`text-[9px] mt-0.5 font-semibold ${
                    isSelected
                      ? 'text-indigo-100'
                      : day.focusMode.includes('Output')
                      ? 'text-amber-400'
                      : 'text-cyan-400'
                  }`}
                >
                  {isToday ? '★ Hôm nay' : day.focusMode}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Day Lessons */}
        {activeDaySchedule && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            {activeDaySchedule.lessons.map((doc) => {
              const done = (progress.completedDocs || []).includes(doc.id);
              const focusText = lessonFocusMap[doc.id];
              const isLoading = loadingFocusId === doc.id;
              const errMsg = focusError[doc.id];
              return (
                <div
                  key={doc.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 transition ${
                    done
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1 flex-wrap">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">
                        {doc.skill} • {doc.category}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Ngày {activeDaySchedule.dayNumber} • GĐ {doc.stage}
                      </span>
                    </div>
                    <div className="font-semibold text-sm leading-snug break-words">{doc.name}</div>
                  </div>

                  {focusText && (
                    <div className="p-2.5 rounded-xl bg-slate-950/90 border border-indigo-500/30 text-xs whitespace-pre-wrap text-slate-200 max-h-44 overflow-y-auto">
                      {focusText}
                    </div>
                  )}
                  {errMsg && <div className="text-xs text-rose-400">{errMsg}</div>}

                  <div className="space-y-2 pt-1">
                    <button
                      onClick={() => setPracticeDoc(doc)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Làm bài tập ngay (Kiến thức + Quiz)
                    </button>

                    <div className="flex gap-2">
                      <a
                        href={doc.viewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-indigo-500/20 text-xs font-semibold transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Mở PDF
                      </a>
                      <button
                        onClick={() => handleSuggestFocus(doc)}
                        disabled={isLoading}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-indigo-500/20 text-xs font-semibold transition"
                      >
                        {isLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        )}
                        AI Gợi ý
                      </button>
                    </div>

                    <button
                      onClick={() => toggleDocCompleted(doc.id)}
                      className={`w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                        done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-600 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {done ? 'Đã hoàn thành bài học' : 'Hoàn thành bài học'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {practiceDoc && (
        <DailyPracticeModal doc={practiceDoc} onClose={() => setPracticeDoc(null)} />
      )}
      {showGuided && (
        <GuidedSessionView plan={todayPlan} onClose={() => setShowGuided(false)} />
      )}

      {/* 4 Stages Selector */}
      <div>
        <h3 className="text-base font-bold mb-3">Lộ trình 4 Giai đoạn (10 Tháng)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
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
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-400">{st.weeks}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                    {st.targetBand}
                  </span>
                </div>
                <h4 className="font-bold mt-2">{st.title}</h4>
                <ul className="mt-2 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                  {st.books.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
