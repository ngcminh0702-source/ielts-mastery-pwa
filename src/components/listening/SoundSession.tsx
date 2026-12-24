import React, { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, RotateCcw, Square, X } from 'lucide-react';
import { getPackFile } from '../../services/packStore';
import { checkTyped, finishSound, loadSounds, type SoundItem, type SoundLesson } from '../../services/soundLessons';
import { speak, stopSpeaking } from '../../services/speech';
import { getTodayISO } from '../../services/srs';
import { addToLog, markTask } from '../../services/studyLog';
import type { DictationResult } from '../../services/dictation';
import { useRecorder } from '../lesson/OutputPanels';
import { Button } from '../ui';
import { Marks } from './ClipSession';
import { EXTRA_PACK } from './ExtraListen';

const RATES = [0.75, 1];

/** Phát một câu ngắn: cắt từ mp3 VOA, hỏng mạng thì lấy gói dự phòng, không có nữa thì đọc bằng giọng máy. */
function useSnippet() {
  const el = useRef<HTMLAudioElement | null>(null);
  const turn = useRef(0);
  const local = useRef(new Map<string, string>());
  const [playing, setPlaying] = useState(false);
  const [machine, setMachine] = useState(false);
  const stop = () => { turn.current++; el.current?.pause(); stopSpeaking(); setPlaying(false); };
  useEffect(() => () => { turn.current++; el.current?.pause(); stopSpeaking(); local.current.forEach((u) => URL.revokeObjectURL(u)); }, []);
  const play = async (item: SoundItem, rate: number) => {
    stop();
    const mine = ++turn.current;
    setPlaying(true);
    const voice = () => { if (mine !== turn.current) return; setMachine(true); speak(item.say ?? item.text, { rate, onEnd: () => mine === turn.current && setPlaying(false) }); };
    if (!item.mp3 || item.s === undefined || item.e === undefined) return voice();
    setMachine(false);
    const a = (el.current ??= new Audio());
    const run = (src: string) => new Promise<void>((resolve, reject) => {
      const go = () => {
        a.currentTime = item.s!;
        a.playbackRate = rate;
        a.play().then(() => {
          const id = window.setInterval(() => {
            if (mine !== turn.current) { window.clearInterval(id); return; }
            if (a.currentTime >= item.e! || a.ended) { window.clearInterval(id); a.pause(); setPlaying(false); addToLog({ playedSec: Math.max(1, Math.round(item.e! - item.s!)) }); }
          }, 30);
          resolve();
        }, reject);
      };
      if (a.src === src && a.readyState >= 1) { go(); return; }
      a.onloadedmetadata = () => { if (mine === turn.current) go(); };
      a.onerror = () => reject(new Error('audio'));
      a.src = src;
    });
    try {
      await run(local.current.get(item.id!) ?? item.mp3);
    } catch (err) {
      if (mine !== turn.current) return;
      if (err instanceof DOMException && err.name === 'NotAllowedError') { setPlaying(false); return; }
      const blob = await getPackFile(EXTRA_PACK, `audio/${item.id}.m4a`);
      if (mine !== turn.current) return;
      if (!blob) return voice();
      const url = URL.createObjectURL(blob);
      local.current.set(item.id!, url);
      run(url).catch(voice);
    }
  };
  return { playing, machine, play, stop };
}

