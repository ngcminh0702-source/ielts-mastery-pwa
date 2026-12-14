import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Headphones,
  Loader2,
  Mic,
  Pause,
  PenTool,
  Play,
  Plus,
  RotateCcw,
  Search,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EXAM_TIER_META, estimateIeltsBand } from '../data/examPapers';
import { ExamCatalogEntry, getAllExamCatalog, loadExamPaperById } from '../data/examBank';
import {
  bulkMapLocalAudioFiles,
  getAudioBaseUrl,
  getMappedSessionCount,
  setAudioBaseUrl,
} from '../services/audioRegistry';
import { gradeIeltsWriting, reviewWritingOutline } from '../services/gemini';
import { ExamPaper, ExamQuestion, ExamSkill, ExamTier } from '../types';
import { SmartAudioPlayer } from './SmartAudioPlayer';

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function normalizeAns(v: string): string {
  return v.trim().toLowerCase().replace(/\s+/g, ' ');
}

function isCorrectAnswer(userAns: string, q: ExamQuestion): boolean {
  const u = normalizeAns(userAns);
  if (!u) return false;
  const list = Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer];
  return list.some((a) => normalizeAns(a) === u);
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

const SKILL_ICON: Record<ExamSkill, React.ReactNode> = {
  Listening: <Headphones className="w-4 h-4" />,
  Reading: <BookOpen className="w-4 h-4" />,
  Writing: <PenTool className="w-4 h-4" />,
  Speaking: <Mic className="w-4 h-4" />,
};

export interface ExamRoomViewProps {
  launchTarget?: { tier?: ExamTier; skill?: ExamSkill; lessonTitle?: string } | null;
  onClearLaunch?: () => void;
}

