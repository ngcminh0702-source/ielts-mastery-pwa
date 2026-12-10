import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DailyLessonPlan } from '../services/curriculum';
import { getPracticeSetForDoc, QuizQuestion } from '../data/dailyExercises';
import { getIntervalLabel, isDueToday } from '../services/srs';
import { generateInteractiveQuiz, gradeIeltsWriting } from '../services/gemini';

interface Props {
  plan: DailyLessonPlan;
  onClose: () => void;
}

const STAGE_MINUTES = [15, 45, 30] as const;

export const GuidedSessionView: React.FC<Props> = ({ plan, onClose }) => {
  const {
    settings,
    srsItems,
    reviewSrsItem,
    completeCurrentLessonDay,
    toggleDocCompleted,
    progress,
  } = useApp();

  const [step, setStep] = useState<0 | 1 | 2>(0); // 0: SRS 15p, 1: Theory+Quiz 45p, 2: Output 30p
  const [secondsLeft, setSecondsLeft] = useState(STAGE_MINUTES[0] * 60);
  const [timerRunning, setTimerRunning] = useState(true);

  // Step 1: SRS
  const [srsRevealed, setSrsRevealed] = useState(false);
  const dueCards = useMemo(() => srsItems.filter(isDueToday), [srsItems]);
  const currentSrs = dueCards[0];

  // Step 2: Lesson Theory + Quiz
  const [lessonIdx, setLessonIdx] = useState(0);
  const activeDoc = plan.lessons[lessonIdx] || plan.lessons[0];
  const practiceSet = useMemo(
    () =>
      activeDoc
        ? getPracticeSetForDoc(activeDoc.stage, activeDoc.skill)
        : getPracticeSetForDoc(1, 'Grammar'),
    [activeDoc]
  );
  const [customQuestions, setCustomQuestions] = useState<Record<string, QuizQuestion[]>>({});
  const [answers, setAnswers] = useState<Record<string, Record<number, number>>>({});
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [quizError, setQuizError] = useState('');

  // Step 3: Output Writing / Speaking
  const [writingText, setWritingText] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');
  const [grading, setGrading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const goToStep = (next: 0 | 1 | 2) => {
    setStep(next);
    setSecondsLeft(STAGE_MINUTES[next] * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const docKey = activeDoc?.id || 'default';
  const currentQuestions = customQuestions[docKey] || practiceSet.questions;
  const docAnswers = answers[docKey] || {};

  const handleGenerateMore = async () => {
    if (!activeDoc) return;
    setGeneratingQuiz(true);
    setQuizError('');
    try {
      const qs = await generateInteractiveQuiz(
        settings.geminiApiKey,
        settings.geminiModel,
        activeDoc.name,
        activeDoc.skill,
        activeDoc.stage
      );
      setCustomQuestions((p) => ({ ...p, [docKey]: qs }));
      setAnswers((p) => ({ ...p, [docKey]: {} }));
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Lỗi sinh đề AI');
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const wordCount = writingText.trim() ? writingText.trim().split(/\s+/).length : 0;

  const handleGrade = async () => {
    if (!writingText.trim()) return;
    setGrading(true);
    setAiFeedback('');
    try {
      const fb = await gradeIeltsWriting(
        settings.geminiApiKey,
        settings.geminiModel,
        practiceSet.outputTask.prompt,
        writingText
      );
      setAiFeedback(fb);
    } catch (err) {
      setAiFeedback(err instanceof Error ? err.message : 'Lỗi chấm bài AI');
    } finally {
      setGrading(false);
    }
  };

  const toggleRecording = async () => {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
    } catch {
      alert('Vui lòng cấp quyền Micro để thu âm Speaking.');
    }
  };

  const handleFinishSession = () => {
    plan.lessons.forEach((doc) => {
      if (!(progress.completedDocs || []).includes(doc.id)) {
        toggleDocCompleted(doc.id);
      }
    });
    completeCurrentLessonDay(90);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col overflow-hidden">
      {/* Top Guided Bar */}
      <div className="border-b border-slate-800 bg-slate-900 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <div className="text-xs font-bold text-indigo-400">
            CHẾ ĐỘ HỌC DẪN DẮT 90 PHÚT • NGÀY {plan.dayNumber}/280 (TUẦN {plan.weekNumber})
          </div>
          <div className="flex items-center gap-2 mt-1">
            {[
              { id: 0, label: '1. Khởi động SRS (15p)' },
              { id: 1, label: '2. Lý thuyết & Bài tập (45p)' },
              { id: 2, label: '3. Thực hành Output (30p)' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => goToStep(s.id as 0 | 1 | 2)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  step === s.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl">
            <span className="font-mono text-lg font-bold text-emerald-400">
              {mm}:{ss}
            </span>
            <button
              onClick={() => setTimerRunning((r) => !r)}
              className="p-1 text-slate-300 hover:text-white"
            >
              {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
            title="Thoát chế độ dẫn dắt"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Guided Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-4xl w-full mx-auto space-y-6">
        {/* STEP 1: SRS 15m */}
        {step === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Chặng 1 (15p): Ôn tập ngắt quãng 1-3-7-14-30 ngày</h2>
              <span className="text-xs text-slate-400">Còn {dueCards.length} thẻ đến hạn</span>
            </div>

            {currentSrs ? (
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-6 text-center space-y-4">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-400">
                  {currentSrs.type.toUpperCase()} • {getIntervalLabel(currentSrs.stepIndex)}
                </span>
                <div className="text-2xl font-bold">{currentSrs.front}</div>
                {srsRevealed ? (
                  <div className="space-y-2 pt-3 border-t border-slate-800">
                    <div className="text-lg font-semibold text-emerald-400">{currentSrs.back}</div>
                    {currentSrs.structureNote && (
                      <div className="text-xs font-mono text-indigo-300">{currentSrs.structureNote}</div>
                    )}
                    {currentSrs.example && (
                      <div className="text-xs italic text-slate-400">"{currentSrs.example}"</div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => setSrsRevealed(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
                  >
                    <Eye className="w-4 h-4" /> Xem đáp án
                  </button>
                )}

                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      reviewSrsItem(currentSrs.id, false);
                      setSrsRevealed(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white text-xs font-semibold"
                  >
                    <RotateCcw className="w-4 h-4" /> Quên (Về 1 ngày)
                  </button>
                  <button
                    onClick={() => {
                      reviewSrsItem(currentSrs.id, true);
                      setSrsRevealed(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                  >
                    <Check className="w-4 h-4" /> Nhớ (Nhảy mốc tiếp)
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 space-y-2">
                <div className="text-emerald-400 font-bold">
                  Bạn đã ôn xong toàn bộ thẻ SRS đến hạn hôm nay!
                </div>
                <p className="text-xs text-slate-400">Hãy chuyển sang Chặng 2 để học lý thuyết và làm bài tập chính.</p>
              </div>
            )}

            <div className="flex justify-end">
              <button
                onClick={() => goToStep(1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
              >
                Sang Chặng 2: Lý thuyết &amp; Bài tập <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Theory + Quiz 45m */}
        {step === 1 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-lg font-bold">Chặng 2 (45p): Lý thuyết cô đọng &amp; Làm bài ngay</h2>
              <div className="flex gap-1.5 flex-wrap">
                {plan.lessons.map((l, idx) => (
                  <button
                    key={l.id}
                    onClick={() => setLessonIdx(idx)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      lessonIdx === idx
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Bài {idx + 1}: {l.skill}
                  </button>
                ))}
              </div>
            </div>

            {activeDoc && (
              <div className="space-y-4">
                <div className="text-sm font-semibold text-indigo-300">
                  Nguồn chuyển hóa: {activeDoc.name}
                </div>

                {/* Distilled Theory */}
                <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-4 space-y-1.5">
                  <div className="text-xs font-bold uppercase text-indigo-400">
                    Lý thuyết trọng tâm (Không cần mở sách)
                  </div>
                  {practiceSet.summaryNotes.map((n, i) => (
                    <div key={i} className="text-xs sm:text-sm text-slate-200">
                      • {n}
                    </div>
                  ))}
                </div>

                {/* AI Generate 10 more */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="text-sm font-bold">
                    Bài tập thực hành ({Object.keys(docAnswers).length}/{currentQuestions.length} câu)
                  </div>
                  <button
                    onClick={handleGenerateMore}
                    disabled={generatingQuiz}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {generatingQuiz ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    {generatingQuiz ? 'Đang tạo 10 câu...' : 'AI tạo thêm 10 câu mới'}
                  </button>
                </div>
                {quizError && <div className="text-xs text-rose-400">{quizError}</div>}

                {/* Questions */}
                <div className="space-y-3">
                  {currentQuestions.map((q, qIdx) => {
                    const picked = docAnswers[qIdx];
                    return (
                      <div
                        key={qIdx}
                        className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2"
                      >
                        <div className="text-sm font-semibold">
                          Câu {qIdx + 1}: {q.question}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => {
                            const isPicked = picked === oIdx;
                            const isCorrect = oIdx === q.correctIndex;
                            let cls = 'bg-slate-900 border border-slate-800 hover:border-indigo-500';
                            if (picked !== undefined) {
                              if (isCorrect) cls = 'bg-emerald-500/20 border border-emerald-500 text-emerald-400 font-semibold';
                              else if (isPicked) cls = 'bg-rose-500/20 border border-rose-500 text-rose-400';
                            }
                            return (
                              <button
                                key={oIdx}
                                onClick={() =>
                                  setAnswers((p) => ({
                                    ...p,
                                    [docKey]: { ...(p[docKey] || {}), [qIdx]: oIdx },
                                  }))
                                }
                                className={`text-left px-3 py-2 rounded-xl text-xs transition ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {picked !== undefined && (
                          <div className="text-xs text-slate-300 bg-slate-900 p-2 rounded-lg">
                            💡 {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                onClick={() => goToStep(2)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
              >
                Sang Chặng 3: Thực hành Output <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Output Practice 30m */}
        {step === 2 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
            <h2 className="text-lg font-bold">
              Chặng 3 (30p): Thực hành Output &amp; Chốt bài Ngày {plan.dayNumber}
            </h2>

            <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-4 space-y-2">
              <div className="text-xs font-bold uppercase text-amber-400">
                Nhiệm vụ thực hành ({practiceSet.outputTask.type === 'writing' ? 'Writing' : 'Speaking'})
              </div>
              <p className="text-sm text-slate-200">{practiceSet.outputTask.prompt}</p>
              <div className="text-xs text-slate-400 space-y-0.5 pt-1">
                {practiceSet.outputTask.checklist.map((c, idx) => (
                  <div key={idx}>✓ {c}</div>
                ))}
              </div>
            </div>

            {practiceSet.outputTask.type === 'writing' ? (
              <div className="space-y-3">
                <textarea
                  value={writingText}
                  onChange={(e) => setWritingText(e.target.value)}
                  rows={6}
                  placeholder="Viết bài thực hành của bạn tại đây..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-sm outline-none"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Số từ: {wordCount} words</span>
                  <button
                    onClick={handleGrade}
                    disabled={grading || !writingText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {grading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    Chấm &amp; Sửa bài bằng Gemini AI
                  </button>
                </div>
                {aiFeedback && (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs whitespace-pre-wrap text-slate-200 max-h-60 overflow-y-auto">
                    {aiFeedback}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center py-6 space-y-3">
                <button
                  onClick={toggleRecording}
                  className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition ${
                    recording ? 'bg-rose-600 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-500'
                  }`}
                >
                  {recording ? <Square className="w-6 h-6" /> : <Mic className="w-7 h-7" />}
                </button>
                <div className="text-xs text-slate-300">
                  {recording ? 'Đang thu âm... Nhấn để dừng' : 'Nhấn Micro để thu âm bài nói'}
                </div>
                {recordedUrl && <audio src={recordedUrl} controls className="w-full max-w-md" />}
              </div>
            )}

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between flex-wrap gap-3">
              <p className="text-xs text-slate-400">
                * Nếu bạn chưa xong hôm nay, đừng lo — Ngày {plan.dayNumber} sẽ tự động giữ lại cho ngày mai!
              </p>
              <button
                onClick={handleFinishSession}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-lg"
              >
                <CheckCircle2 className="w-5 h-5" />
                Hoàn thành Ngày {plan.dayNumber} &amp; Mở khóa Ngày {Math.min(280, plan.dayNumber + 1)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
