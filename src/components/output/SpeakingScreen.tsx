import { pl } from '../../services/en';
import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fixesToLog, markSpeaking, repeatedErrors, speakingPrompt, type AiMark } from '../../services/aiMark';
import { saveOutput, selfBand, SPEAKING_CHECK } from '../../services/outputTasks';
import { speak } from '../../services/speech';
import { getTodayISO } from '../../services/srs';
import { ExamShell, formatClock, useSeconds } from '../exam/ExamShell';
import { useRecorder } from '../lesson/OutputPanels';
import { Button } from '../ui';
import { MarkCard, SelfCheck } from './MarkPanels';

/** cue là câu nói dài có thời gian chuẩn bị, questions là hỏi đáp từng câu. */
export interface SpeakingPart { label: string; kind: 'questions' | 'cue'; heading?: string; items: string[]; prep?: number; talk: number }
interface Props {
  id: string; title: string; parts: SpeakingPart[]; mock?: boolean;
  guide?: string[]; phrases?: string[]; sample?: string;
  onFinish: (band: number | undefined, minutes: number) => void;
  onClose: () => void;
}
const asText = (p: SpeakingPart) => `${p.label}. ${p.heading ?? ''}\n${p.items.map((x) => `- ${x}`).join('\n')}`;

const PartPanel: React.FC<{ part: SpeakingPart; hidden: boolean; phase: 'talk' | 'check' | 'done'; onRecorded: (b: Blob) => void }> = ({ part, hidden, phase, onRecorded }) => {
  const rec = useRecorder();
  const [mode, setMode] = useState<'idle' | 'prep' | 'talk'>('idle');
  const [left, setLeft] = useState(0);
  const sent = useRef<Blob | null>(null);
  useEffect(() => { if (rec.blob && rec.blob !== sent.current) { sent.current = rec.blob; onRecorded(rec.blob); } }, [rec.blob, onRecorded]);
  const beginTalk = () => { setMode('talk'); setLeft(part.talk); void rec.start(); };
  const stop = () => { rec.stop(); setMode('idle'); setLeft(0); };
  // Chuyển phần hoặc sang bước xem lại thì dừng đếm giờ và thu âm, không thì hết giờ chuẩn bị micro sẽ tự bật.
  useEffect(() => { if (mode !== 'idle') stop(); }, [hidden, phase]);
  useEffect(() => { if (rec.error) { setMode('idle'); setLeft(0); } }, [rec.error]);
  useEffect(() => {
    if (mode === 'idle') return;
    if (left <= 0) { if (mode === 'prep') beginTalk(); else stop(); return; }
    const t = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left, mode]);
  return (
    <section hidden={hidden} className="rounded-xl border border-line bg-surface p-4 sm:p-6">
      <p className="text-sm text-muted">{part.kind === 'cue' ? `${part.prep ? `Prepare for ${part.prep} seconds, then ` : ''}speak for about ${pl(Math.round(part.talk / 60), 'minute')}` : 'Answer each question in 2 to 4 sentences'}</p>
      {part.heading && <h2 className="mt-1 text-xl font-bold leading-snug" lang="en">{part.heading}</h2>}
      <ul className={`mt-3 space-y-2 text-lg ${part.kind === 'cue' ? 'list-disc pl-6' : ''}`} lang="en">
        {part.items.map((q) => <li key={q} className={part.kind === 'questions' ? 'flex items-start gap-2' : ''}>
          {part.kind === 'questions' && <button type="button" onClick={() => speak(q)} disabled={rec.recording} aria-label={`Play the question: ${q}`} className="grid size-9 shrink-0 place-items-center rounded-lg text-brand hover:bg-brand-soft disabled:opacity-45"><Volume2 className="size-5" /></button>}
          <span className={part.kind === 'questions' ? 'pt-1' : ''}>{q}</span>
        </li>)}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        {mode === 'idle' && phase !== 'done' && <Button onClick={() => { if (part.prep) { setMode('prep'); setLeft(part.prep); } else beginTalk(); }}><Mic className="size-4" /> {rec.url ? 'Speak again' : part.prep ? 'Start preparing' : 'Start speaking'}</Button>}
        {mode === 'prep' && <><p className="font-semibold tabular-nums">Prepare: {left} seconds left</p><Button variant="secondary" onClick={beginTalk}>Speak now</Button></>}
        {mode === 'talk' && <><Button variant="secondary" onClick={stop}><Square className="size-4" /> Stop</Button><p className="font-semibold tabular-nums">{rec.recording ? 'Recording' : 'Opening the microphone'}, {formatClock(left)} left</p></>}
        {rec.url && mode === 'idle' && <audio src={rec.url} controls className="h-11 max-w-full" />}
      </div>
      {rec.error && <p role="alert" className="mt-2 text-sm text-pen">{rec.error} No microphone? Speak aloud and mark yourself.</p>}
    </section>
  );
};