export const ExamRoomView: React.FC<ExamRoomViewProps> = ({ launchTarget, onClearLaunch }) => {
  const { settings, examHistory, recordExamAttempt, deleteExamAttempt, addErrorLog } = useApp();

  const [tierFilter, setTierFilter] = useState<'all' | ExamTier>(launchTarget?.tier ?? 'all');
  const [skillFilter, setSkillFilter] = useState<'all' | ExamSkill>(launchTarget?.skill ?? 'all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);
  const [loadingPaperId, setLoadingPaperId] = useState<string | null>(null);
  const [activePaper, setActivePaper] = useState<ExamPaper | null>(null);
  const [activeSkill, setActiveSkill] = useState<ExamSkill>(launchTarget?.skill ?? 'Listening');
  const [showLogModal, setShowLogModal] = useState(false);
  const [showAudioMapper, setShowAudioMapper] = useState(false);
  const [audioBaseDraft, setAudioBaseDraft] = useState(() => getAudioBaseUrl());
  const [mappedAudioCount, setMappedAudioCount] = useState(() => getMappedSessionCount());
  const [mappedSummary, setMappedSummary] = useState<string>('');
  const bulkAudioInputRef = useRef<HTMLInputElement | null>(null);

  const allCatalog = useMemo(() => getAllExamCatalog(), []);

  const bestBandByExamId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const h of examHistory) {
      if (!h.examId) continue;
      if (map[h.examId] === undefined || h.estimatedBand > map[h.examId]) {
        map[h.examId] = h.estimatedBand;
      }
    }
    return map;
  }, [examHistory]);

  useEffect(() => {
    if (launchTarget?.tier) {
      setTierFilter(launchTarget.tier);
    }
    if (launchTarget?.skill) {
      setSkillFilter(launchTarget.skill);
      setActiveSkill(launchTarget.skill);
    }
  }, [launchTarget]);

  // External exam manual log form
  const [logTitle, setLogTitle] = useState('');
  const [logTier, setLogTier] = useState<ExamTier>(1);
  const [logSkill, setLogSkill] = useState<ExamSkill>('Listening');
  const [logCorrect, setLogCorrect] = useState('');
  const [logTotal, setLogTotal] = useState('40');
  const [logBand, setLogBand] = useState('5.5');
  const [logMinutes, setLogMinutes] = useState('30');
  const [logNote, setLogNote] = useState('');

  const filteredPapers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCatalog.filter((entry) => {
      if (tierFilter !== 'all' && entry.tier !== tierFilter) return false;
      if (skillFilter !== 'all' && !entry.skills.includes(skillFilter)) return false;
      const isDone = bestBandByExamId[entry.id] !== undefined;
      if (statusFilter === 'done' && !isDone) return false;
      if (statusFilter === 'todo' && isDone) return false;
      if (q) {
        const hay = `${entry.code} ${entry.title} ${entry.topic} ${entry.sourceBook} ${entry.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allCatalog, tierFilter, skillFilter, statusFilter, searchQuery, bestBandByExamId]);

  const completedUniqueCount = useMemo(
    () => allCatalog.filter((e) => bestBandByExamId[e.id] !== undefined).length,
    [allCatalog, bestBandByExamId]
  );

  const handleOpenExam = async (entry: ExamCatalogEntry, skill: ExamSkill) => {
    setLoadingPaperId(entry.id);
    try {
      const loaded = await loadExamPaperById(entry.id, entry.packKey);
      if (loaded) {
        setActiveSkill(skill);
        setActivePaper(loaded);
      }
    } finally {
      setLoadingPaperId(null);
    }
  };

  const stats = useMemo(() => {
    const total = examHistory.length;
    const totalMin = examHistory.reduce((acc, e) => acc + (e.durationMinutes || 0), 0);
    const avgBand = total
      ? (examHistory.reduce((acc, e) => acc + (e.estimatedBand || 0), 0) / total).toFixed(1)
      : '—';
    return { total, totalMin, avgBand };
  }, [examHistory]);

  const handleSaveExternalLog = (e: React.FormEvent) => {
    e.preventDefault();
    const title = logTitle.trim();
    if (!title) return;
    const correctNum = logCorrect !== '' ? Number(logCorrect) : undefined;
    const totalNum = logTotal !== '' ? Number(logTotal) : undefined;
    const autoBand =
      (logSkill === 'Listening' || logSkill === 'Reading') &&
      correctNum !== undefined &&
      totalNum !== undefined &&
      totalNum > 0
        ? estimateIeltsBand(correctNum, totalNum, logSkill)
        : Number(logBand) || 5.0;

    recordExamAttempt({
      examTitle: title,
      tier: logTier,
      skill: logSkill,
      correctCount: correctNum,
      totalCount: totalNum,
      estimatedBand: autoBand,
      durationMinutes: Number(logMinutes) || 20,
      note: logNote.trim() || undefined,
    });
    setLogTitle('');
    setLogCorrect('');
    setLogNote('');
    setShowLogModal(false);
  };

  if (activePaper) {
    return (
      <ExamRunner
        paper={activePaper}
        initialSkill={activeSkill}
        geminiApiKey={settings.geminiApiKey}
        geminiModel={settings.geminiModel}
        onExit={() => setActivePaper(null)}
        onComplete={(payload) => recordExamAttempt(payload)}
        onPushError={(q, skill, source, userAns) =>
          addErrorLog({
            skill,
            errorType: q.questionType,
            source,
            note: `Câu ${q.number}: trả lời "${userAns || '(bỏ trống)'}" → đúng "${
              Array.isArray(q.correctAnswer) ? q.correctAnswer[0] : q.correctAnswer
            }"`,
            fixStrategy: q.explanation,
          })
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      {launchTarget?.lessonTitle && (
        <div className="rounded-2xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 flex items-center justify-between gap-3">
          <div className="text-xs sm:text-sm">
            <span className="font-bold text-indigo-600 dark:text-indigo-300">Đang mở từ Lộ trình:</span>{' '}
            <span className="font-semibold">{launchTarget.lessonTitle}</span>
            {launchTarget.tier && (
              <span className="ml-2 text-[11px] text-slate-500 dark:text-slate-400">
                (Đã lọc sẵn Tầng {launchTarget.tier} — chọn đề bên dưới để bắt đầu làm bài thật)
              </span>
            )}
          </div>
          {onClearLaunch && (
            <button
              onClick={onClearLaunch}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              title="Đóng thông báo"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 mb-2">
            <ClipboardList className="w-3.5 h-3.5" />
            Phòng Thi 4 Kỹ Năng
          </div>
          <h1 className="text-lg sm:text-xl font-bold">
            Ngân Hàng Đề Thi IELTS Độc Lập ({allCatalog.length} Đề • Luyện tự do mọi lúc)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Đã chinh phục <span className="font-bold text-emerald-500">{completedUniqueCount}/{allCatalog.length}</span> đề. Lọc theo Kỹ năng, Tầng Band hoặc tìm kiếm để luyện ngay không phụ thuộc bài ngày.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={() => setShowAudioMapper((s) => !s)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition"
          >
            <Upload className="w-4 h-4" />
            Gắn MP3 hàng loạt {mappedAudioCount > 0 ? `(${mappedAudioCount})` : ''}
          </button>
          <button
            onClick={() => setShowLogModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            Ghi nhận đề giấy / đề ngoài
          </button>
        </div>
      </div>

      {/* Batch MP3 Audio Mapper Panel */}
      {showAudioMapper && (
        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="font-bold text-sm text-emerald-700 dark:text-emerald-300">
                🎧 Công cụ Gắn Audio MP3 hàng loạt cho Ngân hàng Listening (Đề 36–55)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Chọn nhiều file `.mp3` từ thư mục sách Drive đã giải nén trên máy (đặt tên chứa số `36..55` hoặc tự ghép tuần tự), hoặc cấu hình thư mục gốc `/audio`.
              </p>
            </div>
            <button
              onClick={() => setShowAudioMapper(false)}
              className="p-1 text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              ref={bulkAudioInputRef}
              type="file"
              multiple
              accept="audio/*,.mp3,.wav,.m4a,.ogg"
              className="hidden"
              onChange={(e) => {
                if (!e.target.files?.length) return;
                const res = bulkMapLocalAudioFiles(e.target.files);
                setMappedAudioCount(getMappedSessionCount());
                setMappedSummary(
                  res.mappedCount > 0
                    ? `Đã ghép tự động ${res.mappedCount} file MP3: ${res.details
                        .slice(0, 5)
                        .map((d) => `${d.examCode} ← ${d.fileName}`)
                        .join(', ')}${res.mappedCount > 5 ? '...' : ''}`
                    : 'Không tìm thấy file audio (.mp3/.wav/.m4a) hợp lệ.'
                );
              }}
            />
            <button
              onClick={() => bulkAudioInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0"
            >
              <Upload className="w-3.5 h-3.5" /> Chọn nhiều file MP3 từ máy
            </button>

            <div className="flex flex-1 gap-2">
              <input
                type="text"
                value={audioBaseDraft}
                onChange={(e) => setAudioBaseDraft(e.target.value)}
                placeholder="Hoặc dán Base URL (vd: /audio hoặc https://cdn.example.com/ielts)"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs outline-none focus:border-emerald-500"
              />
              <button
                onClick={() => {
                  setAudioBaseUrl(audioBaseDraft);
                  setMappedSummary(
                    audioBaseDraft.trim()
                      ? `Đã lưu Base URL: ${audioBaseDraft.trim()} (tự tìm de-36.mp3 → de-55.mp3).`
                      : 'Đã xóa Base URL.'
                  );
                }}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
              >
                Lưu Base URL
              </button>
            </div>
          </div>

          {mappedSummary && (
            <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium bg-emerald-500/10 rounded-xl px-3 py-2">
              {mappedSummary}
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Số lần thi</div>
          <div className="text-xl sm:text-2xl font-extrabold mt-0.5">{stats.total}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Band trung bình</div>
          <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
            {stats.avgBand}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Phút thi tích lũy</div>
          <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {stats.totalMin}p
          </div>
        </div>
      </div>

      {/* Filter Toolbar: Search + Skill + Status + Tier */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(20);
              }}
              placeholder="Tìm theo mã đề (Đề 01), chủ đề (Food, Work, Study Abroad), nguồn sách..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
            {[
              { id: 'all' as const, label: 'Tất cả' },
              { id: 'todo' as const, label: 'Chưa làm' },
              { id: 'done' as const, label: 'Đã làm' },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => {
                  setStatusFilter(st.id);
                  setVisibleCount(20);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  statusFilter === st.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Skill Filter */}
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'Reading', 'Listening', 'Writing', 'Speaking'] as const).map((sk) => {
            const cnt =
              sk === 'all'
                ? allCatalog.length
                : allCatalog.filter((e) => e.skills.includes(sk)).length;
            return (
              <button
                key={sk}
                onClick={() => {
                  setSkillFilter(sk);
                  setVisibleCount(20);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  skillFilter === sk
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {sk !== 'all' && SKILL_ICON[sk]}
                {sk === 'all' ? '4 Kỹ năng' : sk} ({cnt})
              </button>
            );
          })}
        </div>

        {/* Tier Filter */}
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => {
              setTierFilter('all');
              setVisibleCount(20);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              tierFilter === 'all'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Mọi Tầng ({allCatalog.length})
          </button>
          {([1, 2, 3, 4] as ExamTier[]).map((t) => {
            const meta = EXAM_TIER_META[t];
            const count = allCatalog.filter((p) => p.tier === t).length;
            return (
              <button
                key={t}
                onClick={() => {
                  setTierFilter(t);
                  setVisibleCount(20);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  tierFilter === t
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {meta.label}: {meta.bandRange} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Exam Papers List */}
      {filteredPapers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 p-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 mx-auto flex items-center justify-center mb-3">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h2 className="font-bold text-sm sm:text-base">
            Không tìm thấy đề phù hợp với bộ lọc hiện tại
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Thử bỏ bớt bộ lọc kỹ năng / tầng / từ khóa tìm kiếm để xem toàn bộ ngân hàng đề.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Hiển thị <strong>{Math.min(visibleCount, filteredPapers.length)}</strong> /{' '}
            <strong>{filteredPapers.length}</strong> đề phù hợp
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {filteredPapers.slice(0, visibleCount).map((entry) => {
              const meta = EXAM_TIER_META[entry.tier];
              const bestBand = bestBandByExamId[entry.id];
              const isLoadingThis = loadingPaperId === entry.id;

              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl border p-4 flex flex-col gap-3 transition ${
                    bestBand !== undefined
                      ? 'border-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/35 dark:border-emerald-500/60 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                          {entry.code}
                        </span>
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                          {meta.label} • {entry.bandRange}
                        </span>
                        {bestBand !== undefined && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" /> Band {bestBand.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm mt-1.5">{entry.title}</h3>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Chủ đề: {entry.topic} • Nguồn: {entry.sourceBook}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{entry.description}</p>
                  <div className="flex flex-wrap gap-2 mt-auto pt-1">
                    {entry.skills.map((skill) => (
                      <button
                        key={skill}
                        disabled={isLoadingThis}
                        onClick={() => handleOpenExam(entry, skill)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white disabled:opacity-50 text-xs font-semibold transition"
                      >
                        {isLoadingThis ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : SKILL_ICON[skill]}
                        {skill}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {visibleCount < filteredPapers.length && (
            <div className="text-center pt-2">
              <button
                onClick={() => setVisibleCount((c) => c + 20)}
                className="px-6 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-xs font-bold transition"
              >
                Xem thêm đề ({filteredPapers.length - visibleCount} đề còn lại)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Band History Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-bold text-sm">Lịch sử Band & Lần thi</h2>
          <span className="text-[11px] text-slate-400">{examHistory.length} bản ghi</span>
        </div>
        {examHistory.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            Chưa có lịch sử thi nào. Hoàn thành một bài thi hoặc ghi nhận đề giấy để theo dõi tiến bộ Band.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 text-left">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Ngày</th>
                  <th className="px-4 py-2.5 font-semibold">Tên đề</th>
                  <th className="px-4 py-2.5 font-semibold">Tầng</th>
                  <th className="px-4 py-2.5 font-semibold">Kỹ năng</th>
                  <th className="px-4 py-2.5 font-semibold">Đúng</th>
                  <th className="px-4 py-2.5 font-semibold">Band</th>
                  <th className="px-4 py-2.5 font-semibold">Thời gian</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {examHistory.map((item) => {
                  const meta = EXAM_TIER_META[item.tier];
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 whitespace-nowrap text-slate-500">{item.date}</td>
                      <td className="px-4 py-2.5 font-medium">
                        <div>{item.examTitle}</div>
                        {item.note && <div className="text-[11px] text-slate-400">{item.note}</div>}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">{item.skill}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {item.totalCount ? `${item.correctCount ?? 0}/${item.totalCount}` : '—'}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap font-extrabold text-indigo-600 dark:text-indigo-400">
                        {item.estimatedBand.toFixed(1)}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">{item.durationMinutes}p</td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          onClick={() => deleteExamAttempt(item.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                          title="Xóa bản ghi"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Record External / Paper Test */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveExternalLog}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Ghi nhận đề giấy / đề ngoài</h3>
              <button type="button" onClick={() => setShowLogModal(false)} className="p-1 text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tên đề thi</label>
              <input
                required
                value={logTitle}
                onChange={(e) => setLogTitle(e.target.value)}
                placeholder="VD: Basic IELTS Listening — Unit 1"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tầng Band</label>
                <select
                  value={logTier}
                  onChange={(e) => setLogTier(Number(e.target.value) as ExamTier)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                >
                  <option value={1}>Tầng 1 (B1 → 5.0)</option>
                  <option value={2}>Tầng 2 (5.0 → 6.0)</option>
                  <option value={3}>Tầng 3 (6.0 → 6.5)</option>
                  <option value={4}>Tầng 4 (6.5+ Cam 20)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Kỹ năng</label>
                <select
                  value={logSkill}
                  onChange={(e) => setLogSkill(e.target.value as ExamSkill)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                >
                  <option value="Listening">Listening</option>
                  <option value="Reading">Reading</option>
                  <option value="Writing">Writing</option>
                  <option value="Speaking">Speaking</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(logSkill === 'Listening' || logSkill === 'Reading') ? (
                <>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Số câu đúng</label>
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={logCorrect}
                      onChange={(e) => setLogCorrect(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tổng câu</label>
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={logTotal}
                      onChange={(e) => setLogTotal(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                    />
                  </div>
                </>
              ) : (
                <div className="col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Band ước lượng</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="9"
                    value={logBand}
                    onChange={(e) => setLogBand(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Phút làm</label>
                <input
                  type="number"
                  min={1}
                  value={logMinutes}
                  onChange={(e) => setLogMinutes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Ghi chú lỗi sai chính (tùy chọn)</label>
              <input
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="VD: Nhầm số 15/50, sai chính tả plural"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                Lưu & Cộng giờ học
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================
 * ExamRunner — Bộ máy chạy 4 kỹ năng cho mọi ExamPaper thật
 * ========================================================= */
interface ExamRunnerProps {
  paper: ExamPaper;
  initialSkill: ExamSkill;
  geminiApiKey: string;
  geminiModel: string;
  onExit: () => void;
  onComplete: (attempt: {
    examId: string;
    examTitle: string;
    tier: ExamTier;
    skill: ExamSkill;
    correctCount?: number;
    totalCount?: number;
    estimatedBand: number;
    durationMinutes: number;
    note?: string;
  }) => void;
  onPushError: (q: ExamQuestion, skill: 'Listening' | 'Reading', source: string, userAns: string) => void;
}

const ExamRunner: React.FC<ExamRunnerProps> = ({
  paper,
  initialSkill,
  geminiApiKey,
  geminiModel,
  onExit,
  onComplete,
  onPushError,
}) => {
  const [skill, setSkill] = useState<ExamSkill>(initialSkill);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [pushedIds, setPushedIds] = useState<Record<string, boolean>>({});

  // Listening state
  const [partIdx, setPartIdx] = useState(0);
  const [examMode, setExamMode] = useState(false); // true = play once, hide transcript
  const [playedOnce, setPlayedOnce] = useState<Record<number, boolean>>({});
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);

  // Reading state
  const [passageIdx, setPassageIdx] = useState(0);
  const [readingTargetMin, setReadingTargetMin] = useState<20 | 40 | 60>(20);

  // Writing state
  const [writingTaskIdx, setWritingTaskIdx] = useState(0);
  const [essay, setEssay] = useState('');
  const [outlineDraft, setOutlineDraft] = useState('');
  const [outlineFeedback, setOutlineFeedback] = useState('');
  const [checkingOutline, setCheckingOutline] = useState(false);
  const [aiFeedback, setAiFeedback] = useState('');
  const [grading, setGrading] = useState(false);

  // Speaking state
  const [spkStage, setSpkStage] = useState<'part1' | 'prep' | 'part2' | 'part3'>('part1');
  const [spkCountdown, setSpkCountdown] = useState(0);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!timerRunning || submitted) return;
    const t = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [timerRunning, submitted]);

  useEffect(() => {
    if (spkCountdown <= 0) return;
    const t = window.setInterval(() => {
      setSpkCountdown((s) => {
        if (s <= 1) {
          if (spkStage === 'prep') {
            setSpkStage('part2');
            return paper.speaking?.part2.speakSeconds || 120;
          }
          if (spkStage === 'part2' && recording) {
            stopRecording();
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spkCountdown, spkStage, recording]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const stopAudio = () => {
    window.speechSynthesis?.cancel();
    setActiveLineIdx(null);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((tr) => tr.stop());
      };
      recorderRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      alert('Không thể truy cập micro. Hãy cấp quyền ghi âm trong trình duyệt.');
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const allObjectiveQuestions = useMemo(() => {
    if (skill === 'Listening') {
      return (paper.listening || []).flatMap((p) => p.questions);
    }
    if (skill === 'Reading') {
      return (paper.reading || []).flatMap((p) => p.questions);
    }
    return [];
  }, [paper, skill]);

  const handleSubmitObjective = () => {
    if (skill !== 'Listening' && skill !== 'Reading') return;
    stopAudio();
    const total = allObjectiveQuestions.length;
    const correct = allObjectiveQuestions.filter((q) => isCorrectAnswer(answers[q.id] || '', q)).length;
    const band = estimateIeltsBand(correct, total, skill);
    setSubmitted(true);
    setTimerRunning(false);
    onComplete({
      examId: paper.id,
      examTitle: paper.title,
      tier: paper.tier,
      skill,
      correctCount: correct,
      totalCount: total,
      estimatedBand: band,
      durationMinutes: Math.max(1, Math.round(elapsedSec / 60)),
    });
  };

  const handleGradeWriting = async () => {
    const task = paper.writing?.[writingTaskIdx];
    if (!task || !essay.trim()) return;
    setGrading(true);
    try {
      const fb = await gradeIeltsWriting(
        geminiApiKey,
        geminiModel,
        task.prompt,
        essay,
        task.taskNumber === 1 ? 'task1' : 'task2'
      );
      setAiFeedback(fb);
    } catch (err) {
      setAiFeedback(err instanceof Error ? err.message : 'Lỗi chấm bài AI.');
    } finally {
      setGrading(false);
    }
  };

  const handleCheckOutline = async () => {
    const task = paper.writing?.[writingTaskIdx];
    if (!task) return;
    setCheckingOutline(true);
    try {
      const fb = await reviewWritingOutline(
        geminiApiKey,
        geminiModel,
        task.prompt,
        outlineDraft,
        task.taskNumber === 1 ? 'task1' : 'task2'
      );
      setOutlineFeedback(fb);
    } catch (err) {
      setOutlineFeedback(err instanceof Error ? err.message : 'Lỗi chấm dàn ý AI.');
    } finally {
      setCheckingOutline(false);
    }
  };

  const handleFinishWriting = () => {
    const task = paper.writing?.[writingTaskIdx];
    const bandMatch = aiFeedback.match(/OVERALL\s*BAND[:\s*]*([0-9](?:\.[05])?)/i);
    const parsedBand = bandMatch ? Math.min(9.0, Math.max(0, parseFloat(bandMatch[1]))) : 6.0;
    setSubmitted(true);
    setTimerRunning(false);
    onComplete({
      examId: paper.id,
      examTitle: `${paper.title} — Writing Task ${task?.taskNumber || 1}`,
      tier: paper.tier,
      skill: 'Writing',
      estimatedBand: parsedBand,
      durationMinutes: Math.max(1, Math.round(elapsedSec / 60)),
      note: `${countWords(essay)} từ`,
    });
  };

  const handleFinishSpeaking = () => {
    stopRecording();
    setSubmitted(true);
    setTimerRunning(false);
    onComplete({
      examId: paper.id,
      examTitle: `${paper.title} — Speaking`,
      tier: paper.tier,
      skill: 'Speaking',
      estimatedBand: 6.0,
      durationMinutes: Math.max(1, Math.round(elapsedSec / 60)),
    });
  };

  const correctTotal = submitted
    ? allObjectiveQuestions.filter((q) => isCorrectAnswer(answers[q.id] || '', q)).length
    : 0;
  const bandResult =
    submitted && (skill === 'Listening' || skill === 'Reading')
      ? estimateIeltsBand(correctTotal, allObjectiveQuestions.length, skill)
      : 0;

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              stopAudio();
              onExit();
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            ← Thoát
          </button>
          <div>
            <div className="font-bold text-sm leading-tight">{paper.title}</div>
            <div className="text-[11px] text-slate-400">
              {EXAM_TIER_META[paper.tier].label} • {paper.sourceBook}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold">
            <Clock className="w-3.5 h-3.5 text-indigo-500" />
            {skill === 'Reading'
              ? formatClock(readingTargetMin * 60 - elapsedSec)
              : formatClock(elapsedSec)}
          </div>
          <button
            onClick={() => setTimerRunning((r) => !r)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            title={timerRunning ? 'Tạm dừng' : 'Tiếp tục'}
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Skill switcher */}
      <div className="flex flex-wrap gap-2">
        {(['Listening', 'Reading', 'Writing', 'Speaking'] as ExamSkill[]).map((sk) => {
          const has =
            (sk === 'Listening' && paper.listening?.length) ||
            (sk === 'Reading' && paper.reading?.length) ||
            (sk === 'Writing' && paper.writing?.length) ||
            (sk === 'Speaking' && paper.speaking);
          if (!has) return null;
          return (
            <button
              key={sk}
              onClick={() => {
                stopAudio();
                setSkill(sk);
                setSubmitted(false);
                setElapsedSec(0);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                skill === sk
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {SKILL_ICON[sk]}
              {sk}
            </button>
          );
        })}
      </div>

      {/* Result Banner */}
      {submitted && (skill === 'Listening' || skill === 'Reading') && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
            <div>
              <div className="font-bold text-sm">
                Hoàn thành! {correctTotal}/{allObjectiveQuestions.length} câu đúng → Band ước lượng{' '}
                <span className="text-emerald-600 dark:text-emerald-400 text-base">{bandResult.toFixed(1)}</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Đã tự động lưu vào Lịch sử Band và cộng phút học hôm nay.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LISTENING */}
      {skill === 'Listening' && paper.listening && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              {paper.listening.map((p, i) => (
                <button
                  key={p.partNumber}
                  onClick={() => {
                    stopAudio();
                    setPartIdx(i);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    partIdx === i
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  Part {p.partNumber}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={examMode}
                onChange={(e) => setExamMode(e.target.checked)}
                className="accent-indigo-600"
              />
              Chế độ Thi thật (nghe 1 lần, ẩn Transcript)
            </label>
          </div>

          {(() => {
            const part = paper.listening[partIdx];
            return (
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div>
                    <h3 className="font-bold text-sm">{part.title}</h3>
                    <p className="text-[11px] text-slate-400">{part.instruction}</p>
                  </div>
                  <SmartAudioPlayer
                    audioId={`exam_${paper.id}_part_${part.partNumber}`}
                    defaultAudioUrl={part.audioUrl}
                    fallbackLines={part.lines}
                    examMode={examMode}
                    playedOnce={!!playedOnce[partIdx]}
                    onPlayedOnce={() => {
                      if (examMode) setPlayedOnce((p) => ({ ...p, [partIdx]: true }));
                    }}
                    onActiveLineChange={(idx) => setActiveLineIdx(idx >= 0 ? idx : null)}
                    compact
                  />
                  {(!examMode || submitted) ? (
                    <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 text-xs leading-relaxed">
                      {part.lines.map((line, i) => (
                        <div
                          key={i}
                          className={`p-2 rounded-xl transition ${
                            activeLineIdx === i
                              ? 'bg-indigo-500/15 border border-indigo-500/30'
                              : 'bg-slate-50 dark:bg-slate-800/40'
                          }`}
                        >
                          <span className="font-bold text-indigo-600 dark:text-indigo-400 mr-1.5">
                            {line.speaker}:
                          </span>
                          {line.text}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                      Transcript đã ẩn trong chế độ Thi thật. Nộp bài để mở lại transcript và xem câu chứa đáp án.
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {part.questions.map((q) => (
                    <QuestionCard
                      key={q.id}
                      q={q}
                      value={answers[q.id] || ''}
                      onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
                      submitted={submitted}
                      pushed={!!pushedIds[q.id]}
                      onPushError={() => {
                        onPushError(q, 'Listening', `${paper.title} • Part ${part.partNumber}`, answers[q.id] || '');
                        setPushedIds((p) => ({ ...p, [q.id]: true }));
                      }}
                    />
                  ))}
                  {!submitted && (
                    <button
                      onClick={handleSubmitObjective}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
                    >
                      Nộp bài Listening & Chấm Band
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* READING SPLIT-SCREEN */}
      {skill === 'Reading' && paper.reading && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              {paper.reading.map((p, i) => (
                <button
                  key={p.passageNumber}
                  onClick={() => setPassageIdx(i)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    passageIdx === i
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  Passage {p.passageNumber}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-[11px]">
              <span className="text-slate-400">Timer:</span>
              {([20, 40, 60] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setReadingTargetMin(m);
                    setElapsedSec(0);
                  }}
                  className={`px-2 py-1 rounded-lg font-semibold ${
                    readingTargetMin === m
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {m}p
                </button>
              ))}
            </div>
          </div>

          {(() => {
            const p = paper.reading[passageIdx];
            return (
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 max-h-[65vh] overflow-y-auto space-y-3">
                  <h3 className="font-bold text-base">{p.title}</h3>
                  {p.subtitle && <p className="text-xs italic text-slate-500">{p.subtitle}</p>}
                  {p.paragraphs.map((para, i) => (
                    <p key={i} className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {para}
                    </p>
                  ))}
                </div>
                <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
                  {p.questions.map((q) => (
                    <QuestionCard
                      key={q.id}
                      q={q}
                      value={answers[q.id] || ''}
                      onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
                      submitted={submitted}
                      pushed={!!pushedIds[q.id]}
                      onPushError={() => {
                        onPushError(q, 'Reading', `${paper.title} • Passage ${p.passageNumber}`, answers[q.id] || '');
                        setPushedIds((pr) => ({ ...pr, [q.id]: true }));
                      }}
                    />
                  ))}
                  {!submitted && (
                    <button
                      onClick={handleSubmitObjective}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
                    >
                      Nộp bài Reading & Chấm Band
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* WRITING */}
      {skill === 'Writing' && paper.writing && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {paper.writing.map((t, i) => (
              <button
                key={t.taskNumber}
                onClick={() => {
                  setWritingTaskIdx(i);
                  setAiFeedback('');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  writingTaskIdx === i
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                }`}
              >
                Task {t.taskNumber} ({t.recommendedMinutes}p)
              </button>
            ))}
          </div>
          {(() => {
            const task = paper.writing[writingTaskIdx];
            const wc = countWords(essay);
            return (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                <h3 className="font-bold text-sm">{task.title}</h3>
                <p className="text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl leading-relaxed">
                  {task.prompt}
                </p>
                {task.chartSummary && (
                  <pre className="text-[11px] bg-slate-50 dark:bg-slate-950 p-3 rounded-xl overflow-x-auto">
                    {task.chartSummary}
                  </pre>
                )}
                <textarea
                  value={essay}
                  onChange={(e) => setEssay(e.target.value)}
                  rows={10}
                  placeholder={`Viết tối thiểu ${task.minWords} từ...`}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs sm:text-sm leading-relaxed"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      wc >= task.minWords ? 'text-emerald-500' : 'text-amber-500'
                    }`}
                  >
                    Số từ: {wc} / {task.minWords}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleCheckOutline}
                      disabled={checkingOutline}
                      className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-semibold"
                      title="Gõ dàn ý nháp hoặc để trống để AI gợi ý dàn ý khối A"
                    >
                      {checkingOutline ? 'Đang lập/chấm dàn ý...' : '💡 AI Gợi ý / Chấm Dàn Ý'}
                    </button>
                    <button
                      onClick={handleGradeWriting}
                      disabled={grading || !essay.trim()}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold"
                    >
                      {grading ? 'Đang chấm AI...' : `Chấm AI Task ${task.taskNumber} (Từng câu)`}
                    </button>
                    <button
                      onClick={handleFinishWriting}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                    >
                      Lưu buổi thi Writing
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={outlineDraft}
                    onChange={(e) => setOutlineDraft(e.target.value)}
                    placeholder="Gõ nhanh dàn ý nháp (hoặc để trống rồi bấm 'AI Gợi ý / Chấm Dàn Ý' nếu đang bí ý)..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs outline-none focus:border-amber-500"
                  />
                  {outlineFeedback && (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs whitespace-pre-wrap leading-relaxed">
                      {outlineFeedback}
                    </div>
                  )}
                </div>
                {aiFeedback && (
                  <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3 text-xs whitespace-pre-wrap leading-relaxed">
                    {aiFeedback}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* SPEAKING */}
      {skill === 'Speaking' && paper.speaking && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSpkStage('part1')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                spkStage === 'part1' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              Part 1
            </button>
            <button
              onClick={() => {
                setSpkStage('prep');
                setSpkCountdown(paper.speaking?.part2.prepSeconds || 60);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                spkStage === 'prep' || spkStage === 'part2'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              Part 2 (1p chuẩn bị → 2p nói)
            </button>
            <button
              onClick={() => setSpkStage('part3')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                spkStage === 'part3' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              Part 3
            </button>
          </div>

          {spkStage === 'part1' && (
            <div className="space-y-2">
              <h3 className="font-bold text-sm">Part 1 — {paper.speaking.part1.topic}</h3>
              <ul className="list-disc list-inside text-xs sm:text-sm space-y-1.5">
                {paper.speaking.part1.questions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          )}

          {(spkStage === 'prep' || spkStage === 'part2') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">
                  {spkStage === 'prep' ? '⏳ Chuẩn bị Cue Card' : '🎙️ Bắt đầu nói (tự dừng khi hết giờ)'}
                </h3>
                <span className="font-mono font-bold text-lg text-indigo-500">
                  {formatClock(spkCountdown)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1.5 text-xs sm:text-sm">
                <div className="font-semibold">{paper.speaking.part2.cueCard}</div>
                <ul className="list-disc list-inside text-slate-600 dark:text-slate-300">
                  {paper.speaking.part2.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {spkStage === 'part3' && (
            <div className="space-y-2">
              <h3 className="font-bold text-sm">Part 3 — {paper.speaking.part3.topic}</h3>
              <ul className="list-disc list-inside text-xs sm:text-sm space-y-1.5">
                {paper.speaking.part3.questions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            {!recording ? (
              <button
                onClick={startRecording}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
              >
                <Mic className="w-3.5 h-3.5" />
                Ghi âm
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold"
              >
                <Square className="w-3 h-3" />
                Dừng ghi âm
              </button>
            )}
            {audioUrl && (
              <button
                onClick={() => setAudioUrl(null)}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Thu lại
              </button>
            )}
            <button
              onClick={handleFinishSpeaking}
              className="ml-auto px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              Lưu buổi thi Speaking
            </button>
          </div>
          {audioUrl && <audio controls src={audioUrl} className="w-full" />}
        </div>
      )}
    </div>
  );
};

interface QuestionCardProps {
  q: ExamQuestion;
  value: string;
  onChange: (v: string) => void;
  submitted: boolean;
  pushed: boolean;
  onPushError: () => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ q, value, onChange, submitted, pushed, onPushError }) => {
  const correct = submitted && isCorrectAnswer(value, q);
  return (
    <div
      className={`rounded-2xl border p-3.5 space-y-2 ${
        submitted
          ? correct
            ? 'border-emerald-500/40 bg-emerald-500/5'
            : 'border-rose-500/40 bg-rose-500/5'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
          Câu {q.number} • {q.questionType}
        </span>
        {submitted && !correct && (
          <button
            disabled={pushed}
            onClick={onPushError}
            className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 disabled:opacity-50"
          >
            {pushed ? 'Đã lưu Error Log' : '+ Đẩy Error Log'}
          </button>
        )}
      </div>
      <div className="text-xs sm:text-sm font-medium whitespace-pre-line">{q.prompt}</div>
      {q.options ? (
        <div className="grid gap-1.5">
          {q.options.map((opt) => (
            <label
              key={opt}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer ${
                value === opt
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <input
                type="radio"
                name={q.id}
                disabled={submitted}
                checked={value === opt}
                onChange={() => onChange(opt)}
                className="accent-indigo-600"
              />
              {opt}
            </label>
          ))}
        </div>
      ) : (
        <input
          disabled={submitted}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Nhập đáp án..."
          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
        />
      )}
      {submitted && (
        <div className="text-[11px] space-y-1 pt-1 border-t border-slate-200/70 dark:border-slate-800">
          <div>
            <b>Đáp án:</b>{' '}
            {Array.isArray(q.correctAnswer) ? q.correctAnswer.join(' / ') : q.correctAnswer}
          </div>
          {q.evidenceQuote && (
            <div className="italic text-slate-500">“{q.evidenceQuote}”</div>
          )}
          <div className="text-slate-600 dark:text-slate-300">{q.explanation}</div>
        </div>
      )}
    </div>
  );
};
