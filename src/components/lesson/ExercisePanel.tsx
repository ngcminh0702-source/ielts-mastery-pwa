import { en, enOptions } from '../../services/en';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import type { DuolingoExercise } from '../../data/duolingoPath';
import { isTypedAnswerCorrect, optionOrder } from '../../services/exercise';
import { speak, stopSpeaking } from '../../services/speech';
import { Button } from '../ui';

interface Props {
  exercise: DuolingoExercise;
  salt: string;
  onAnswer: (ok: boolean) => void;
  onNext: () => void;
  onSkip?: () => void;
  nextLabel: string;
}

const isChoice = (ex: DuolingoExercise) => !!ex.options && (ex.kind === 'mcq' || ex.kind === 'listen');
const isTyped = (ex: DuolingoExercise) => !isChoice(ex) && (ex.kind === 'fill' || (ex.kind === 'listen' && !!ex.acceptedAnswers));

function shuffledWords(sentence: string) {
  const words = sentence.trim().split(/\s+/).map((word, id) => ({ id, word }));
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
  return words;
}

/** Một câu hỏi. Component cha đặt key theo câu để mọi trạng thái tự làm mới. */
export const ExercisePanel: React.FC<Props> = ({ exercise: ex, salt, onAnswer, onNext, onSkip, nextLabel }) => {
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [tiles, setTiles] = useState<{ id: number; word: string }[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [rate, setRate] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const order = useMemo(() => optionOrder(ex, salt), [ex, salt]);
  const pool = useMemo(() => (ex.targetSentence ? shuffledWords(ex.targetSentence) : []), [ex]);
  const locked = result !== null;

  useEffect(() => {
    if (window.matchMedia('(min-width: 768px)').matches) inputRef.current?.focus();
    return stopSpeaking;
  }, []);
  useEffect(() => {
    if (locked) nextRef.current?.focus();
  }, [locked]);

  const ready = isChoice(ex) ? picked !== null : isTyped(ex) ? typed.trim() !== '' : tiles.length > 0;

  const check = () => {
    if (!ready || locked) return;
    let ok = false;
    if (isChoice(ex)) ok = picked === ex.correctIndex;
    else if (isTyped(ex)) ok = isTypedAnswerCorrect(typed, ex.acceptedAnswers);
    else ok = isTypedAnswerCorrect(tiles.map((t) => t.word).join(' '), [ex.targetSentence ?? '', ...(ex.acceptedAnswers ?? [])]);
    setResult(ok);
    onAnswer(ok);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing || (e.target as HTMLElement)?.tagName === 'TEXTAREA' || document.querySelector('dialog[open]')) return;
      if (e.key === 'Enter' && !locked) {
        const el = e.target as HTMLElement;
        // Đang đứng ở nút thì để Enter bấm nút đó, trừ khi là lựa chọn đã chọn rồi.
        if (el?.tagName === 'BUTTON' && el.getAttribute('aria-checked') !== 'true') return;
        if (ex.kind === 'order' && tiles.length < pool.length) return;
        e.preventDefault();
        check();
      } else if (!locked && isChoice(ex) && /^[1-6]$/.test(e.key) && order[+e.key - 1] !== undefined) {
        setPicked(order[+e.key - 1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const shownOptions = enOptions(ex.options ?? []);
  const answerText = ex.targetSentence ?? ex.acceptedAnswers?.[0] ?? (ex.options && ex.correctIndex !== undefined ? ex.options[ex.correctIndex] : '');

  return (
    <div>
      <h2 className="text-xl font-semibold leading-snug text-balance">{en(ex.prompt)}</h2>

      {ex.kind === 'listen' && ex.audioText && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button onClick={() => speak(ex.audioText!, { rate })}>
            <Volume2 className="size-5" /> Play
          </Button>
          <div className="flex items-center gap-1" role="group" aria-label="Speed">
            {[0.8, 1, 1.15].map((r) => (
              <Button key={r} size="sm" variant={rate === r ? 'secondary' : 'quiet'} aria-pressed={rate === r} onClick={() => setRate(r)}>
                {String(r)}x
              </Button>
            ))}
          </div>
          <span className="text-sm text-muted">Computer voice</span>
        </div>
      )}

      {ex.sentenceWithBlank && <p className="mt-4 text-lg leading-relaxed">{ex.sentenceWithBlank}</p>}

      {isChoice(ex) && (
        <div className="mt-5 grid gap-2.5" role="radiogroup" aria-label={en(ex.prompt)}>
          {order.map((originalIdx, shownIdx) => {
            const isRight = locked && originalIdx === ex.correctIndex;
            const isWrongPick = locked && picked === originalIdx && !isRight;
            const state = isRight
              ? 'border-ok bg-ok-soft'
              : isWrongPick
                ? 'border-pen bg-pen-soft'
                : picked === originalIdx
                  ? 'border-brand bg-brand-soft'
                  : 'border-line bg-surface hover:border-brand';
            return (
              <button
                key={originalIdx}
                type="button"
                role="radio"
                aria-checked={picked === originalIdx}
                disabled={locked}
                onClick={() => setPicked(originalIdx)}
                className={`flex min-h-13 w-full items-center gap-3 rounded-lg border-2 px-4 py-2.5 text-left text-base transition-colors ${state}`}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-md border border-current text-sm font-semibold text-muted">
                  {isRight ? <Check className="size-4 text-ok" /> : isWrongPick ? <X className="size-4 text-pen" /> : shownIdx + 1}
                </span>
                {shownOptions[originalIdx]}
              </button>
            );
          })}
        </div>
      )}

      {isTyped(ex) && (
        <input
          ref={inputRef}
          value={typed}
          disabled={locked}
          onChange={(e) => setTyped(e.target.value)}
          aria-label="Your answer"
          placeholder="Type your answer"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          className="mt-5 min-h-13 w-full rounded-lg border-2 border-line bg-surface px-4 text-lg focus:border-brand focus:outline-none"
        />
      )}

      {ex.kind === 'order' && (
        <div className="mt-5 space-y-4">
          <div className="flex min-h-16 flex-wrap items-center gap-2 rounded-lg border-2 border-dashed border-line p-3">
            {tiles.length === 0 && <span className="text-sm text-muted">Press the words below in the right order</span>}
            {tiles.map((t) => (
              <button key={t.id} type="button" disabled={locked} onClick={() => setTiles((p) => p.filter((x) => x.id !== t.id))} className="min-h-11 rounded-lg bg-brand px-3 font-medium text-on-brand">
                {t.word}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {pool.map((t) => {
              const used = tiles.some((x) => x.id === t.id);
              return (
                <button key={t.id} type="button" disabled={used || locked} onClick={() => setTiles((p) => [...p, t])} className={`min-h-11 rounded-lg border-2 px-3 font-medium ${used ? 'border-line text-transparent' : 'border-line bg-surface hover:border-brand'}`}>
                  {t.word}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div aria-live="polite">
        {locked && (
          <div className={`mt-6 rounded-lg p-4 ${result ? 'bg-ok-soft' : 'bg-pen-soft'}`}>
            <p className={`font-semibold ${result ? 'text-ok' : 'text-pen'}`}>{result ? 'Correct' : 'Not correct'}</p>
            {!result && answerText && <p className="mt-1">Answer: <strong>{ex.options && ex.correctIndex !== undefined && answerText === ex.options[ex.correctIndex] ? shownOptions[ex.correctIndex] : answerText}</strong></p>}
            {ex.kind === 'listen' && ex.audioText && <p className="mt-1">You heard: “{ex.audioText}”</p>}
            {ex.explanation && <p className="mt-1 text-sm leading-relaxed">{ex.explanation}</p>}
          </div>
        )}
      </div>

      <div className="sticky bottom-0 -mx-1 mt-6 flex items-center justify-end gap-2 bg-surface/95 px-1 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {locked ? (
          <button ref={nextRef} type="button" onClick={onNext} className="min-h-13 w-full rounded-lg bg-brand px-8 font-semibold text-on-brand hover:bg-brand-strong sm:w-auto">
            {nextLabel}
          </button>
        ) : (
          <>
            {onSkip && <Button variant="quiet" size="lg" onClick={onSkip}>Later</Button>}
            <Button size="lg" disabled={!ready} onClick={check} className="flex-1 sm:flex-none sm:px-8">Check</Button>
          </>
        )}
      </div>
    </div>
  );
};