export const SpeakingScreen: React.FC<Props> = ({ id, title, parts, mock, guide, phrases, sample, onFinish, onClose }) => {
  const { settings, errorLogs, addErrorLog } = useApp();
  const [index, setIndex] = useState(0);
  const [blobs, setBlobs] = useState<Record<number, Blob>>({});
  const [marks, setMarks] = useState<Record<number, { mark: AiMark; blob: Blob }>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<'talk' | 'check' | 'done'>('talk');
  const [picks, setPicks] = useState<Record<number, number>>({});
  /** Điểm đã lưu, chọn lại sau đó cũng không đổi. */
  const [saved, setSaved] = useState<number | null>(null);
  const sec = useSeconds(phase === 'talk');
  // Mỗi phần giữ một hàm cố định, để bản thu không bị báo lại nhiều lần.
  const [keep] = useState(() => parts.map((_, i) => (b: Blob) => setBlobs((s) => ({ ...s, [i]: b }))));
  const cueAt = Math.max(0, parts.findIndex((p) => p.kind === 'cue'));

  const mark = async (i: number) => {
    const blob = blobs[i];
    setBusy(true);
    setErrors((e) => ({ ...e, [i]: '' }));
    try {
      const result = await markSpeaking(settings.geminiApiKey, settings.geminiModel, speakingPrompt(asText(parts[i])), blob);
      setMarks((m) => ({ ...m, [i]: { mark: result, blob } }));
      fixesToLog(result, 'Speaking', `${title}, ${parts[i].label}`).forEach(addErrorLog);
    } catch (err) {
      setErrors((e) => ({ ...e, [i]: err instanceof Error ? err.message : 'Not marked yet. Your recording is safe, try again later.' }));
    } finally {
      setBusy(false);
    }
  };
  const fresh = parts.map((_, i) => (marks[i] && marks[i].blob === blobs[i] ? marks[i].mark : null));
  const aiBands = fresh.filter((m): m is AiMark => !!m).map((m) => m.overall);
  // Phần nói dài là phần nói lên nhiều nhất, nên có điểm phần đó mới lấy điểm AI.
  const aiBand = fresh[cueAt] ? Math.round((aiBands.reduce((a, b) => a + b, 0) / aiBands.length) * 2) / 2 : null;
  const band = aiBand ?? selfBand(SPEAKING_CHECK, picks);
  const hasKey = settings.geminiApiKey.trim() !== '';
  const finish = () => {
    saveOutput({ id, date: getTodayISO(), skill: 'Speaking', title, seconds: sec, band: band ?? undefined, by: aiBand !== null ? 'ai' : band !== null ? 'self' : undefined });
    onFinish(band ?? undefined, Math.max(1, Math.round(sec / 60)));
    setSaved(band);
    setPhase('done');
  };
  const close = () => {
    if (phase !== 'done' && Object.keys(blobs).length && !window.confirm('Your recording is kept only while this screen is open. Close and lose it?')) return;
    onClose();
  };
  return (
    <ExamShell title={title} onClose={close}>
      <main className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4 sm:py-8">
        <div className="mx-auto max-w-3xl">
          {parts.length > 1 && <div className="mb-3 flex gap-1">{parts.map((p, i) => <Button key={p.label} size="sm" variant={i === index ? 'primary' : 'secondary'} onClick={() => setIndex(i)}>{p.label}</Button>)}</div>}
          {!mock && guide && phase === 'talk' && (
            <details className="mb-4 rounded-lg bg-brand-soft px-4 py-3" open={!Object.keys(blobs).length}>
              <summary className="cursor-pointer font-semibold">Tips before you speak</summary>
              <ul className="mt-2 list-disc space-y-1 pl-5">{guide.map((g) => <li key={g}>{g}</li>)}</ul>
              {phrases && <p className="mt-3"><span className="font-semibold">Useful phrases:</span> {phrases.join('; ')}</p>}
            </details>
          )}
          {parts.map((p, i) => <PartPanel key={p.label} part={p} hidden={i !== index} phase={phase} onRecorded={keep[i]} />)}
          {phase === 'talk' && (
            <div className="mt-4 flex flex-wrap gap-2">
              {index < parts.length - 1 && <Button variant="secondary" onClick={() => setIndex(index + 1)}>Go to {parts[index + 1].label}</Button>}
              <Button variant={index < parts.length - 1 ? 'quiet' : 'primary'} onClick={() => setPhase('check')}>Finished, review it</Button>
            </div>
          )}
          {phase !== 'talk' && (
            <>
              {hasKey ? (
                <div className="mt-4 rounded-lg border border-line bg-surface p-4">
                  <p>Bấm chấm thì <b>bản thu giọng nói</b> của {parts.length > 1 ? parts[index].label : 'bài này'} được gửi tới Google Gemini. Không bấm thì bản thu chỉ ở trên máy.</p>
                  <Button className="mt-3" disabled={busy || phase === 'done' || !blobs[index] || !!fresh[index]} onClick={() => mark(index)}>{busy ? 'Marking…' : fresh[index] ? 'Marked' : 'Send recording for marking'}</Button>
                  {!blobs[index] && <p className="mt-2 text-sm text-muted">No recording for this part yet.</p>}
                  {errors[index] && <p role="alert" className="mt-2 text-pen">{errors[index]}</p>}
                </div>
              ) : <p className="mt-4 text-sm text-muted">Muốn AI nghe và chấm thì nhập Gemini API key trong Settings. Không có vẫn nghe lại và tự chấm được.</p>}
              {fresh[index] && <MarkCard mark={fresh[index]!} repeated={repeatedErrors(errorLogs, 'Speaking')} />}
              {sample && <details className="mt-4 rounded-lg border border-line bg-surface p-4"><summary className="cursor-pointer font-semibold">Show a sample answer</summary><p className="mt-3 max-w-prose leading-relaxed" lang="en">{sample}</p><Button size="sm" variant="secondary" className="mt-3" onClick={() => speak(sample, { rate: 0.95 })}><Volume2 className="size-4" /> Play the sample</Button></details>}
              {aiBand === null && phase !== 'done' && <SelfCheck items={SPEAKING_CHECK} picks={picks} onPick={(i, k) => setPicks((p) => ({ ...p, [i]: k }))} />}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {phase === 'done' ? <><p className="font-semibold text-ok">Speaking saved{saved !== null ? `, band ${saved.toFixed(1)}` : ''}</p><Button onClick={onClose}>Go to Today</Button></> : <Button size="lg" disabled={busy || (mock && band === null)} onClick={finish}>Save and finish</Button>}
              </div>
              {phase === 'check' && mock && band === null && <p className="mt-2 text-sm text-muted">A mock test needs a score. Ask the AI to mark Part 2, or mark all four lines yourself.</p>}
            </>
          )}
        </div>
      </main>
    </ExamShell>
  );
};
