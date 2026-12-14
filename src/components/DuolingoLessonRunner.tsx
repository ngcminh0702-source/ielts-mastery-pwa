import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  LayoutGrid,
  Lightbulb,
  Loader2,
  Mic,
  RotateCcw,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { DuolingoExercise, DuolingoLessonNode, getResolvedTheoryCard } from '../data/duolingoPath';
import { SmartAudioPlayer } from './SmartAudioPlayer';
import { useApp } from '../context/AppContext';
import { generateInteractiveQuiz, gradeIeltsWriting, reviewWritingOutline } from '../services/gemini';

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
  const { settings, todayActiveSeconds, isStudyingActive, completeCurrentLessonDay, addSrsItem } = useApp();

  const resumeKey = `ielts_lesson_resume_v1_${lesson.lessonNumber}`;
  const completedKey = `ielts_lesson_completed_v1_${lesson.lessonNumber}`;
  const loadSavedProgress = () => {
    try {
      const raw = localStorage.getItem(resumeKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        secIdx: number;
        exIdx: number;
        correctCount: number;
        answeredTotal: number;
        answeredMap?: Record<string, boolean>;
      };
      if (
        typeof parsed.secIdx === 'number' &&
        parsed.secIdx >= 0 &&
        parsed.secIdx < lesson.sections.length
      ) {
        return parsed;
      }
    } catch {
      // ignore corrupted storage
    }
    return null;
  };
  const initialSaved = useMemo(loadSavedProgress, [resumeKey, lesson.sections.length]);

  const [secIdx, setSecIdx] = useState(initialSaved?.secIdx ?? 0);
  const [exIdx, setExIdx] = useState(initialSaved?.exIdx ?? 0);
  const [checked, setChecked] = useState<null | boolean>(null);
  const [answeredMap, setAnsweredMap] = useState<Record<string, boolean>>(
    initialSaved?.answeredMap ?? {}
  );
  const [showMap, setShowMap] = useState(false);
  const [finished, setFinished] = useState(false);
  const [theoryReadySections, setTheoryReadySections] = useState<Record<string, boolean>>(() => {
    // If resuming mid-section (exIdx > 0), mark that initial section as already read
    if (initialSaved && initialSaved.exIdx > 0) {
      const s = lesson.sections[initialSaved.secIdx];
      return s ? { [s.id]: true } : {};
    }
    return {};
  });
  const [forceShowTheory, setForceShowTheory] = useState(false);

  const answeredKeys = useMemo(() => Object.keys(answeredMap), [answeredMap]);
  const answeredTotal = answeredKeys.length;
  const correctCount = useMemo(
    () => answeredKeys.filter((k) => answeredMap[k] === true).length,
    [answeredKeys, answeredMap]
  );

  // Per-exercise input
  const [selectedMcq, setSelectedMcq] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [pickedTiles, setPickedTiles] = useState<{ id: number; word: string }[]>([]);

  // Extra AI-generated exercises per section
  const [extraExercises, setExtraExercises] = useState<Record<string, DuolingoExercise[]>>({});
  const [generatingAi, setGeneratingAi] = useState(false);

  // Section 5 Writing / Speaking
  const [writingText, setWritingText] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');
  const [grading, setGrading] = useState(false);
  const [checkingOutline, setCheckingOutline] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Writing Timer (20m Task 1 / 40m Task 2)
  const [writingTimerSec, setWritingTimerSec] = useState<number>(20 * 60);
  const [writingTimerRunning, setWritingTimerRunning] = useState(false);

  // Speaking Part 2 Cue Card Timer (1m prep -> 2m speak)
  const [cuePhase, setCuePhase] = useState<'idle' | 'prep' | 'speak' | 'done'>('idle');
  const [cueSec, setCueSec] = useState<number>(60);

  useEffect(() => {
    if (!writingTimerRunning) return;
    const id = window.setInterval(() => {
      setWritingTimerSec((s) => {
        if (s <= 1) {
          setWritingTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [writingTimerRunning]);

  useEffect(() => {
    if (cuePhase !== 'prep' && cuePhase !== 'speak') return;
    const id = window.setInterval(() => {
      setCueSec((s) => {
        if (s <= 1) {
          if (cuePhase === 'prep') {
            setCuePhase('speak');
            return 120;
          }
          setCuePhase('done');
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
            setRecording(false);
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [cuePhase]);

  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const writingWordCount = useMemo(
    () => (writingText.trim() ? writingText.trim().split(/\s+/).length : 0),
    [writingText]
  );

  const section = lesson.sections[secIdx];
  const resolvedTheory = useMemo(() => getResolvedTheoryCard(section, lesson), [section, lesson]);
  const showingTheory = !finished && (forceShowTheory || !theoryReadySections[section.id]);
  const exercises = useMemo(
    () => [...section.exercises, ...(extraExercises[section.id] || [])],
    [section, extraExercises]
  );
  const ex = exercises[exIdx];

  const totalExercisesInLesson = useMemo(
    () =>
      lesson.sections.reduce(
        (sum, s) => sum + s.exercises.length + (extraExercises[s.id]?.length || 0),
        0
      ),
    [lesson.sections, extraExercises]
  );

  const completedBeforeThisSec = useMemo(() => {
    return answeredTotal;
  }, [answeredTotal]);

  const unansweredCount = Math.max(0, totalExercisesInLesson - answeredTotal);

  const jumpToFirstUnanswered = () => {
    for (let si = 0; si < lesson.sections.length; si++) {
      const s = lesson.sections[si];
      const len = s.exercises.length + (extraExercises[s.id]?.length || 0);
      for (let ei = 0; ei < len; ei++) {
        if (answeredMap[`${si}-${ei}`] === undefined) {
          setFinished(false);
          setSecIdx(si);
          setExIdx(ei);
          setShowMap(false);
          return true;
        }
      }
    }
    return false;
  };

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
  }, [secIdx, exIdx]);

  // Auto-save mid-lesson progress IMMEDIATELY after every answer or move
  useEffect(() => {
    if (finished && unansweredCount === 0) {
      localStorage.setItem(completedKey, 'true');
    }
    try {
      localStorage.setItem(
        resumeKey,
        JSON.stringify({ secIdx, exIdx, correctCount, answeredTotal, answeredMap })
      );
    } catch {
      // ignore quota errors
    }
  }, [resumeKey, completedKey, secIdx, exIdx, correctCount, answeredTotal, answeredMap, finished, unansweredCount]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (!finished && checked === null && (ex?.kind === 'fill' || (ex?.kind === 'listen' && ex?.acceptedAnswers))) {
      // Focus input nicely on desktop without jarring mobile keyboards
      if (window.matchMedia('(min-width: 768px)').matches) {
        inputRef.current?.focus();
      }
    }
  }, [secIdx, exIdx, checked, finished, ex]);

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
    const key = `${secIdx}-${exIdx}`;
    setAnsweredMap((prev) => {
      const next = { ...prev, [key]: ok };
      // Synchronously persist so closing immediately never loses this answer
      try {
        localStorage.setItem(
          resumeKey,
          JSON.stringify({ secIdx, exIdx, answeredMap: next, answeredTotal: Object.keys(next).length })
        );
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleNext = () => {
    if (exIdx + 1 < exercises.length) {
      setExIdx((i) => i + 1);
    } else if (secIdx + 1 < lesson.sections.length) {
      setSecIdx((s) => s + 1);
      setExIdx(0);
    } else {
      setFinished(true);
    }
  };

  // Global Enter shortcut: 1st Enter submits (Check), 2nd Enter advances (Next)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.isContentEditable)) return;

      if (!finished && ex) {
        if (checked === null) {
          if (canCheck) {
            e.preventDefault();
            handleCheck();
          }
        } else {
          e.preventDefault();
          handleNext();
        }
      } else if (finished) {
        e.preventDefault();
        if (unansweredCount === 0) {
          localStorage.setItem(completedKey, 'true');
        }
        if (isCurrentActiveDay && unansweredCount === 0) completeCurrentLessonDay(0);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const isOutputSkill = section.skill === 'Writing' || section.skill === 'Speaking';
  const aiCount = isOutputSkill ? 1 : 5;

  const handleGenerateAiSection = async () => {
    setGeneratingAi(true);
    try {
      const qs = await generateInteractiveQuiz(
        settings.geminiApiKey,
        settings.geminiModel,
        `${lesson.sourceBook} — ${section.sectionLabel}`,
        section.skill,
        lesson.stage,
        aiCount
      );
      const converted: DuolingoExercise[] = qs.map((q) => ({
        kind: 'mcq',
        prompt: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      }));
      setExtraExercises((p) => ({
        ...p,
        [section.id]: [...(p[section.id] || []), ...converted],
      }));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Lỗi gọi Gemini AI');
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleGradeWriting = async () => {
    if (!writingText.trim()) return;
    setGrading(true);
    setAiFeedback('');
    try {
      const fb = await gradeIeltsWriting(
        settings.geminiApiKey,
        settings.geminiModel,
        section.writingPrompt || lesson.title,
        writingText
      );
      setAiFeedback(fb);
    } catch (err) {
      setAiFeedback(err instanceof Error ? err.message : 'Lỗi chấm bài AI');
    } finally {
      setGrading(false);
    }
  };

  const handleReviewOutline = async () => {
    setCheckingOutline(true);
    setAiFeedback('');
    try {
      const fb = await reviewWritingOutline(
        settings.geminiApiKey,
        settings.geminiModel,
        section.writingPrompt || lesson.title,
        writingText
      );
      setAiFeedback(fb);
    } catch (err) {
      setAiFeedback(err instanceof Error ? err.message : 'Lỗi gợi ý dàn ý AI');
    } finally {
      setCheckingOutline(false);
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

  const progressPct = finished
    ? 100
    : Math.round((completedBeforeThisSec / Math.max(1, totalExercisesInLesson)) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Progress & Section Pills */}
      <div className="border-b border-slate-800 bg-slate-900/95 px-3 sm:px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5 space-y-2.5">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <button
            onClick={() => setShowMap(true)}
            title="Xem tất cả các câu trong bài"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 shrink-0"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              {answeredTotal}/{totalExercisesInLesson}
            </span>
          </button>

          <div
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold shrink-0 ${
              isStudyingActive
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-amber-500/15 text-amber-400'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {String(activeMin).padStart(2, '0')}:{String(activeSec).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* 5 Section Tabs */}
        <div className="max-w-4xl mx-auto flex gap-1.5 overflow-x-auto pb-0.5">
          {lesson.sections.map((s, i) => (
            <button
              key={s.id}
              onClick={() => {
                setFinished(false);
                setSecIdx(i);
                setExIdx(0);
              }}
              className={`shrink-0 px-3 py-1 rounded-lg text-[11px] font-bold transition ${
                secIdx === i && !finished
                  ? 'bg-indigo-600 text-white'
                  : i < secIdx || finished
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {s.sectionLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
        {showingTheory ? (
          <div className="space-y-4">
            {/* Theory-First Bilingual Card */}
            <div className="rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-900 p-5 space-y-4 shadow-xl">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    <BookOpen className="w-3.5 h-3.5" />
                    Bước 1: Học Lý Thuyết Song Ngữ trước khi làm bài
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    {resolvedTheory.title}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {lesson.title} • Nguồn: {lesson.sourceBook}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setTheoryReadySections((prev) => ({ ...prev, [section.id]: true }));
                    setForceShowTheory(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
                >
                  Vào làm bài ngay <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Bilingual Summary */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-1">
                  <div className="text-[10px] font-bold uppercase text-sky-400">English Overview</div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {resolvedTheory.bilingualSummary.en}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-1">
                  <div className="text-[10px] font-bold uppercase text-emerald-400">Tóm tắt tư duy khối A (Tiếng Việt)</div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {resolvedTheory.bilingualSummary.vi}
                  </p>
                </div>
              </div>

              {/* Formulas / Core Rules */}
              {resolvedTheory.formulas && resolvedTheory.formulas.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase text-indigo-300">
                    📐 Công thức &amp; Quy tắc cốt lõi
                  </div>
                  <div className="space-y-2">
                    {resolvedTheory.formulas.map((f, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[11px] font-bold text-indigo-400">{f.label}</span>
                          {f.exampleEn && (
                            <button
                              onClick={() => speakText(f.exampleEn, 0.95)}
                              className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300"
                            >
                              <Volume2 className="w-3.5 h-3.5" /> Nghe ví dụ
                            </button>
                          )}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-white bg-indigo-500/10 border border-indigo-500/20 rounded-lg px-3 py-2">
                          {f.pattern}
                        </div>
                        {f.exampleEn && (
                          <div className="text-xs text-slate-200">
                            <span className="text-sky-400 font-semibold">EN:</span> {f.exampleEn}
                          </div>
                        )}
                        {f.exampleVi && (
                          <div className="text-xs text-slate-400">
                            <span className="text-emerald-400 font-semibold">VI:</span> {f.exampleVi}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Vocab & Paraphrase */}
              {resolvedTheory.keyVocab && resolvedTheory.keyVocab.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase text-emerald-300">
                    📚 Từ vựng &amp; Paraphrase trọng tâm (bấm loa để nghe / lưu SRS)
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {resolvedTheory.keyVocab.map((v, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-sm text-white">{v.term}</span>
                            {v.ipa && <span className="ml-1.5 text-[11px] text-slate-400">{v.ipa}</span>}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => speakText(v.term, 0.92)}
                              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400"
                              title="Nghe phát âm"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() =>
                                addSrsItem({
                                  type: 'vocab',
                                  front: v.term,
                                  back: v.meaningVi,
                                  example: v.exampleEn,
                                  structureNote: v.paraphrase ? `Paraphrase: ${v.paraphrase}` : undefined,
                                })
                              }
                              className="px-2 py-0.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 text-[10px] font-bold"
                            >
                              + SRS
                            </button>
                          </div>
                        </div>
                        <div className="text-xs text-emerald-300">{v.meaningVi}</div>
                        {v.paraphrase && (
                          <div className="text-[11px] text-amber-300">
                            ≈ Paraphrase: {v.paraphrase}
                          </div>
                        )}
                        {v.exampleEn && (
                          <div className="text-[11px] text-slate-400 italic">{v.exampleEn}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Idea Framework (for Writing / Speaking) */}
              {resolvedTheory.ideaFramework && resolvedTheory.ideaFramework.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase text-amber-300 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4" /> Khung tư duy ý tưởng khối A (Chống bí ý)
                  </div>
                  <div className="space-y-2">
                    {resolvedTheory.ideaFramework.map((idea, idx) => (
                      <div key={idx} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 space-y-1">
                        <div className="text-xs font-bold text-amber-300">{idea.angle}</div>
                        <div className="text-xs text-slate-300">{idea.hintVi}</div>
                        <div className="text-xs text-sky-300 italic">→ {idea.sampleEn}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* IELTS Exam Traps */}
              {resolvedTheory.examTraps && resolvedTheory.examTraps.length > 0 && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 space-y-1.5">
                  <div className="text-xs font-bold uppercase text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> Bẫy hay gặp trong đề IELTS thật
                  </div>
                  {resolvedTheory.examTraps.map((trap, idx) => (
                    <div key={idx} className="text-xs text-rose-100/90">
                      • {trap}
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs text-slate-400">
                  Phần thực hành gồm <strong>{exercises.length}</strong> câu hỏi. Bạn có thể bấm "Xem lại Lý thuyết" bất cứ lúc nào.
                </span>
                <button
                  onClick={() => {
                    setTheoryReadySections((prev) => ({ ...prev, [section.id]: true }));
                    setForceShowTheory(false);
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg"
                >
                  Đã nắm lý thuyết → Bắt đầu làm bài ({exercises.length} câu)
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : !finished && ex ? (
          <>
            {/* Section Logic Notes */}
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase text-indigo-400">
                  {section.sectionLabel} • {lesson.title}
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => setForceShowTheory(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30"
                  >
                    <BookOpen className="w-3 h-3" /> Xem lại Lý thuyết
                  </button>
                  <button
                    onClick={handleGenerateAiSection}
                    disabled={generatingAi}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50"
                  >
                    {generatingAi ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    {isOutputSkill ? 'AI thêm 1 câu cho phần này' : 'AI thêm 5 câu cho phần này'}
                  </button>
                </div>
              </div>
              {section.logicTips.map((tip, i) => (
                <div key={i} className="text-xs text-slate-200">
                  • {tip}
                </div>
              ))}
            </div>

            {/* Section 04: Reading Passage */}
            {section.readingPassage && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2.5">
                <div className="font-bold text-sm text-emerald-400">
                  📖 Bài đọc: {section.readingPassage.title}
                </div>
                <div className="space-y-2 text-sm leading-relaxed text-slate-200">
                  {section.readingPassage.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                {section.readingPassage.glossary && (
                  <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-2">
                    {section.readingPassage.glossary.map((g, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-indigo-300"
                      >
                        <strong>{g.term}:</strong> {g.meaning}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Section 05: Speaking Models & Cue Card Timer */}
            {(section.speakingModels || section.skill === 'Speaking') && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-bold uppercase text-amber-400">
                    🎙️ Speaking Part 2 Cue Card Timer &amp; Thu âm
                  </span>
                  <button
                    onClick={toggleRecording}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white ${
                      recording ? 'bg-rose-600 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-500'
                    }`}
                  >
                    {recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    {recording ? 'Dừng thu âm' : 'Thu âm giọng bạn'}
                  </button>
                </div>

                {/* Cue Card 1m prep -> 2m speak */}
                <div className="flex items-center justify-between flex-wrap gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold ${
                        cuePhase === 'prep'
                          ? 'bg-amber-500/20 text-amber-300'
                          : cuePhase === 'speak'
                          ? 'bg-emerald-500/20 text-emerald-300 animate-pulse'
                          : cuePhase === 'done'
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {cuePhase === 'prep'
                        ? 'Chuẩn bị (1p)'
                        : cuePhase === 'speak'
                        ? 'Đang nói (2p)'
                        : cuePhase === 'done'
                        ? 'Hết giờ!'
                        : 'Sẵn sàng'}
                    </span>
                    <span className="font-mono font-bold text-sm text-white">
                      {formatTimer(cuePhase === 'idle' ? 60 : cueSec)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={() => {
                        setCuePhase('prep');
                        setCueSec(60);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold"
                    >
                      1p Chuẩn bị
                    </button>
                    <button
                      onClick={() => {
                        setCuePhase('speak');
                        setCueSec(120);
                        if (!recording) toggleRecording();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
                    >
                      2p Nói + Thu âm
                    </button>
                    {cuePhase !== 'idle' && (
                      <button
                        onClick={() => {
                          setCuePhase('idle');
                          setCueSec(60);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {recordedUrl && <audio src={recordedUrl} controls className="w-full h-9" />}
                {section.speakingModels && (
                  <div className="space-y-2">
                    {section.speakingModels.map((m, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-950 text-xs space-y-1">
                        <div className="font-bold text-indigo-300">Q: {m.question}</div>
                        <div className="text-slate-300">A: {m.sampleAnswer}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {section.writingPrompt && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2.5">
                <div className="text-xs font-bold uppercase text-amber-400">
                  ✍️ Thực hành Writing: {section.writingPrompt}
                </div>

                {/* Writing Timer Bar: 20m Task 1 / 40m Task 2 */}
                <div className="flex items-center justify-between flex-wrap gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-400" />
                    <span className="font-mono font-bold text-sm text-white">
                      {formatTimer(writingTimerSec)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      • <strong>{writingWordCount}</strong> từ
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={() => {
                        setWritingTimerSec(20 * 60);
                        setWritingTimerRunning(true);
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 text-[11px] font-semibold text-slate-200"
                    >
                      20p Task 1
                    </button>
                    <button
                      onClick={() => {
                        setWritingTimerSec(40 * 60);
                        setWritingTimerRunning(true);
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 text-[11px] font-semibold text-slate-200"
                    >
                      40p Task 2
                    </button>
                    <button
                      onClick={() => setWritingTimerRunning((r) => !r)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold text-white ${
                        writingTimerRunning
                          ? 'bg-amber-600 hover:bg-amber-500'
                          : 'bg-emerald-600 hover:bg-emerald-500'
                      }`}
                    >
                      {writingTimerRunning ? 'Tạm dừng' : 'Bắt đầu'}
                    </button>
                  </div>
                </div>

                <textarea
                  value={writingText}
                  onChange={(e) => setWritingText(e.target.value)}
                  rows={5}
                  placeholder="Viết đoạn văn của bạn tại đây để Gemini chấm..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs outline-none"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleReviewOutline}
                    disabled={checkingOutline}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold disabled:opacity-50"
                    title="Chấm dàn ý hoặc để trống để AI gợi ý khung lập luận khối A"
                  >
                    {checkingOutline ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lightbulb className="w-3.5 h-3.5" />}
                    AI Gợi ý / Chấm Dàn Ý
                  </button>
                  <button
                    onClick={handleGradeWriting}
                    disabled={grading || !writingText.trim()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {grading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    Chấm bài AI (Từng câu + Band)
                  </button>
                </div>
                {aiFeedback && (
                  <div className="p-3 rounded-xl bg-slate-950 text-xs whitespace-pre-wrap text-slate-200 max-h-72 overflow-y-auto leading-relaxed">
                    {aiFeedback}
                  </div>
                )}
              </div>
            )}

            {/* Current Exercise */}
            <div className="space-y-4 pt-1">
              <div className="text-xs font-bold uppercase text-slate-400">
                Bài tập {exIdx + 1} / {exercises.length} ({section.sectionLabel})
              </div>
              <h2 className="text-lg font-bold leading-snug">{ex.prompt}</h2>

              {ex.kind === 'listen' && ex.audioText && (
                <SmartAudioPlayer
                  audioId={`lesson_${lesson.lessonNumber}_${section.id}_ex_${exIdx}`}
                  label={`Audio câu ${exIdx + 1}`}
                  defaultAudioUrl={section.audioUrl}
                  fallbackTtsText={ex.audioText}
                  compact
                />
              )}

              {(ex.kind === 'mcq' || (ex.kind === 'listen' && ex.options)) && ex.options && (
                <div className="space-y-2">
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
                        className={`w-full text-left p-3.5 rounded-2xl border-2 text-sm font-medium transition flex items-center gap-3 ${cls}`}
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

              {(ex.kind === 'fill' || (ex.kind === 'listen' && ex.acceptedAnswers)) && (
                <div className="space-y-2.5">
                  {ex.sentenceWithBlank && (
                    <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-base">
                      {ex.sentenceWithBlank}
                    </div>
                  )}
                  <input
                    ref={inputRef}
                    value={typedAnswer}
                    disabled={checked !== null}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    enterKeyHint={checked === null ? 'done' : 'next'}
                    placeholder="Gõ đáp án của bạn..."
                    className="w-full rounded-2xl bg-slate-900 border-2 border-slate-700 focus:border-indigo-500 px-4 py-3 text-base outline-none"
                  />
                </div>
              )}

              {ex.kind === 'order' && (
                <div className="space-y-3">
                  <div className="min-h-[68px] p-3 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/60 flex flex-wrap gap-2 items-center">
                    {pickedTiles.length === 0 ? (
                      <span className="text-xs text-slate-500">
                        Bấm vào các mảnh từ bên dưới theo đúng thứ tự...
                      </span>
                    ) : (
                      pickedTiles.map((tile) => (
                        <button
                          key={tile.id}
                          disabled={checked !== null}
                          onClick={() => setPickedTiles((p) => p.filter((t) => t.id !== tile.id))}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
                        >
                          {tile.word}
                        </button>
                      ))
                    )}
                  </div>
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
          </>
        ) : (
          <div className="text-center space-y-5 py-10">
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${
                unansweredCount === 0
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              <Award className="w-10 h-10" />
            </div>
            <h2
              className={`text-2xl font-extrabold ${
                unansweredCount === 0 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {unansweredCount === 0
                ? `Hoàn thành 100% — ${lesson.title}!`
                : `Bạn còn ${unansweredCount} câu chưa làm`}
            </h2>
            <p className="text-sm text-slate-300">
              Đã làm: <strong>{answeredTotal}/{totalExercisesInLesson}</strong> câu • Độ chính xác:{' '}
              <strong>
                {answeredTotal ? Math.round((correctCount / answeredTotal) * 100) : 0}%
              </strong>{' '}
              ({correctCount}/{answeredTotal} câu đúng)
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {unansweredCount > 0 && (
                <button
                  onClick={jumpToFirstUnanswered}
                  className="px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg"
                >
                  Quay lại {unansweredCount} câu chưa làm
                </button>
              )}
              <button
                onClick={() => {
                  if (unansweredCount === 0) {
                    localStorage.setItem(completedKey, 'true');
                    if (isCurrentActiveDay) completeCurrentLessonDay(0);
                  }
                  onClose();
                }}
                className="px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg"
              >
                {unansweredCount === 0
                  ? isCurrentActiveDay
                    ? `Hoàn tất & Sang LESSON ${String(dayNumber + 1).padStart(2, '0')}`
                    : 'Quay lại Bản đồ học tập'
                  : 'Lưu & Quay lại sau'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      {!finished && !showingTheory && ex && (
        <div
          className={`border-t px-3 sm:px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] ${
            checked === true
              ? 'border-emerald-500/40 bg-emerald-950/60'
              : checked === false
              ? 'border-rose-500/40 bg-rose-950/60'
              : 'border-slate-800 bg-slate-900'
          }`}
        >
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-4 flex-wrap">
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
              <div className="text-[11px] sm:text-xs text-slate-400">
                <span className="hidden sm:inline">Làm hết 5 Section • </span>Tự động lưu sau mỗi câu
              </div>
            )}

            {checked === null ? (
              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-1 px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm"
                >
                  <SkipForward className="w-4 h-4" />
                  Bỏ qua
                </button>
                <button
                  onClick={handleCheck}
                  disabled={!canCheck}
                  className="px-6 sm:px-7 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-sm"
                >
                  KIỂM TRA <span className="hidden md:inline text-[10px] opacity-75 ml-1">(Enter)</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleNext}
                className={`px-6 sm:px-7 py-2.5 rounded-2xl font-bold text-sm text-white ml-auto ${
                  checked ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                {exIdx + 1 < exercises.length
                  ? 'CÂU TIẾP'
                  : secIdx + 1 < lesson.sections.length
                  ? 'SANG SECTION TIẾP'
                  : 'HOÀN THÀNH LESSON'}
                <span className="hidden md:inline text-[10px] opacity-75 ml-1">(Enter)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Question Overview Map Modal */}
      {showMap && (
        <div
          className="fixed inset-0 z-60 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowMap(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[82vh] bg-slate-900 border border-slate-700 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-sm">Danh sách câu hỏi — Lesson {String(lesson.lessonNumber).padStart(2, '0')}</h3>
                <p className="text-[11px] text-slate-400">
                  Đã làm {answeredTotal}/{totalExercisesInLesson} • Đúng {correctCount} • Còn {unansweredCount} chưa làm
                </p>
              </div>
              <button
                onClick={() => setShowMap(false)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {lesson.sections.map((s, si) => {
                const len = s.exercises.length + (extraExercises[s.id]?.length || 0);
                return (
                  <div key={s.id} className="space-y-2">
                    <div className="text-xs font-bold text-indigo-400 uppercase">
                      {s.sectionLabel}
                    </div>
                    <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
                      {Array.from({ length: len }).map((_, ei) => {
                        const status = answeredMap[`${si}-${ei}`];
                        const isCurr = si === secIdx && ei === exIdx && !finished;
                        let cls = 'bg-slate-800 text-slate-300 border-slate-700';
                        if (status === true) cls = 'bg-emerald-600/30 text-emerald-300 border-emerald-500/60';
                        else if (status === false) cls = 'bg-rose-600/30 text-rose-300 border-rose-500/60';
                        if (isCurr) cls += ' ring-2 ring-indigo-400';
                        return (
                          <button
                            key={ei}
                            onClick={() => {
                              setFinished(false);
                              setSecIdx(si);
                              setExIdx(ei);
                              setShowMap(false);
                            }}
                            className={`h-9 rounded-lg border text-xs font-bold transition hover:scale-105 ${cls}`}
                          >
                            {ei + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-slate-800 flex items-center justify-between gap-2 flex-wrap">
              <button
                onClick={() => {
                  if (confirm('Làm lại bài này từ câu 1? Toàn bộ đáp án đã lưu của bài này sẽ bị xóa.')) {
                    setAnsweredMap({});
                    setSecIdx(0);
                    setExIdx(0);
                    setFinished(false);
                    localStorage.removeItem(resumeKey);
                    localStorage.removeItem(completedKey);
                    setShowMap(false);
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded-xl bg-rose-500/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Làm lại từ đầu
              </button>

              {unansweredCount > 0 && (
                <button
                  onClick={jumpToFirstUnanswered}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
                >
                  Về câu chưa làm ({unansweredCount})
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
