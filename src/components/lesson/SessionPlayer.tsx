import { en } from '../../services/en';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { getResolvedTheoryCard, type DuolingoExercise, type DuolingoLessonNode } from '../../data/duolingoPath';
import { exerciseSignature } from '../../services/exercise';
import { cleanTitle, getFixSet, getSession, getWrongItems, isCompleted, markFixed, readSaved, saveAnswer, setCompleted, skillLabel } from '../../services/lessonStore';
import { lessonOutput } from '../../services/sessionBuilder';
import { getDayKind, type StudyMinutes } from '../../services/weekPlan';
import { addToLog, markTask } from '../../services/studyLog';
import { useApp } from '../../context/AppContext';
import { Button, Dialog, Meter } from '../ui';
import { ExercisePanel } from './ExercisePanel';
import { TheoryPanel } from './TheoryPanel';
import { SpeakingPanel, WritingPanel } from './OutputPanels';

export type SessionMode = 'core' | 'extra' | 'fix';

type Step =
  | { type: 'theory'; id: string; secIdx: number }
  | { type: 'exercise'; id: string; source: 'main' | 'wrong' | 'retry'; lessonNumber: number; secIdx: number; key: string; exercise: DuolingoExercise }
  | { type: 'output'; id: string; secIdx: number };

const WARMUP_COUNT = 4;
const EXTRA_COUNT = 20;

function buildSteps(lesson: DuolingoLessonNode, mode: SessionMode, minutes: StudyMinutes, currentDay: number): Step[] {
  const wrong = (n: number): Step[] =>
    getWrongItems()
      .filter((w) => mode === 'fix' || w.lessonNumber !== lesson.lessonNumber)
      .slice(0, n)
      .map((w) => ({ type: 'exercise', id: `w-${w.lessonNumber}-${w.key}`, source: 'wrong', lessonNumber: w.lessonNumber, secIdx: w.secIdx, key: w.key, exercise: w.exercise }));
  if (mode === 'fix') {
    const set = getFixSet(lesson.lessonNumber, minutes);
    return [...wrong(set.wrong.length), ...set.fill.map((f): Step => ({ type: 'exercise', id: `f-${f.lessonNumber}-${f.key}`, source: 'main', ...f }))];
  }

  const session = getSession(lesson.lessonNumber, minutes);
  const answered = readSaved(lesson.lessonNumber)?.answeredMap ?? {};
  const list = mode === 'core' ? session.core : session.extra;
  const todo = list.filter((i) => answered[i.key] === undefined);
  // Học lại bài đã xong: làm lại đúng phần chính, không ghi đè kết quả lần đầu.
  // Trả lời hết rồi mà thoát trước khi xong hẳn thì chỉ còn phần viết và nói, không bắt làm lại.
  const finishedBefore = isCompleted(lesson.lessonNumber) || lesson.lessonNumber < currentDay;
  const items = todo.length || (mode === 'core' && !finishedBefore) ? todo : list;
  const picked = mode === 'extra' ? items.slice(0, EXTRA_COUNT) : items;

  const steps: Step[] = mode === 'core' && todo.length === list.length ? wrong(WARMUP_COUNT) : [];
  let lastSec = -1;
  for (const item of picked) {
    if (item.secIdx !== lastSec) {
      const firstOfSection = !list.some((i) => i.secIdx === item.secIdx && answered[i.key] !== undefined);
      if (mode === 'core' && firstOfSection) steps.push({ type: 'theory', id: `t-${item.secIdx}`, secIdx: item.secIdx });
      lastSec = item.secIdx;
    }
    steps.push({ type: 'exercise', id: `m-${item.key}`, source: 'main', lessonNumber: lesson.lessonNumber, secIdx: item.secIdx, key: item.key, exercise: lesson.sections[item.secIdx].exercises[item.exIdx] });
  }
  if (mode === lessonOutput(lesson.lessonNumber)) {
    lesson.sections.forEach((s, secIdx) => {
      if (s.writingPrompt || s.speakingModels?.length) steps.push({ type: 'output', id: `o-${secIdx}`, secIdx });
    });
  }
  return steps;
}