export const SoundSession: React.FC<{ n: number; onClose: () => void }> = ({ n, onClose }) => {
  const [lesson, setLesson] = useState<SoundLesson | null>(null);
  const [failed, setFailed] = useState(false);
  const [i, setI] = useState(-1);
  const [text, setText] = useState('');
  const [result, setResult] = useState<DictationResult | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [rate, setRate] = useState(1);
  const sound = useSnippet();
  const rec = useRecorder();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { loadSounds().then((l) => setLesson(l[n - 1] ?? null), () => setFailed(true)); }, [n]);
  useEffect(() => { const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = prev; }; }, []);

  const typing = lesson && i >= 0 && i < lesson.type.length ? lesson.type[i] : null;
  const shadowAt = lesson ? i - lesson.type.length : -1;
  const shadow = lesson && shadowAt >= 0 && shadowAt < lesson.shadow.length ? lesson.shadow[shadowAt] : null;
  const item = typing ?? shadow;
  const steps = lesson ? lesson.type.length + lesson.shadow.length : 1;
  const over = !!lesson && i >= steps;
  useEffect(() => { if (item) { void sound.play(item, rate); if (typing && window.matchMedia('(min-width: 768px)').matches) input.current?.focus(); } }, [i]);
  useEffect(() => { if (over && lesson) { finishSound(lesson, { date: getTodayISO(), ...score }); markTask('sound'); } }, [over]);

  const go = () => { sound.stop(); if (rec.recording) rec.stop(); setText(''); setResult(null); setI((x) => x + 1); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typing || result) return;
    const r = checkTyped(typing.text, text);
    addToLog({ dictWords: r.total, dictFirstTry: r.heard });
    setScore((s) => ({ right: s.right + r.heard, total: s.total + r.total }));
    setResult(r);
  };
  const player = item && (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="lg" onClick={() => (sound.playing ? sound.stop() : void sound.play(item, rate))}>{sound.playing ? <Pause className="size-5" /> : <Play className="size-5" />}{sound.playing ? 'Dừng' : 'Nghe lại'}</Button>
      <div role="group" aria-label="Tốc độ">{RATES.map((r) => <Button key={r} size="sm" variant={rate === r ? 'secondary' : 'quiet'} aria-pressed={rate === r} onClick={() => { setRate(r); void sound.play(item, r); }}>{String(r).replace('.', ',')}x</Button>)}</div>
      {(sound.machine || !item.mp3) && <span className="text-sm text-muted">Giọng máy đọc</span>}
    </div>
  );
  return (
    <div role="dialog" aria-modal="true" aria-label="Luyện nối âm" className="fixed inset-0 z-50 overflow-y-auto bg-paper">
      <header className="sticky top-0 z-10 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
          <button type="button" onClick={onClose} aria-label="Đóng" className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-brand-soft"><X className="size-5" /></button>
          <p className="min-w-0 flex-1 truncate font-semibold">Nối âm {n}/24</p>
          {item && <span className="text-sm text-muted tabular-nums">Câu {i + 1}/{steps}</span>}
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-3 py-5 sm:px-4 sm:py-8">
        <div className="rounded-xl border border-line bg-surface px-4 py-6 sm:px-8 sm:py-8">
          {failed && <p>Chưa tải được bài này. Kiểm tra mạng rồi mở lại.</p>}
          {lesson && i < 0 && (
            <>
              <h1 className="text-2xl font-bold text-balance">{lesson.title}</h1>
              <ul className="mt-4 space-y-3 text-lg leading-relaxed">{lesson.rule.map((r) => <li key={r} className="border-l-2 border-marker pl-4">{r}</li>)}</ul>
              <p className="mt-5 text-muted">Nghe 8 câu rồi gõ lại, sau đó nói theo 3 câu. Khoảng 6 phút.</p>
              <Button size="lg" className="mt-5 w-full sm:w-auto" onClick={go}>Bắt đầu nghe</Button>
            </>
          )}
          {typing && (
            <div className="space-y-5">
              <h2 className="text-2xl font-bold">{typing.say ? 'Gõ tên hoặc mã nghe được' : 'Nghe rồi gõ lại cả câu'}</h2>
              {player}
              <form onSubmit={submit} className="space-y-4">
                <input ref={input} value={text} disabled={!!result} onChange={(e) => setText(e.target.value)} aria-label="Câu nghe được" placeholder="Gõ những gì nghe được" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} className="min-h-13 w-full rounded-lg border-2 border-line bg-surface px-4 text-lg focus:border-brand focus:outline-none" />
                <div aria-live="polite">{result && <><Marks result={result} /><p className="text-sm text-muted">{result.heard === result.total ? 'Đúng hết.' : `Nghe được ${result.heard}/${result.total} từ. Bấm nghe lại ở 0,75x, chú ý chỗ gạch đỏ.`}</p></>}</div>
                <div className="flex justify-end">{result ? <Button size="lg" autoFocus onClick={go}>Tiếp</Button> : <Button size="lg" type="submit">Kiểm tra</Button>}</div>
              </form>
            </div>
          )}
          {shadow && (
            <div className="space-y-5">
              <h2 className="text-2xl font-bold">Nói theo cho giống</h2>
              <p className="text-xl leading-relaxed">{shadow.text}</p>
              {player}
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="secondary" size="lg" onClick={() => { if (rec.recording) { rec.stop(); addToLog({ shadowed: 1 }); } else { sound.stop(); void rec.start(); } }}>{rec.recording ? <Square className="size-4" /> : rec.url ? <RotateCcw className="size-4" /> : <Mic className="size-4" />}{rec.recording ? 'Dừng thu' : rec.url ? 'Thu lại' : 'Thu giọng mình'}</Button>
                {rec.url && !rec.recording && <audio key={rec.url} src={rec.url} controls className="h-11 max-w-full" />}
              </div>
              {rec.error && <p className="text-sm text-pen">{rec.error}</p>}
              <div className="flex justify-end"><Button size="lg" disabled={rec.recording} onClick={go}>{i + 1 < steps ? 'Câu tiếp' : 'Xong bài'}</Button></div>
            </div>
          )}
          {over && lesson && (
            <>
              <h2 className="text-3xl font-bold">Nghe được {score.total ? Math.round((score.right / score.total) * 100) : 0}% số từ</h2>
              <p className="mt-3 max-w-prose text-lg leading-relaxed">{lesson.rule[2]}</p>
              <Button size="lg" className="mt-6" onClick={onClose}>Xong</Button>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
