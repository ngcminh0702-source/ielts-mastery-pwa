import React, { useEffect, useRef, useState } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import { getPackFile } from '../../services/packStore';
import { speak, stopSpeaking } from '../../services/speech';
import { FAST_MS, type SrsGrade } from '../../services/srs';
import { Button } from '../ui';

export interface QuizWord {
  front: string;
  back: string;
  example?: string;
  note?: string;
  audio?: { packId: string; file: string; start: number; end: number };
}

/** "mitigate (v)" đọc thành "mitigate". */
const spoken = (front: string) => front.replace(/\([^)]*\)/g, '').trim();

async function playReal(a: NonNullable<QuizWord['audio']>): Promise<() => void> {
  const blob = await getPackFile(a.packId, a.file);
  if (!blob) throw new Error('missing');
  const url = URL.createObjectURL(blob);
  const el = new Audio(url);
  el.currentTime = a.start;
  await el.play();
  const timer = window.setInterval(() => { if (el.currentTime >= a.end || el.ended) stop(); }, 40);
  const stop = () => { window.clearInterval(timer); el.pause(); URL.revokeObjectURL(url); };
  return stop;
}

/** Nghe từ rồi chọn nghĩa. Đồng hồ chỉ chạy sau khi đọc xong từ. */
export const WordQuiz: React.FC<{ word: QuizWord; choices: string[]; onGrade: (grade: SrsGrade, ms: number) => void; onNext: () => void; review?: boolean }> = ({ word, choices, onGrade, onNext, review = true }) => {
  const [picked, setPicked] = useState<string | null>(null);
  const [grade, setGrade] = useState<SrsGrade | null>(null);
  const [counting, setCounting] = useState(false);
  const startedAt = useRef(0);
  const stopClip = useRef<(() => void) | null>(null);

  const startClock = () => { if (!startedAt.current) { startedAt.current = performance.now(); setCounting(true); } };
  const sayWord = () => speak(spoken(word.front), { rate: 0.95, onEnd: startClock });
  const sayExample = async () => {
    stopSpeaking();
    stopClip.current?.();
    if (word.audio) {
      try { stopClip.current = await playReal(word.audio); return; } catch { /* gói đã bị xóa: đọc bằng giọng máy */ }
    }
    if (word.example) speak(word.example, { rate: 0.95 });
  };

  useEffect(() => {
    sayWord();
    // Máy không có giọng đọc, hoặc trình duyệt chặn tự phát: vẫn cho đồng hồ chạy.
    const fallback = window.setTimeout(startClock, 2500);
    return () => { window.clearTimeout(fallback); stopSpeaking(); stopClip.current?.(); };
  }, []);

  const choose = (choice: string) => {
    if (grade) return;
    const ms = startedAt.current ? performance.now() - startedAt.current : 0;
    const g: SrsGrade = choice !== word.back ? 'wrong' : ms <= FAST_MS ? 'fast' : 'slow';
    setPicked(choice);
    setGrade(g);
    setCounting(false);
    onGrade(g, Math.round(ms));
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!grade && /^[1-4]$/.test(e.key) && choices[+e.key - 1]) choose(choices[+e.key - 1]);
      else if (!grade && e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); sayWord(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const message = grade === 'fast' ? 'Fast and correct' : grade === 'slow' ? 'Correct but slow, see it again tomorrow' : 'Not correct, try again soon';
  return (
    <div>
      <div className="flex min-h-28 items-center justify-center">
        {grade && review ? (
          <div className="text-center"><p className="text-3xl font-bold">{word.front}</p>{word.example && <p className="mt-2 text-lg">{word.example}</p>}{word.note && <p className="mt-1 text-sm text-muted">{word.note}</p>}</div>
        ) : (
          <button type="button" onClick={sayWord} aria-label="Play the word again" className="grid size-24 place-items-center rounded-full bg-brand text-on-brand hover:bg-brand-strong"><Volume2 className="size-10" /></button>
        )}
      </div>
      <div className="mx-auto mt-4 h-1.5 max-w-sm overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full origin-left rounded-full bg-brand" style={{ transform: counting ? 'scaleX(0)' : grade ? 'scaleX(0)' : 'scaleX(1)', transition: counting ? `transform ${FAST_MS}ms linear` : 'none' }} />
      </div>
      <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
        {choices.map((c, i) => {
          const right = grade && c === word.back;
          const wrong = grade && c === picked && !right;
          return (
            <button key={c} type="button" disabled={!!grade} onClick={() => choose(c)} className={`flex min-h-14 items-center gap-3 rounded-lg border-2 px-4 py-2 text-left font-medium ${right ? 'border-ok bg-ok-soft' : wrong ? 'border-pen bg-pen-soft' : 'border-line bg-surface hover:border-brand'}`}>
              <span className="grid size-7 shrink-0 place-items-center rounded-md border border-current text-sm text-muted">{right ? <Check className="size-4 text-ok" /> : wrong ? <X className="size-4 text-pen" /> : i + 1}</span>{c}
            </button>
          );
        })}
      </div>
      <div className="mt-6 flex min-h-13 flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className={`font-semibold ${grade === 'fast' ? 'text-ok' : grade === 'wrong' ? 'text-pen' : ''}`}>{grade ? message : ''}</p>
        {grade && (
          <div className="flex gap-2">
            {review && (word.audio || word.example) && <Button size="lg" variant="secondary" onClick={sayExample}><Volume2 className="size-4" /> Play the sentence</Button>}
            <Button size="lg" onClick={onNext} autoFocus>Next</Button>
          </div>
        )}
      </div>
    </div>
  );
};
