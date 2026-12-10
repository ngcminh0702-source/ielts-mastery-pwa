import React, { useState } from 'react';
import { CheckCircle2, Loader2, Sparkles, X } from 'lucide-react';
import { DriveResource } from '../types';
import { getPracticeSetForDoc, QuizQuestion } from '../data/dailyExercises';
import { generateInteractiveQuiz } from '../services/gemini';
import { useApp } from '../context/AppContext';

interface Props {
  doc: DriveResource;
  onClose: () => void;
}

export const DailyPracticeModal: React.FC<Props> = ({ doc, onClose }) => {
  const { settings, progress, toggleDocCompleted } = useApp();
  const baseSet = getPracticeSetForDoc(doc.stage, doc.skill);
  const [questions, setQuestions] = useState<QuizQuestion[]>(baseSet.questions);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');

  const isDone = (progress.completedDocs || []).includes(doc.id);
  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleGenerateAiQuiz = async () => {
    setGenerating(true);
    setGenError('');
    try {
      const newQs = await generateInteractiveQuiz(
        settings.geminiApiKey,
        settings.geminiModel,
        doc.name,
        doc.skill,
        doc.stage
      );
      setQuestions(newQs);
      setAnswers({});
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Lỗi tạo bài tập AI');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl p-5 sm:p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">
              {doc.skill} • GĐ {doc.stage} • {doc.category}
            </span>
            <h3 className="text-lg font-bold mt-1.5">{doc.name}</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {baseSet.unitTitle} • Thời lượng ước tính: ~{baseSet.estimatedMinutes} phút
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Distilled Knowledge Notes */}
        <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-4 space-y-1.5">
          <div className="text-xs font-bold uppercase text-indigo-400">
            Kiến thức cốt lõi rút gọn (Làm bài ngay)
          </div>
          {baseSet.summaryNotes.map((note, idx) => (
            <div key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              • {note}
            </div>
          ))}
        </div>

        {/* AI Generate More */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="text-sm font-bold">
            Bài tập thực hành ({answeredCount}/{questions.length} đã làm • Đúng {correctCount})
          </div>
          <button
            onClick={handleGenerateAiQuiz}
            disabled={generating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition disabled:opacity-50"
          >
            {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {generating ? 'Đang sinh 10 câu...' : 'AI tạo thêm 10 câu mới từ tài liệu này'}
          </button>
        </div>
        {genError && <div className="text-xs text-rose-400">{genError}</div>}

        {/* Questions */}
        <div className="space-y-4">
          {questions.map((q, qIdx) => {
            const picked = answers[qIdx];
            return (
              <div
                key={qIdx}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 space-y-2.5"
              >
                <div className="text-sm font-semibold">
                  Câu {qIdx + 1}: {q.question}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let cls =
                      'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500';
                    if (picked !== undefined) {
                      if (isCorrect) {
                        cls = 'bg-emerald-500/20 border border-emerald-500 text-emerald-400 font-semibold';
                      } else if (isPicked) {
                        cls = 'bg-rose-500/20 border border-rose-500 text-rose-400';
                      }
                    }
                    return (
                      <button
                        key={optIdx}
                        onClick={() => setAnswers((p) => ({ ...p, [qIdx]: optIdx }))}
                        className={`text-left px-3 py-2 rounded-xl text-xs transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {picked !== undefined && (
                  <div className="text-xs text-slate-500 dark:text-slate-300 bg-slate-200/70 dark:bg-slate-900 p-2.5 rounded-lg">
                    💡 {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={() => toggleDocCompleted(doc.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition ${
              isDone
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-600 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isDone ? 'Đã hoàn thành bài học này' : 'Đánh dấu Hoàn thành bài học'}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
