import React, { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { checkRecall, firstLetters, gapOf } from '../../services/phrases';
import { speak, stopSpeaking } from '../../services/speech';
import type { SrsGrade } from '../../services/srs';
import type { DictationResult } from '../../services/dictation';
import { Marks } from '../listening/ClipSession';
import { Button } from '../ui';

export interface RecallWord { front: string; back: string; example?: string }

/** Lần đầu gặp cụm: xem, nghe, rồi lát nữa phải tự gõ lại. */
export const PhraseIntro: React.FC<{ word: RecallWord; onNext: () => void }> = ({ word, onNext }) => {
  const say = () => speak(word.example ?? word.front, { rate: 0.95 });
  useEffect(() => { say(); return stopSpeaking; }, []);
  const gap = gapOf(word.example, word.front);
  return (
    <div className="py-3">
      <p className="text-3xl font-bold text-balance">{word.front}</p>
      <p className="mt-2 text-lg">{word.back}</p>
      {gap && <p className="mt-5 text-lg leading-relaxed">{gap[0]}<mark className="bg-marker/40 font-semibold text-inherit">{word.example!.slice(gap[0].length, word.example!.length - gap[1].length)}</mark>{gap[1]}</p>}
      <p className="mt-5 text-sm text-muted">Read this sentence aloud once. You will type the phrase at the end.</p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button size="lg" variant="secondary" onClick={say}><Volume2 className="size-4" /> Play</Button>
        <Button size="lg" autoFocus onClick={onNext}>Got it</Button>
      </div>
    </div>
  );
};

/** Có nghĩa tiếng Việt và câu khuyết, tự gõ tiếng Anh. Xem gợi ý thì chỉ tính là còn chậm. */
export const RecallCard: React.FC<{ word: RecallWord; hintFirst?: boolean; onGrade: (g: SrsGrade) => void; onNext: () => void }> = ({ word, hintFirst, onGrade, onNext }) => {
  const [text, setText] = useState('');
  const [hint, setHint] = useState(!!hintFirst);
  const [done, setDone] = useState<{ grade: SrsGrade; near: boolean; result: DictationResult } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus({ preventScroll: true }); return stopSpeaking; }, []);
  const gap = gapOf(word.example, word.front);
  const finish = (typed: string) => {
    if (done) return;
    const r = checkRecall(word.front, typed);
    const grade: SrsGrade = r.grade === 'wrong' ? 'wrong' : hint && !hintFirst ? 'slow' : 'fast';
    setDone({ grade, near: r.grade === 'near', result: r.result });
    onGrade(grade);
    speak(word.example ?? word.front, { rate: 0.95 });
  };
  return (
    <form className="py-3" onSubmit={(e) => { e.preventDefault(); if (text.trim()) finish(text); }}>
      <p className="text-2xl font-bold text-balance">{word.back}</p>
      {gap && !done && <p className="mt-4 text-lg leading-relaxed">{gap[0]}<span className="inline-block min-w-24 border-b-2 border-brand text-center text-muted">{hint ? firstLetters(word.front) : '\u00a0'}</span>{gap[1]}</p>}
      {!gap && hint && !done && <p className="mt-4 text-lg text-muted">{firstLetters(word.front)}</p>}
      {done ? (
        <div aria-live="polite" className="mt-4 space-y-2">
          <p className={`font-semibold ${done.grade === 'wrong' ? 'text-pen' : 'text-ok'}`}>{done.grade === 'wrong' ? 'Not correct, try again soon' : done.near ? 'Right phrase, check the spelling' : done.grade === 'slow' ? 'Correct with a hint, see it again tomorrow' : 'Correct'}</p>
          <Marks result={done.result} />
          {word.example && <p className="text-lg leading-relaxed">{word.example}</p>}
        </div>
      ) : (
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} aria-label="Type in English" placeholder="Type in English" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} className="mt-5 min-h-13 w-full rounded-lg border-2 border-line bg-surface px-4 text-lg focus:border-brand focus:outline-none" />
      )}
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        {done ? <Button key="next" type="button" size="lg" autoFocus onClick={onNext}>Next</Button> : <>
          {!hint && <Button type="button" variant="quiet" onClick={() => { setHint(true); input.current?.focus(); }}>Show first letters</Button>}
          <Button type="button" variant="quiet" onClick={() => finish('')}>I forgot</Button>
          <Button key="check" size="lg" type="submit" disabled={!text.trim()}>Check</Button>
        </>}
      </div>
    </form>
  );
};
