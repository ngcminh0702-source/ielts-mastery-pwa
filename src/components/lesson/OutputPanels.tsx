import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { gradeIeltsWriting, reviewWritingOutline } from '../../services/gemini';
import { hashString } from '../../services/exercise';
import { readEssay, saveEssay } from '../../services/outputTasks';
import { Button } from '../ui';

export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState('');
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState('');
  const recorder = useRef<MediaRecorder | null>(null);
  const urlRef = useRef('');
  // Đổi số mỗi lần dừng hoặc rời trang: lượt xin micro nào mang số cũ thì tắt micro ngay.
  const turn = useRef(0);

  const stop = () => {
    turn.current++;
    if (recorder.current?.state === 'recording') recorder.current.stop();
    setRecording(false);
  };
  const start = async () => {
    if (recorder.current?.state === 'recording') return;
    const mine = ++turn.current;
    setError('');
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const tracks = stream.getTracks();
      if (mine !== turn.current) { tracks.forEach((t) => t.stop()); return; }
      const chunks: Blob[] = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      mr.onstop = () => {
        tracks.forEach((t) => t.stop());
        if (alive.current === false) return;
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const made = new Blob(chunks, { type: mr.mimeType });
        setBlob(made);
        urlRef.current = URL.createObjectURL(made);
        setUrl(urlRef.current);
      };
      mr.start();
      recorder.current = mr;
      setRecording(true);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      if (mine === turn.current) setError('The microphone is not working. Allow this page to use the microphone and try again.');
    }
  };
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => {
    alive.current = false;
    turn.current++;
    if (recorder.current?.state === 'recording') recorder.current.stop();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }; }, []);
  return { recording, url, blob, error, start, stop };
}

export const SpeakingPanel: React.FC<{ models: { question: string; sampleAnswer: string }[] }> = ({ models }) => {
  const rec = useRecorder();
  const [shown, setShown] = useState<Record<number, boolean>>({});
  return (
    <div className="space-y-4">
      {models.map((m, i) => (
        <div key={i}>
          <p className="font-medium">{m.question}</p>
          {shown[i] ? <p className="mt-1 text-muted">{m.sampleAnswer}</p> : <Button size="sm" variant="quiet" className="-ml-3" onClick={() => setShown((s) => ({ ...s, [i]: true }))}>Show a sample answer</Button>}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={rec.recording ? rec.stop : rec.start}>
          {rec.recording ? <Square className="size-4" /> : <Mic className="size-4" />} {rec.recording ? 'Stop recording' : 'Record my answer'}
        </Button>
        {rec.url && <audio src={rec.url} controls className="h-11 max-w-full" />}
      </div>
      {rec.error && <p className="text-sm text-pen">{rec.error}</p>}
    </div>
  );
};

export const WritingPanel: React.FC<{ prompt: string }> = ({ prompt }) => {
  const draftId = `p${hashString(prompt)}`;
  const { settings } = useApp();
  const [text, setText] = useState(() => readEssay(draftId)?.texts[0] ?? '');
  useEffect(() => { if (text.trim()) saveEssay(draftId, { texts: [text], sec: 0 }); }, [text, draftId]);
  const [busy, setBusy] = useState<'' | 'outline' | 'grade'>('');
  const [feedback, setFeedback] = useState('');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const hasKey = settings.geminiApiKey.trim() !== '';
  const run = async (kind: 'outline' | 'grade') => {
    setBusy(kind);
    setFeedback('');
    try {
      const fn = kind === 'outline' ? reviewWritingOutline : gradeIeltsWriting;
      setFeedback(await fn(settings.geminiApiKey, settings.geminiModel, prompt, text));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'The AI did not answer. Check your internet and try again.');
    } finally {
      setBusy('');
    }
  };
  return (
    <div className="space-y-3">
      <p className="font-medium">{prompt}</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} aria-label="Your writing" placeholder="Write here in English" className="w-full rounded-lg border-2 border-line bg-surface p-3 text-base leading-relaxed focus:border-brand focus:outline-none" />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" disabled={!hasKey || !!busy} onClick={() => run('outline')}>{busy === 'outline' ? 'Reading…' : 'Help with a plan'}</Button>
        <Button disabled={!hasKey || !!busy || words < 20} onClick={() => run('grade')}>{busy === 'grade' ? 'Marking…' : 'Mark my writing'}</Button>
        <span className="text-sm text-muted tabular-nums">{words} words</span>
      </div>
      {!hasKey && <p className="text-sm text-muted">Muốn AI chấm thì nhập Gemini API key trong Settings.</p>}
      {feedback && <div className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg bg-brand-soft p-4 leading-relaxed">{feedback}</div>}
    </div>
  );
};
