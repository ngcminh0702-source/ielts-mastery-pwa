import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Pause, Play, RotateCcw, Square, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { compareDictation, normalizeWord, splitWords, type DictationResult } from '../../services/dictation';
import { addSoundMisses, soundKindOf } from '../../services/soundLessons';
import { clipQuestions, clipSentences, gistWords, isContentWord, pickDictation, saveClipProgress, wordsPerMinute, type ClipRef } from '../../services/listening';
import { isTypedAnswerCorrect } from '../../services/exercise';
import type { PackQuestion, PackSentence } from '../../services/packTypes';
import { addDaysISO, getTodayISO } from '../../services/srs';
import { addToLog, markTask } from '../../services/studyLog';
import { lookupMeaning } from '../../services/deck';
import { useRecorder } from '../lesson/OutputPanels';
import { Button, Meter } from '../ui';
import { useClipPlayer, type ClipPlayer } from './useClipPlayer';

const STEPS = ['Main idea', 'Write', 'Read', 'Speak'];
const RATES = [0.75, 0.9, 1];
type MissReason = 'word' | 'link';

export const ClipSession: React.FC<{ target: ClipRef; relisten?: boolean; onClose: () => void; onNext?: () => void }> = ({ target, relisten = false, onClose, onNext }) => {
  const { pack, track, clip } = target;
  const player = useClipPlayer(pack.id, track.file);
  const sentences = useMemo(() => clipSentences(track, clip), [track, clip]);
  const dictation = useMemo(() => pickDictation(sentences), [sentences]);
  const questions = useMemo(() => clipQuestions(track, clip), [track, clip]);
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<Record<number, DictationResult>>({});
  const [finished, setFinished] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { player.stop(); top.current?.scrollIntoView({ block: 'start' }); }, [step, finished]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const total = Object.values(results).reduce((a, r) => a + r.total, 0);
  const heard = Object.values(results).reduce((a, r) => a + r.heard, 0);

  const finish = () => {
    const today = getTodayISO();
    if (relisten) saveClipProgress(target.key, { relistened: today });
    else saveClipProgress(target.key, { done: today, relistenOn: addDaysISO(today, 1), wpm: wordsPerMinute(sentences), ...(total ? { heardPct: Math.round((heard / total) * 100) } : {}) });
    addToLog({ clips: 1 });
    markTask('listen');
    setFinished(true);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={`Listening: ${pack.title}`} className="fixed inset-0 z-50 overflow-y-auto bg-paper">
      <div ref={top} />
      <header className="sticky top-0 z-10 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-brand-soft"><X className="size-5" /></button>
          {relisten ? <p className="font-semibold">Listen again</p> : (
            <ol className="flex flex-1 gap-1.5">
              {STEPS.map((s, i) => (
                <li key={s} aria-current={i === step && !finished ? 'step' : undefined} className="flex-1">
                  <span className={`block h-1.5 rounded-full ${finished || i <= step ? 'bg-brand' : 'bg-line'}`} />
                  <span className={`mt-1 block text-xs sm:text-sm ${i === step && !finished ? 'font-semibold' : 'text-muted'}`}>{s}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-3 py-5 sm:px-4 sm:py-8">
        {player.status === 'missing' ? (
          <div className="rounded-xl border border-line bg-surface p-6"><h2 className="text-xl font-bold">This audio did not open</h2><p className="mt-2 text-muted">Trình duyệt có thể đã dọn bộ nhớ. Nhập lại gói {pack.title} là nghe tiếp được, tiến độ vẫn còn.</p><Button className="mt-5" onClick={onClose}>Go back</Button></div>
        ) : finished ? (
          <div className="notebook rounded-xl border border-line px-6 py-10 sm:px-12">
            <h2 className="text-3xl font-bold text-balance">{relisten ? 'Done' : `You heard ${total ? Math.round((heard / total) * 100) : 0}% of the words`}</h2>
            <p className="mt-3 max-w-prose text-lg leading-relaxed">{relisten ? 'If it felt easier than last time, your ears are getting faster.' : 'You will hear this part again tomorrow.'}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {onNext && <Button size="lg" onClick={onNext}>Next part</Button>}
              <Button size="lg" variant={onNext ? 'secondary' : 'primary'} onClick={onClose}>Stop here</Button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-line bg-surface px-4 pb-5 pt-5 sm:px-8 sm:pt-7">
            {step === 0 && questions.length > 0 && !relisten && <Questions list={questions} target={target} player={player} onDone={() => setStep(dictation.length ? 1 : 2)} />}
            {step === 0 && (questions.length === 0 || relisten) && <Gist target={target} player={player} relisten={relisten} onDone={() => (relisten ? finish() : setStep(dictation.length ? 1 : 2))} />}
            {step === 1 && <Dictation sentences={dictation} player={player} onDone={(r) => { setResults(r); setStep(2); }} />}
            {step === 2 && <Reveal target={target} sentences={sentences} results={results} player={player} onDone={() => setStep(3)} />}
            {step === 3 && <Shadow sentences={dictation.length ? dictation.slice(0, 3) : sentences.slice(0, 3)} player={player} onDone={finish} />}
          </div>
        )}
      </main>
    </div>
  );
};

const Speed: React.FC<{ player: ClipPlayer }> = ({ player }) => (
  <div className="flex items-center" role="group" aria-label="Speed">
    {RATES.map((r) => <Button key={r} size="sm" variant={player.rate === r ? 'secondary' : 'quiet'} aria-pressed={player.rate === r} onClick={() => player.setRate(r)}>{String(r)}x</Button>)}
  </div>
);

const PlayRange: React.FC<{ player: ClipPlayer; start: number; end: number; label: string; onEnd?: () => void }> = ({ player, start, end, label, onEnd }) => (
  <div className="flex flex-wrap items-center gap-3">
    <Button size="lg" disabled={player.status !== 'ready'} onClick={() => (player.playing ? player.stop() : player.play(start, end, onEnd))}>
      {player.playing ? <Pause className="size-5" /> : <Play className="size-5" />} {player.status === 'loading' ? 'Loading audio' : player.playing ? 'Stop' : label}
    </Button>
    <Speed player={player} />
    <Meter value={player.position * 100} label="Audio position" className="w-full" />
  </div>
);

const Gist: React.FC<{ target: ClipRef; player: ClipPlayer; relisten: boolean; onDone: () => void }> = ({ target, player, relisten, onDone }) => {
  const words = useMemo(() => gistWords(target), [target]);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [plays, setPlays] = useState(0);
  const [checked, setChecked] = useState(false);
  const right = words.filter((w) => w.inClip === picked.has(w.word)).length;
  const toggle = (w: string) => setPicked((p) => { const n = new Set(p); if (!n.delete(w)) n.add(w); return n; });
  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold text-balance">Listen to it all. Do not translate.</h2><p className="mt-2 max-w-prose leading-relaxed text-muted">Close your eyes and listen once. It is fine to miss some words. Then choose the words you heard.</p></div>
      <PlayRange player={player} start={target.clip.start} end={target.clip.end} label={plays ? 'Play again' : 'Play'} onEnd={() => setPlays((n) => n + 1)} />
      {plays > 0 && (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {words.map((w) => {
              const on = picked.has(w.word);
              const cls = checked ? (w.inClip ? 'border-ok bg-ok-soft' : on ? 'border-pen bg-pen-soft' : 'border-line') : on ? 'border-brand bg-brand-soft' : 'border-line hover:border-brand';
              return <button key={w.word} type="button" aria-pressed={on} disabled={checked} onClick={() => toggle(w.word)} className={`min-h-13 rounded-lg border-2 px-2 font-medium ${cls}`}>{w.word}</button>;
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="font-medium">{checked ? `${right}/${words.length} correct. Words from the audio are green.` : ''}</p>
            {checked ? <Button size="lg" onClick={onDone}>{relisten ? 'Done' : 'Next: write'}</Button> : <Button size="lg" onClick={() => setChecked(true)}>Check</Button>}
          </div>
        </>
      )}
    </div>
  );
};

/** Nghe hai lượt rồi trả lời câu hỏi, giống cách làm bài IELTS: đọc câu hỏi trước, nghe sau. */
const Questions: React.FC<{ list: PackQuestion[]; target: ClipRef; player: ClipPlayer; onDone: () => void }> = ({ list, target, player, onDone }) => {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const isRight = (q: PackQuestion, i: number) => (q.kind === 'choice' ? answers[i] === q.answer : isTypedAnswerCorrect(answers[i] ?? '', [q.answer, ...(q.accepted ?? [])]));
  const right = list.filter(isRight).length;
  const set = (i: number, v: string) => setAnswers((p) => ({ ...p, [i]: v }));
  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold text-balance">Read the questions, then listen</h2><p className="mt-2 max-w-prose leading-relaxed text-muted">Read the {list.length} questions first, then press play. You do not need to understand everything.</p></div>
      <PlayRange player={player} start={target.clip.start} end={target.clip.end} label="Play" />
      <ol className="space-y-6">
        {list.map((q, i) => {
          const ok = isRight(q, i);
          const [before, after] = q.q.split('___');
          return (
            <li key={i}>
              {q.kind === 'choice' ? (
                <fieldset disabled={checked}>
                  <legend className="font-semibold">{i + 1}. {q.q}</legend>
                  <div className="mt-2 grid gap-2">
                    {(q.options ?? []).map((o) => {
                      const on = answers[i] === o;
                      const cls = checked ? (o === q.answer ? 'border-ok bg-ok-soft' : on ? 'border-pen bg-pen-soft' : 'border-line') : on ? 'border-brand bg-brand-soft' : 'border-line hover:border-brand';
                      return <button key={o} type="button" aria-pressed={on} onClick={() => set(i, o)} className={`min-h-12 rounded-lg border-2 px-4 py-2 text-left ${cls}`}>{o}</button>;
                    })}
                  </div>
                </fieldset>
              ) : (
                <label className="block font-semibold leading-loose">{i + 1}. {before}
                  <input value={answers[i] ?? ''} disabled={checked} onChange={(e) => set(i, e.target.value)} aria-label={`Question ${i + 1}`} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} className={`mx-1 h-11 w-40 max-w-full rounded-lg border-2 bg-surface px-3 font-normal focus:border-brand focus:outline-none ${checked ? (ok ? 'border-ok bg-ok-soft' : 'border-pen bg-pen-soft') : 'border-line'}`} />{after}
                </label>
              )}
              {checked && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="min-w-0 flex-1 basis-60 text-sm"><span className={`font-semibold ${ok ? 'text-ok' : 'text-pen'}`}>{ok ? 'Correct.' : `Answer: ${q.answer}.`}</span> {q.vi}</p>
                  <Button size="sm" variant="secondary" disabled={player.status !== 'ready'} onClick={() => { const s = target.track.sentences[q.sentence]; void player.play(Math.max(0, s.start - 0.12), s.end + 0.15); }}><Play className="size-4" /> Play this part</Button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-medium">{checked ? `${right}/${list.length} correct` : ''}</p>
        {checked ? <Button size="lg" onClick={onDone}>Next: write</Button> : <Button size="lg" onClick={() => { player.stop(); setChecked(true); }}>Check</Button>}
      </div>
    </div>
  );
};

export const Marks: React.FC<{ result: DictationResult }> = ({ result }) => (
  <p className="text-xl leading-loose">
    {result.marks.map((m, i) => (
      <React.Fragment key={i}><span className={m.mark === 'missed' ? 'rounded bg-pen-soft px-1 font-semibold text-pen underline decoration-2 underline-offset-4' : m.mark === 'near' ? 'rounded bg-marker px-1 text-marker-ink' : ''}>{m.word}</span> </React.Fragment>
    ))}
  </p>
);

export const Dictation: React.FC<{ sentences: PackSentence[]; player: ClipPlayer; onDone: (r: Record<number, DictationResult>) => void; doneLabel?: string }> = ({ sentences, player, onDone, doneLabel = 'See the script' }) => {
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [results, setResults] = useState<Record<number, DictationResult>>({});
  const input = useRef<HTMLInputElement>(null);
  const s = sentences[i];
  const result = results[s.id];
  const play = () => player.play(Math.max(0, s.start - 0.12), s.end + 0.15);
  const { status } = player;
  useEffect(() => { if (status === 'ready') void play(); if (window.matchMedia('(min-width: 768px)').matches) input.current?.focus(); }, [i, status]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (result) return;
    const r = compareDictation(s.text, text);
    addToLog({ dictWords: r.total, dictFirstTry: r.heard });
    setResults((p) => ({ ...p, [s.id]: r }));
  };
  const next = () => { if (i + 1 < sentences.length) { setI(i + 1); setText(''); } else onDone(results); };
  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold">Write what you hear</h2><p className="mt-2 text-muted">Sentence {i + 1}/{sentences.length}. Play it as many times as you like. Leave a gap for words you miss.</p></div>
      <PlayRange player={player} start={Math.max(0, s.start - 0.12)} end={s.end + 0.15} label="Play" />
      <form onSubmit={submit} className="space-y-4">
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} disabled={!!result} aria-label="The sentence you heard" placeholder="Type what you hear" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} className="min-h-13 w-full rounded-lg border-2 border-line bg-surface px-4 text-lg focus:border-brand focus:outline-none" />
        <div aria-live="polite">{result && <div className="space-y-1"><Marks result={result} /><p className="text-sm text-muted">{result.heard}/{result.total} words{result.marks.some((m) => m.mark === 'near') ? '. Yellow means right word, small spelling mistake' : ''}</p></div>}</div>
        <div className="flex justify-end">{result ? <Button size="lg" onClick={next} autoFocus>{i + 1 < sentences.length ? 'Next' : doneLabel}</Button> : <Button size="lg" type="submit">Check</Button>}</div>
      </form>
    </div>
  );
};

const Reveal: React.FC<{ target: ClipRef; sentences: PackSentence[]; results: Record<number, DictationResult>; player: ClipPlayer; onDone: () => void }> = ({ target, sentences, results, player, onDone }) => {
  const { srsItems, addSrsItem } = useApp();
  const missed = useMemo(() => {
    const out = new Map<string, { word: string; sentence: PackSentence }>();
    for (const s of sentences) for (const m of results[s.id]?.marks ?? []) {
      const key = normalizeWord(m.word);
      if (m.mark === 'missed' && key && !out.has(key)) out.set(key, { word: m.word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''), sentence: s });
    }
    return [...out.entries()].map(([key, v]) => ({ key, ...v })).sort((a, b) => Number(isContentWord(b.key)) - Number(isContentWord(a.key))).slice(0, 12);
  }, [sentences, results]);
  const [reasons, setReasons] = useState<Record<string, MissReason>>({});
  const [meanings, setMeanings] = useState<Record<string, string>>({});
  useEffect(() => {
    let alive = true;
    Promise.all(missed.map(async (m) => [m.key, await lookupMeaning(m.key)] as const)).then((list) => alive && setMeanings(Object.fromEntries(list.filter(([, v]) => v)) as Record<string, string>));
    return () => { alive = false; };
  }, [missed]);
  const known = useMemo(() => new Set(srsItems.map((i) => i.front.toLowerCase())), [srsItems]);
  const unknown = missed.filter((m) => reasons[m.key] === 'word');
  const finish = () => {
    for (const m of unknown) {
      const back = meanings[m.key]?.trim();
      if (!back || known.has(m.key)) continue;
      addSrsItem({ type: 'vocab', front: m.key, back, example: m.sentence.text, audio: { packId: target.pack.id, file: target.track.file, start: Math.max(0, m.sentence.start - 0.12), end: m.sentence.end + 0.15 } });
    }
    addSoundMisses(missed.filter((m) => reasons[m.key] === 'link').flatMap((m) => {
      const words = splitWords(m.sentence.text);
      return soundKindOf(words, words.findIndex((w) => normalizeWord(w) === m.key)) ?? [];
    }));
    onDone();
  };
  return (
    <div className="space-y-7">
      <div><h2 className="text-2xl font-bold">Script</h2><p className="mt-2 text-muted">Press a sentence to hear it again. Speed: {wordsPerMinute(sentences)} words a minute.</p></div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" disabled={player.status !== 'ready'} onClick={() => (player.playing ? player.stop() : player.play(target.clip.start, target.clip.end))}>{player.playing ? <Pause className="size-4" /> : <Play className="size-4" />}{player.playing ? 'Stop' : 'Play all'}</Button>
        <Speed player={player} />
      </div>
      <div className="space-y-0.5 text-lg leading-relaxed">
        {sentences.map((s) => (
          <button key={s.id} type="button" onClick={() => player.play(Math.max(0, s.start - 0.12), s.end + 0.15)} className="block min-h-11 w-full rounded-lg px-2 py-1.5 text-left hover:bg-brand-soft">
            {results[s.id] ? results[s.id].marks.map((m, i) => <React.Fragment key={i}><span className={m.mark === 'missed' ? 'font-semibold text-pen underline underline-offset-4' : ''}>{m.word}</span> </React.Fragment>) : s.text}
          </button>
        ))}
      </div>
      {missed.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold">Why did you miss it?</h3>
          <p className="mt-1 text-sm text-muted">New words go to your review list with this audio.</p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {missed.map((m) => (
              <li key={m.key} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                <strong className="min-w-24 flex-1 text-lg font-semibold">{m.word}</strong>
                {([['word', 'New word'], ['link', 'I know it but did not hear it']] as const).map(([id, label]) => (
                  <Button key={id} size="sm" variant={reasons[m.key] === id ? 'primary' : 'secondary'} aria-pressed={reasons[m.key] === id} onClick={() => setReasons((r) => ({ ...r, [m.key]: id }))}>{label}</Button>
                ))}
                {reasons[m.key] === 'word' && <input value={meanings[m.key] ?? ''} onChange={(e) => setMeanings((p) => ({ ...p, [m.key]: e.target.value }))} aria-label={`Nghĩa của ${m.word}`} placeholder={known.has(m.key) ? 'Already in your list' : 'Gõ nghĩa tiếng Việt để lưu'} disabled={known.has(m.key)} className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 focus:border-brand focus:outline-none" />}
                {reasons[m.key] === 'link' && <p className="w-full text-sm text-muted">Play that sentence at 0.75x. Notice how the last sound joins the next word. Then play it at 1x.</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex justify-end"><Button size="lg" onClick={finish}>Next: speak</Button></div>
    </div>
  );
};

const Shadow: React.FC<{ sentences: PackSentence[]; player: ClipPlayer; onDone: () => void }> = ({ sentences, player, onDone }) => {
  const [i, setI] = useState(0);
  const rec = useRecorder();
  const s = sentences[i];
  const start = () => { player.stop(); void rec.start(); };
  const stop = () => { rec.stop(); addToLog({ shadowed: 1 }); };
  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold">Copy the speaker</h2><p className="mt-2 text-muted">Sentence {i + 1}/{sentences.length}. Listen, then say it with the same rhythm. If you can say it, you can hear it.</p></div>
      <p className="text-xl leading-relaxed">{s.text}</p>
      <PlayRange player={player} start={Math.max(0, s.start - 0.12)} end={s.end + 0.15} label="Play" />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" size="lg" onClick={rec.recording ? stop : start}>{rec.recording ? <Square className="size-4" /> : rec.url ? <RotateCcw className="size-4" /> : <Mic className="size-4" />}{rec.recording ? 'Stop' : rec.url ? 'Record again' : 'Record my voice'}</Button>
        {rec.url && !rec.recording && <audio key={rec.url} src={rec.url} controls className="h-11 max-w-full" />}
      </div>
      {rec.error && <p className="text-sm text-pen">{rec.error}</p>}
      <div className="flex justify-end"><Button size="lg" disabled={rec.recording} onClick={() => (i + 1 < sentences.length ? setI(i + 1) : onDone())}>{i + 1 < sentences.length ? 'Next' : 'Finish'}</Button></div>
    </div>
  );
};
