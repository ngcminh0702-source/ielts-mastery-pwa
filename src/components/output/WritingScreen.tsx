import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { fixesToLog, markWriting, repeatedErrors, writingPrompt, type AiMark } from '../../services/aiMark';
import { countWords, dataAsText, essayKey, readEssay, saveEssay, saveOutput, selfBand, WRITING_CHECK, WRITING_RULES, type TaskData, type WritingKind } from '../../services/outputTasks';
import { gapOf, recentPhrases } from '../../services/phrases';
import { getTodayISO } from '../../services/srs';
import { ExamShell, formatClock, useSeconds } from '../exam/ExamShell';
import { Button } from '../ui';
import { MarkCard, SelfCheck } from './MarkPanels';
import { TaskFigure } from './TaskFigure';

export interface WritingPart { kind: WritingKind; prompt: string; data?: TaskData; guide?: string[]; phrases?: string[]; sample?: string }
interface Props {
  id: string;
  title: string;
  parts: WritingPart[];
  /** Buổi bị rút ngắn: chỉ cần mở bài và một đoạn thân. */
  short?: boolean;
  minutes: number;
  mock?: boolean;
  onFinish: (band: number | undefined, minutes: number) => void;
  onClose: () => void;
}

export const WritingScreen: React.FC<Props> = ({ id, title, parts, short, minutes, mock, onFinish, onClose }) => {
  const { settings, errorLogs, addErrorLog, srsItems } = useApp();
  const [learned] = useState(() => recentPhrases(srsItems));
  const [initial] = useState(() => readEssay(id) ?? { texts: [], sec: 0 });
  const [texts, setTexts] = useState<string[]>(() => parts.map((_, i) => initial.texts[i] ?? ''));
  const [index, setIndex] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);
  const [marks, setMarks] = useState<Record<number, { mark: AiMark; text: string }>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<'write' | 'check' | 'done'>('write');
  const [picks, setPicks] = useState<Record<number, number>>({});
  /** Điểm đã lưu, sửa gì sau đó cũng không đổi. */
  const [saved, setSaved] = useState<number | null>(null);
  const sec = useSeconds(phase === 'write', initial.sec);
  const part = parts[index];
  const text = texts[index];
  const words = countWords(text);
  const rule = WRITING_RULES[part.kind];
  const need = short && part.kind === 'task2' ? 120 : short && part.kind === 'task1' ? 80 : rule.min;
  const limit = minutes * 60;

  // Mở cùng một bài ở hai tab thì tab kia viết gì tab này theo nấy, để bản cũ không đè lên bản mới.
  useEffect(() => {
    const follow = (e: StorageEvent) => {
      if (e.key !== essayKey(id) || !e.newValue) return;
      const other = readEssay(id);
      if (other) setTexts((t) => (t.some((x, i) => x !== (other.texts[i] ?? '')) ? t.map((_, i) => other.texts[i] ?? '') : t));
    };
    window.addEventListener('storage', follow);
    return () => window.removeEventListener('storage', follow);
  }, [id]);
  // Lưu theo từng chữ, đóng máy giữa chừng vẫn còn bài.
  useEffect(() => { if (texts.some((t) => t.trim())) setSaveFailed(!saveEssay(id, { texts, sec })); }, [texts, Math.floor(sec / 10), id]);

  const mark = async () => {
    const at = index, sent = text;
    setBusy(true);
    setErrors((e) => ({ ...e, [at]: '' }));
    try {
      const result = await markWriting(settings.geminiApiKey, settings.geminiModel, writingPrompt(part.kind, part.prompt, sent, dataAsText(part.data)));
      setMarks((m) => ({ ...m, [at]: { mark: result, text: sent } }));
      fixesToLog(result, 'Writing', `${title}${parts.length > 1 ? `, Task ${at + 1}` : ''}`).forEach(addErrorLog);
    } catch (err) {
      setErrors((e) => ({ ...e, [at]: err instanceof Error ? err.message : 'Not marked yet. Your text is safe, try again later.' }));
    } finally {
      setBusy(false);
    }
  };

  // Task 2 nặng gấp đôi Task 1, đúng cách tính của kỳ thi.
  const aiBand = parts.every((_, i) => marks[i]?.text === texts[i])
    ? Math.round((parts.reduce((a, p, i) => a + marks[i].mark.overall * (p.kind === 'task2' ? 2 : 1), 0) / parts.reduce((a, p) => a + (p.kind === 'task2' ? 2 : 1), 0)) * 2) / 2
    : null;
  const band = aiBand ?? selfBand(WRITING_CHECK, picks);
  const enough = parts.every((_, i) => countWords(texts[i]) >= 20);
  const finish = () => {
    saveOutput({ id, date: getTodayISO(), skill: 'Writing', title, words: texts.reduce((a, t) => a + countWords(t), 0), seconds: sec, band: band ?? undefined, by: aiBand !== null ? 'ai' : band !== null ? 'self' : undefined });
    onFinish(band ?? undefined, Math.max(1, Math.round(sec / 60)));
    setSaved(band);
    setPhase('done');
  };
  const current = marks[index];
  const hasKey = settings.geminiApiKey.trim() !== '';

  return (
    <ExamShell title={title} onClose={onClose} clock={phase !== 'write' ? undefined : sec > limit ? `Over ${formatClock(sec - limit)}` : formatClock(limit - sec)} clockAlert={sec > limit}>
      <main className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4 sm:py-8">
        <div className="mx-auto max-w-3xl">
          {parts.length > 1 && <div className="mb-3 flex gap-1">{parts.map((_, i) => <Button key={i} size="sm" variant={i === index ? 'primary' : 'secondary'} onClick={() => setIndex(i)}>Task {i + 1}</Button>)}</div>}
          <section className="rounded-xl border border-line bg-surface p-4 sm:p-6">
            <p className="text-sm text-muted">{short ? 'Short day: write the introduction and one body paragraph' : `${rule.label}, at least ${need} words`}</p>
            <h2 className="mt-1 max-w-prose text-lg font-semibold leading-relaxed">{part.prompt}</h2>
            {part.data && <TaskFigure data={part.data} />}
            {!mock && part.guide && (
              <details className="mt-4 rounded-lg bg-brand-soft px-4 py-3" open={!text}>
                <summary className="cursor-pointer font-semibold">Tips before you write</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5">{part.guide.map((g) => <li key={g}>{g}</li>)}</ul>
                {part.phrases && <p className="mt-3"><span className="font-semibold">Useful phrases:</span> {part.phrases.join('; ')}</p>}
              </details>
            )}
            {!mock && learned.length > 0 && (
              <p className="mt-3 leading-relaxed"><span className="font-semibold">Try to use one of your new phrases:</span> {learned.map((p, i) => { const used = gapOf(text, p) !== null; return <React.Fragment key={p}>{i > 0 && ', '}<span className={used ? 'font-semibold text-ok' : ''}>{p}{used && ' (used)'}</span></React.Fragment>; })}</p>
            )}
            <textarea value={text} readOnly={busy || phase === 'done'} onChange={(e) => setTexts((t) => t.map((x, i) => (i === index ? e.target.value : x)))} rows={part.kind === 'sentences' ? 8 : 14} lang="en" spellCheck={!mock} aria-label="Your writing" placeholder="Write here in English" className="mt-4 w-full rounded-lg border-2 border-line bg-surface p-3 text-base leading-relaxed focus:border-brand focus:outline-none" />
            <p className="mt-1 text-sm tabular-nums"><span className={words >= need ? 'text-ok' : 'text-muted'}>{words}/{need} words</span>{text && !saveFailed && <span className="text-muted">, saved</span>}</p>
            {saveFailed && <p role="alert" className="mt-1 text-sm text-pen">Trình duyệt hết chỗ nên bài chưa được lưu. Hãy chép bài ra chỗ khác trước khi đóng.</p>}
            {phase === 'write' && <Button size="lg" className="mt-4" disabled={!enough} onClick={() => setPhase('check')}>Finished, review it</Button>}
            {phase === 'write' && parts.length > 1 && !enough && <p className="mt-2 text-sm text-muted">Write both tasks before you finish.</p>}
          </section>

          {phase !== 'write' && (
            <>
              {hasKey ? (
                <div className="mt-4 rounded-lg border border-line bg-surface p-4">
                  <Button disabled={busy || phase === 'done' || words < 20 || current?.text === text} onClick={mark}>{busy ? 'Marking…' : current?.text === text ? 'Marked' : parts.length > 1 ? `Mark Task ${index + 1} with AI` : 'Mark with AI'}</Button>
                  <p className="mt-2 text-sm text-muted">Bài viết được gửi tới Google Gemini để chấm.</p>
                  {errors[index] && <p role="alert" className="mt-2 text-pen">{errors[index]}</p>}
                </div>
              ) : <p className="mt-4 text-sm text-muted">Muốn AI chấm thì nhập Gemini API key trong Settings. Không có vẫn tự chấm được ở dưới.</p>}
              {current && <MarkCard mark={current.mark} repeated={repeatedErrors(errorLogs, 'Writing')} />}
              {part.sample && (
                <details className="mt-4 rounded-lg border border-line bg-surface p-4"><summary className="cursor-pointer font-semibold">Show a sample answer</summary><p className="mt-3 max-w-prose whitespace-pre-line leading-relaxed" lang="en">{part.sample}</p></details>
              )}
              {aiBand === null && phase !== 'done' && <SelfCheck items={WRITING_CHECK} picks={picks} onPick={(i, k) => setPicks((p) => ({ ...p, [i]: k }))} />}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {phase === 'done' ? <><p className="font-semibold text-ok">Writing saved{saved !== null ? `, band ${saved.toFixed(1)}` : ''}</p><Button onClick={onClose}>Go to Today</Button></> : <Button size="lg" disabled={busy || (mock && band === null)} onClick={finish}>Save and finish</Button>}
              </div>
              {phase === 'check' && mock && band === null && <p className="mt-2 text-sm text-muted">A mock test needs a score. Ask the AI to mark both tasks, or mark all four lines yourself.</p>}
            </>
          )}
        </div>
      </main>
    </ExamShell>
  );
};
export const clearEssay = (id: string) => localStorage.removeItem(essayKey(id));
