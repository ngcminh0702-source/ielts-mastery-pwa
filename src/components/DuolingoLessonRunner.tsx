import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Turtle, Volume2, X, XCircle } from 'lucide-react';
import { DuolingoExercise, DuolingoLessonNode } from '../data/duolingoPath';
import { useApp } from '../context/AppContext';

interface Props {
  lesson: DuolingoLessonNode;
  dayNumber: number;
  isCurrentActiveDay: boolean;
  onClose: () => void;
}

function shuffleWords(sentence: string): { id: number; word: string }[] {
  const words = sentence.split(/\s+/).map((w, i) => ({ id: i, word: w }));
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
  return words;
}

function speakText(text: string, rate = 1) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  u.rate = rate;
  window.speechSynthesis.speak(u);
}

export const DuolingoLessonRunner: React.FC<Props> = ({
  lesson,
  dayNumber,
  isCurrentActiveDay,
  onClose,
}) => {
  const { todayActiveSeconds, isStudyingActive, completeCurrentLessonDay } = useApp();
  const [idx, setIdx] = useState(0);
  const [checked, setChecked] = useState<null | boolean>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  // Per-question user input states
  const [selectedMcq, setSelectedMcq] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [pickedTiles, setPickedTiles] = useState<{ id: number; word: string }[]>([]);

  const total = lesson.exercises.length;
  const ex: DuolingoExercise | undefined = lesson.exercises[idx];

  const shuffledPool = useMemo(() => {
    if (ex?.kind === 'order' && ex.targetSentence) {
      return shuffleWords(ex.targetSentence);
    }
    return [];
  }, [ex]);

  useEffect(() => {
    setSelectedMcq(null);
    setTypedAnswer('');
    setPickedTiles([]);
    setChecked(null);
  }, [idx]);

  const activeMin = Math.floor(todayActiveSeconds / 60);
  const activeSec = todayActiveSeconds % 60;

  const canCheck = useMemo(() => {
    if (!ex) return false;
    if (ex.kind === 'mcq' || (ex.kind === 'listen' && ex.options)) return selectedMcq !== null;
    if (ex.kind === 'fill' || (ex.kind === 'listen' && ex.acceptedAnswers)) {
      return typedAnswer.trim().length > 0;
    }
    if (ex.kind === 'order') return pickedTiles.length > 0;
    return false;
  }, [ex, selectedMcq, typedAnswer, pickedTiles]);

  const handleCheck = () => {
    if (!ex) return;
    let ok = false;
    if (ex.kind === 'mcq' || (ex.kind === 'listen' && ex.options)) {
      ok = selectedMcq === ex.correctIndex;
    } else if (ex.kind === 'fill' || (ex.kind === 'listen' && ex.acceptedAnswers)) {
      const clean = typedAnswer.trim().toLowerCase();
      ok = (ex.acceptedAnswers || []).some((a) => a.toLowerCase() === clean);
    } else if (ex.kind === 'order' && ex.targetSentence) {
      const built = pickedTiles.map((t) => t.word).join(' ').trim();
      ok = built.toLowerCase() === ex.targetSentence.trim().toLowerCase();
    }
    setChecked(ok);
    if (ok) setCorrectCount((c) => c + 1);
  };

  const handleNext = () => {
    if (idx + 1 < total) {
      setIdx((i) => i + 1);
    } else {
      setFinished(true);
    }
  };

  const handleCompleteLesson = () => {
    if (isCurrentActiveDay) {
      completeCurrentLessonDay(0); // Time is already auto-tracked every minute!
    }
    onClose();
  };

  const progressPct = finished ? 100 : Math.round(((idx + (checked !== null ? 1 : 0)) / total) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Progress Bar + Auto Timer */}
      <div className="max-w-3xl w-full mx-auto px-4 pt-4 pb-2 flex items-center gap-3">
        <button
          onClick={onClose}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
          title="Thoát bài học"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
            isStudyingActive
              ? 'bg-emerald-500/15 text-emerald-400'
              : 'bg-amber-500/15 text-amber-400'
          }`}
          title="Tự động tính giờ khi bạn thao tác, tự tạm dừng khi rời màn hình"
        >
          <Clock className="w-3.5 h-3.5" />
          {String(activeMin).padStart(2, '0')}:{String(activeSec).padStart(2, '0')}
        </div>
      </div>

      {/* Main Card Area */}
      <div className="flex-1 overflow-y-auto max-w-2xl w-full mx-auto px-4 py-4 flex flex-col justify-center">
        {!finished && ex ? (
          <div className="space-y-5">
            {/* Logic Brief on Question 1 */}
            {idx === 0 && (
              <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 space-y-1.5">
                <div className="text-xs font-bold uppercase text-indigo-400">
                  {lesson.title} • {lesson.sourceBook}
                </div>
                {lesson.logicTips.map((tip, i) => (
                  <div key={i} className="text-xs text-slate-200">
                    • {tip}
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1">
              <div className="text-xs font-bold uppercase text-slate-400">
                Câu {idx + 1} / {total}
              </div>
              <h2 className="text-lg sm:text-xl font-bold leading-snug">{ex.prompt}</h2>
              {ex.formulaHint && (
                <div className="inline-block text-xs font-mono bg-slate-900 border border-slate-800 text-indigo-300 px-2.5 py-1 rounded-lg mt-1">
                  💡 Công thức: {ex.formulaHint}
                </div>
              )}
            </div>

            {/* Audio controls for Listen */}
            {ex.kind === 'listen' && ex.audioText && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => speakText(ex.audioText!, 1)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow"
                >
                  <Volume2 className="w-5 h-5" /> Nghe (1.0x)
                </button>
                <button
                  onClick={() => speakText(ex.audioText!, 0.72)}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs"
                  title="Nghe chậm"
                >
                  <Turtle className="w-4 h-4 text-emerald-400" /> Nghe chậm
                </button>
              </div>
            )}

            {/* MCQ Options */}
            {(ex.kind === 'mcq' || (ex.kind === 'listen' && ex.options)) && ex.options && (
              <div className="space-y-2.5">
                {ex.options.map((opt, oIdx) => {
                  const picked = selectedMcq === oIdx;
                  const isCorrect = oIdx === ex.correctIndex;
                  let cls =
                    'border-slate-800 bg-slate-900 hover:border-indigo-500/60 text-slate-200';
                  if (checked !== null) {
                    if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-300';
                    else if (picked) cls = 'border-rose-500 bg-rose-500/15 text-rose-300';
                  } else if (picked) {
                    cls = 'border-indigo-500 bg-indigo-500/20 text-white';
                  }
                  return (
                    <button
                      key={oIdx}
                      disabled={checked !== null}
                      onClick={() => setSelectedMcq(oIdx)}
                      className={`w-full text-left p-4 rounded-2xl border-2 text-sm font-medium transition flex items-center gap-3 ${cls}`}
                    >
                      <span className="w-6 h-6 rounded-lg border border-current flex items-center justify-center text-xs font-bold shrink-0">
                        {oIdx + 1}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Fill-in-the-blank */}
            {(ex.kind === 'fill' || (ex.kind === 'listen' && ex.acceptedAnswers)) && (
              <div className="space-y-3">
                {ex.sentenceWithBlank && (
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-base leading-relaxed">
                    {ex.sentenceWithBlank}
                  </div>
                )}
                <input
                  value={typedAnswer}
                  disabled={checked !== null}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && canCheck && checked === null) handleCheck();
                  }}
                  placeholder="Gõ đáp án của bạn..."
                  className="w-full rounded-2xl bg-slate-900 border-2 border-slate-700 focus:border-indigo-500 px-4 py-3 text-base outline-none"
                  autoFocus
                />
              </div>
            )}

            {/* Word-Tile Ordering (Duolingo Style) */}
            {ex.kind === 'order' && (
              <div className="space-y-4">
                {/* Answer tray */}
                <div className="min-h-[72px] p-3 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/60 flex flex-wrap gap-2 items-center">
                  {pickedTiles.length === 0 ? (
                    <span className="text-xs text-slate-500">
                      Bấm vào các mảnh từ bên dưới theo đúng thứ tự câu...
                    </span>
                  ) : (
                    pickedTiles.map((tile) => (
                      <button
                        key={tile.id}
                        disabled={checked !== null}
                        onClick={() =>
                          setPickedTiles((p) => p.filter((t) => t.id !== tile.id))
                        }
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold shadow"
                      >
                        {tile.word}
                      </button>
                    ))
                  )}
                </div>

                {/* Word pool */}
                <div className="flex flex-wrap gap-2 justify-center">
                  {shuffledPool.map((tile) => {
                    const used = pickedTiles.some((t) => t.id === tile.id);
                    return (
                      <button
                        key={tile.id}
                        disabled={used || checked !== null}
                        onClick={() => setPickedTiles((p) => [...p, tile])}
                        className={`px-3.5 py-2 rounded-xl border-2 text-sm font-semibold transition ${
                          used
                            ? 'border-slate-800 bg-slate-900 text-transparent select-none'
                            : 'border-slate-700 bg-slate-800 hover:border-indigo-500 text-slate-100'
                        }`}
                      >
                        {tile.word}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Celebration Screen */
          <div className="text-center space-y-5 py-8">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <Award className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-extrabold text-emerald-400">
              Hoàn thành {lesson.title}!
            </h2>
            <p className="text-sm text-slate-300">
              Độ chính xác: <strong>{Math.round((correctCount / total) * 100)}%</strong> ({correctCount}/{total} câu đúng)
            </p>
            <button
              onClick={handleCompleteLesson}
              className="px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base shadow-lg transition"
            >
              {isCurrentActiveDay
                ? `Mở khóa Bài Ngày ${dayNumber + 1}`
                : 'Quay lại Bản đồ học tập'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Check / Continue Bar */}
      {!finished && ex && (
        <div
          className={`border-t px-4 py-4 transition ${
            checked === true
              ? 'border-emerald-500/40 bg-emerald-950/60'
              : checked === false
              ? 'border-rose-500/40 bg-rose-950/60'
              : 'border-slate-800 bg-slate-900'
          }`}
        >
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            {checked !== null ? (
              <div className="flex-1 min-w-[200px] space-y-1">
                <div
                  className={`flex items-center gap-2 font-bold text-sm ${
                    checked ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {checked ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" /> Chính xác!
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5" /> Chưa đúng!
                      {ex.targetSentence && (
                        <span className="text-slate-200 font-normal ml-1">
                          Đáp án: <strong>{ex.targetSentence}</strong>
                        </span>
                      )}
                      {ex.acceptedAnswers && (
                        <span className="text-slate-200 font-normal ml-1">
                          Đáp án: <strong>{ex.acceptedAnswers.join(' / ')}</strong>
                        </span>
                      )}
                    </>
                  )}
                </div>
                <div className="text-xs text-slate-300">{ex.explanation}</div>
              </div>
            ) : (
              <div className="text-xs text-slate-400">
                Chọn hoặc hoàn thành câu trả lời rồi bấm Kiểm tra
              </div>
            )}

            {checked === null ? (
              <button
                onClick={handleCheck}
                disabled={!canCheck}
                className="px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-sm transition ml-auto"
              >
                KIỂM TRA
              </button>
            ) : (
              <button
                onClick={handleNext}
                className={`px-7 py-3 rounded-2xl font-bold text-sm text-white transition ml-auto ${
                  checked ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                {idx + 1 < total ? 'TIẾP TỤC' : 'XEM KẾT QUẢ'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