export const SessionPlayer: React.FC<{ lesson: DuolingoLessonNode; mode: SessionMode; onClose: () => void; onDone?: () => void }> = ({ lesson, mode, onClose, onDone }) => {
  const { settings, progress, completeCurrentLessonDay } = useApp();
  const [steps, setSteps] = useState<Step[]>(() => buildSteps(lesson, mode, settings.dailyMinutes, progress.currentLessonDay || 1));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState({ first: 0, firstOk: 0, fixed: 0 });
  const [theoryOpen, setTheoryOpen] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const finished = index >= steps.length;
  const step = steps[index];
  const questions = useMemo(() => steps.filter((s) => s.type === 'exercise').length, [steps]);
  const questionNo = steps.slice(0, index + 1).filter((s) => s.type === 'exercise').length;

  useEffect(() => { top.current?.scrollIntoView({ block: 'start' }); }, [index]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const finishedOnce = useRef(false);
  useEffect(() => {
    if (!finished || finishedOnce.current) return;
    finishedOnce.current = true;
    if (mode === 'core' || (mode === 'fix' && getDayKind(lesson.lessonNumber) === 'fix')) {
      setCompleted(lesson.lessonNumber);
      markTask('lesson', lesson.lessonNumber);
      if (progress.currentLessonDay === lesson.lessonNumber) completeCurrentLessonDay(0);
    }
    onDone?.();
  }, [finished, mode, lesson.lessonNumber, progress.currentLessonDay, completeCurrentLessonDay, onDone]);

  const answer = (ok: boolean) => {
    if (step.type !== 'exercise') return;
    if (step.source === 'main') {
      saveAnswer(step.lessonNumber, step.key, ok);
      addToLog({ answered: 1, correct: ok ? 1 : 0 });
      setScore((s) => ({ ...s, first: s.first + 1, firstOk: s.firstOk + (ok ? 1 : 0) }));
    } else if (ok) {
      markFixed(exerciseSignature(step.exercise));
      addToLog({ answered: 1, correct: 1 });
      setScore((s) => ({ ...s, fixed: s.fixed + 1 }));
    } else {
      addToLog({ answered: 1 });
    }
    // Câu sai quay lại một lần ở cuối phần câu hỏi, trước phần viết và nói.
    if (!ok && step.source !== 'retry') {
      setSteps((prev) => {
        const outputAt = prev.findIndex((s, i) => i > index && s.type === 'output');
        const at = outputAt < 0 ? prev.length : outputAt;
        return [...prev.slice(0, at), { ...step, id: `r-${step.id}`, source: 'retry' }, ...prev.slice(at)];
      });
    }
  };
  const next = () => setIndex((i) => i + 1);
  const skip = () =>
    setSteps((prev) => {
      const rest = prev.slice(index + 1);
      if (!rest.some((s) => s.type === 'exercise')) return prev;
      const outputAt = rest.findIndex((s) => s.type === 'output');
      const at = outputAt < 0 ? rest.length : outputAt;
      return [...prev.slice(0, index), ...rest.slice(0, at), prev[index], ...rest.slice(at)];
    });

  const section = step && (step.type !== 'exercise' || step.lessonNumber === lesson.lessonNumber) ? lesson.sections[step.secIdx] : undefined;
  const heading = mode === 'fix' ? 'Fix mistakes' : mode === 'extra' ? 'More practice' : cleanTitle(lesson);

  return (
    <div role="dialog" aria-modal="true" aria-label={heading} className="fixed inset-0 z-50 overflow-y-auto bg-paper text-ink">
      <div ref={top} />
      <header className="sticky top-0 z-10 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
          <button type="button" onClick={onClose} aria-label="Close, your progress is saved" className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-brand-soft"><X className="size-5" /></button>
          <Meter value={(index / Math.max(1, steps.length)) * 100} label="Lesson progress" className="flex-1" />
          {!finished && step.type === 'exercise' && <span className="shrink-0 text-sm text-muted tabular-nums">{questionNo}/{questions}</span>}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-3 py-5 sm:px-4 sm:py-8">
        {finished ? (
          <Done score={score} mode={mode} lesson={lesson} empty={steps.length === 0 && mode !== 'core'} onClose={onClose} />
        ) : (
          <div className="rounded-xl border border-line bg-surface px-4 pt-5 sm:px-8 sm:pt-7">
            <div className="mb-5 flex min-h-9 items-center justify-between gap-3">
              <p className="text-sm font-medium text-muted">
                {step.type === 'exercise' && step.source === 'wrong' ? 'A past mistake' : step.type === 'exercise' && step.source === 'retry' ? 'Try this one again' : section ? skillLabel(section.skill) : ''}
              </p>
              {step.type === 'exercise' && step.source !== 'wrong' && section && (
                <Button size="sm" variant="quiet" onClick={() => setTheoryOpen(true)}><BookOpen className="size-4" /> Notes</Button>
              )}
            </div>

            {step.type === 'theory' && <TheoryPanel key={step.id} card={getResolvedTheoryCard(lesson.sections[step.secIdx], lesson)} cta="Start questions" onStart={next} />}

            {step.type === 'exercise' && (
              <>
                {section?.readingPassage && step.source === 'main' && <Passage key={step.secIdx} passage={section.readingPassage} />}
                <ExercisePanel key={step.id} exercise={step.exercise} salt={step.id} onAnswer={answer} onNext={next} onSkip={step.source === 'main' ? skip : undefined} nextLabel="Next" />
              </>
            )}

            {step.type === 'output' && (
              <div className="space-y-7">
                <h2 className="text-2xl font-bold">{lesson.sections[step.secIdx].skill === 'Speaking' ? 'Speak aloud' : 'Write and speak'}</h2>
                {lesson.sections[step.secIdx].speakingModels && <SpeakingPanel models={lesson.sections[step.secIdx].speakingModels!} />}
                {lesson.sections[step.secIdx].writingPrompt && <WritingPanel prompt={en(lesson.sections[step.secIdx].writingPrompt!)} />}
                <div className="flex justify-end py-3 pb-[max(1rem,env(safe-area-inset-bottom))]"><Button size="lg" onClick={next}>Done</Button></div>
              </div>
            )}
          </div>
        )}
      </main>

      {theoryOpen && section && (
        <Dialog title="Notes" onClose={() => setTheoryOpen(false)}>
          <TheoryPanel card={getResolvedTheoryCard(section, lesson)} cta="Back to the question" onStart={() => setTheoryOpen(false)} />
        </Dialog>
      )}
    </div>
  );
};

const Passage: React.FC<{ passage: { title: string; paragraphs: string[]; glossary?: { term: string; meaning: string }[] } }> = ({ passage }) => (
  <details open className="mb-6 border-b border-line pb-5">
    <summary className="min-h-9 font-semibold">{passage.title}</summary>
    <div className="mt-2 max-w-[65ch] space-y-3 text-lg leading-relaxed">{passage.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>
    {!!passage.glossary?.length && (
      <details className="mt-3"><summary className="min-h-9 text-sm font-medium text-brand">Show difficult words</summary>
        <dl className="mt-1 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">{passage.glossary.map((g, i) => <div key={i}><dt className="inline font-semibold">{g.term}</dt>: <dd className="inline text-muted">{g.meaning}</dd></div>)}</dl>
      </details>
    )}
  </details>
);

const Done: React.FC<{ score: { first: number; firstOk: number; fixed: number }; mode: SessionMode; lesson: DuolingoLessonNode; empty: boolean; onClose: () => void }> = ({ score, mode, lesson, empty, onClose }) => (
  <div className="notebook rounded-xl border border-line px-6 py-10 sm:px-12">
    <h2 className="text-3xl font-bold text-balance">{empty ? 'No questions left here' : mode === 'fix' ? 'Mistakes fixed' : 'Lesson done'}</h2>
    {!empty && (
      <p className="mt-3 text-lg leading-relaxed">
        {score.first > 0 && <>Correct the first time: <strong>{score.firstOk}/{score.first}</strong>. </>}
        {score.fixed > 0 && <>Past mistakes fixed: <strong>{score.fixed}</strong>. </>}
        {mode === 'core' && lesson.lessonNumber % 7 === 6 && 'That was the last lesson this week. Tomorrow is a rest day.'}
      </p>
    )}
    <Button size="lg" className="mt-7" onClick={onClose} autoFocus>Close lesson</Button>
  </div>
);
