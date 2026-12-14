import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Headphones,
  Mic,
  Pause,
  PenTool,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EXAM_PAPERS, EXAM_TIER_META, estimateIeltsBand } from '../data/examPapers';
import { gradeIeltsWriting } from '../services/gemini';
import { ExamPaper, ExamQuestion, ExamSkill, ExamTier } from '../types';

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
  const [activePaper, setActivePaper] = useState<ExamPaper | null>(null);
  const [activeSkill, setActiveSkill] = useState<ExamSkill>(launchTarget?.skill ?? 'Listening');
  const [showLogModal, setShowLogModal] = useState(false);

  useEffect(() => {
    if (launchTarget?.tier) {
      setTierFilter(launchTarget.tier);
    }
    if (launchTarget?.skill) {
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
    if (tierFilter === 'all') return EXAM_PAPERS;
    return EXAM_PAPERS.filter((p) => p.tier === tierFilter);
  }, [tierFilter]);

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
          <h1 className="text-lg sm:text-xl font-bold">Luyện đề theo đúng Tầng Band (Không làm đề vượt sức)</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Mỗi bài thi làm xong tự cộng phút vào <span className="font-semibold text-slate-700 dark:text-slate-200">Giờ học hôm nay</span>, tự giữ <span className="font-semibold text-slate-700 dark:text-slate-200">Streak</span> (≥15p) và lưu lịch sử Band.
          </p>
        </div>
        <button
          onClick={() => setShowLogModal(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shrink-0 transition"
        >
          <Plus className="w-4 h-4" />
          Ghi nhận đề giấy / đề ngoài
        </button>
      </div>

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

      {/* Tier Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTierFilter('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
            tierFilter === 'all'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Tất cả ({EXAM_PAPERS.length})
        </button>
        {([1, 2, 3, 4] as ExamTier[]).map((t) => {
          const meta = EXAM_TIER_META[t];
          const count = EXAM_PAPERS.filter((p) => p.tier === t).length;
          return (
            <button
              key={t}
              onClick={() => setTierFilter(t)}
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

      {/* Exam Papers List */}
      {filteredPapers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 p-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 mx-auto flex items-center justify-center mb-3">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h2 className="font-bold text-sm sm:text-base">
            Chưa nạp đề thi thật cho tầng này (Không dùng đề bịa sơ sài)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto mt-1.5">
            Theo lộ trình 10 bước đã duyệt, đề thi thật từ <span className="font-semibold">Google Drive</span> sẽ được nạp lần lượt:
            <br />• <span className="font-semibold">Bước 6:</span> Mini-Exam Tầng 1 (Basic IELTS Listening)
            <br />• <span className="font-semibold">Bước 8:</span> Skill Exam Tầng 2 (Collins & Complete IELTS 5.0–6.5)
            <br />• <span className="font-semibold">Bước 9:</span> Full Test Tầng 3–4 (Official Guide & Cambridge IELTS 20)
          </p>
          <p className="text-[11px] text-slate-400 mt-3">
            Trong lúc chờ nạp, bạn vẫn có thể bấm <b>“Ghi nhận đề giấy / đề ngoài”</b> để lưu Band, cộng giờ học và giữ Streak tự động.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filteredPapers.map((paper) => {
            const meta = EXAM_TIER_META[paper.tier];
            const availableSkills: ExamSkill[] = [];
            if (paper.listening?.length) availableSkills.push('Listening');
            if (paper.reading?.length) availableSkills.push('Reading');
            if (paper.writing?.length) availableSkills.push('Writing');
            if (paper.speaking) availableSkills.push('Speaking');

            return (
              <div
                key={paper.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                      {meta.label} • {paper.bandRange}
                    </span>
                    <h3 className="font-bold text-sm mt-1.5">{paper.title}</h3>
                    <div className="text-[11px] text-slate-400 mt-0.5">Nguồn: {paper.sourceBook}</div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{paper.description}</p>
                <div className="flex flex-wrap gap-2 mt-auto pt-1">
                  {availableSkills.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => {
                        setActiveSkill(skill);
                        setActivePaper(paper);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-xs font-semibold transition"
                    >
                      {SKILL_ICON[skill]}
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const stopFlagRef = useRef(false);

  // Reading state
  const [passageIdx, setPassageIdx] = useState(0);
  const [readingTargetMin, setReadingTargetMin] = useState<20 | 40 | 60>(20);

  // Writing state
  const [writingTaskIdx, setWritingTaskIdx] = useState(0);
  const [essay, setEssay] = useState('');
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
      stopFlagRef.current = true;
      window.speechSynthesis?.cancel();
    };
  }, []);

  const stopAudio = () => {
    stopFlagRef.current = true;
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setActiveLineIdx(null);
  };

  const playListeningPart = (lines: { speaker: string; voice: 'male' | 'female'; text: string }[]) => {
    if (!('speechSynthesis' in window)) return;
    stopAudio();
    if (examMode && playedOnce[partIdx]) return;
    stopFlagRef.current = false;
    setIsSpeaking(true);
    if (examMode) setPlayedOnce((p) => ({ ...p, [partIdx]: true }));

    const voices = window.speechSynthesis.getVoices();
    const maleVoice = voices.find((v) => /en/i.test(v.lang) && /daniel|david|mark|alex|male/i.test(v.name));
    const femaleVoice = voices.find((v) => /en/i.test(v.lang) && /samantha|zira|karen|victoria|female/i.test(v.name));

    let i = 0;
    const speakNext = () => {
      if (stopFlagRef.current || i >= lines.length) {
        setIsSpeaking(false);
        setActiveLineIdx(null);
        return;
      }
      const line = lines[i];
      setActiveLineIdx(i);
      const u = new SpeechSynthesisUtterance(line.text);
      u.lang = 'en-GB';
      u.rate = paper.tier === 1 ? 0.92 : 1.0;
      const chosen = line.voice === 'male' ? maleVoice : femaleVoice;
      if (chosen) u.voice = chosen;
      u.onend = () => {
        i += 1;
        speakNext();
      };
      u.onerror = () => {
        setIsSpeaking(false);
        setActiveLineIdx(null);
      };
      window.speechSynthesis.speak(u);
    };
    speakNext();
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
      const fb = await gradeIeltsWriting(geminiApiKey, geminiModel, task.prompt, essay);
      setAiFeedback(fb);
    } catch (err) {
      setAiFeedback(err instanceof Error ? err.message : 'Lỗi chấm bài AI.');
    } finally {
      setGrading(false);
    }
  };

  const handleFinishWriting = () => {
    const task = paper.writing?.[writingTaskIdx];
    setSubmitted(true);
    setTimerRunning(false);
    onComplete({
      examId: paper.id,
      examTitle: `${paper.title} — Writing Task ${task?.taskNumber || 1}`,
      tier: paper.tier,
      skill: 'Writing',
      estimatedBand: 6.0,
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
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm">{part.title}</h3>
                      <p className="text-[11px] text-slate-400">{part.instruction}</p>
                    </div>
                    <div className="flex gap-2">
                      {!isSpeaking ? (
                        <button
                          disabled={examMode && !!playedOnce[partIdx]}
                          onClick={() => playListeningPart(part.lines)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 disabled:opacity-40 text-white text-xs font-semibold"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          {examMode && playedOnce[partIdx] ? 'Đã phát 1 lần' : 'Phát Audio'}
                        </button>
                      ) : (
                        <button
                          onClick={stopAudio}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                        >
                          <Square className="w-3 h-3" />
                          Dừng
                        </button>
                      )}
                    </div>
                  </div>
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
                  <div className="flex gap-2">
                    <button
                      onClick={handleGradeWriting}
                      disabled={grading || !essay.trim()}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold"
                    >
                      {grading ? 'Đang chấm AI...' : 'Chấm AI (TR / CC / LR / GRA)'}
                    </button>
                    <button
                      onClick={handleFinishWriting}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                    >
                      Lưu buổi thi Writing
                    </button>
                  </div>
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
