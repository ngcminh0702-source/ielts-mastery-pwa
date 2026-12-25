import { en } from '../../services/en';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Play, Square } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { estimateIeltsBand } from '../../services/band';
import { matches } from '../../services/examGrade';
import { tallyTypes, typeFromName } from '../../services/examTypes';
import { gradeIeltsWriting, reviewWritingOutline } from '../../services/gemini';
import { skillLabel } from '../../services/lessonStore';
import { speakLines, stopSpeaking } from '../../services/speech';
import type { ExamListeningPart, ExamPaper, ExamQuestion, ExamSkill, ExamWritingTask } from '../../types';
import { useRecorder } from '../lesson/OutputPanels';
import { Button } from '../ui';
import { ExamShell, formatClock, useSeconds } from './ExamShell';

const accepted = (q: ExamQuestion) => (Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer]);
/** Đề có lựa chọn thì so nguyên văn lựa chọn, còn lại chấm như phiếu trả lời. */
const isRight = (q: ExamQuestion, a: string) => (q.options ? accepted(q).includes(a) : matches(a, accepted(q)));
const Panel: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => <div className={`rounded-xl border border-line bg-surface p-4 sm:p-6 ${className}`}>{children}</div>;

interface Props { paper: ExamPaper; skill: ExamSkill; onClose: () => void }

/** Bản nháp tự lưu: bấm Back hay tải lại trang thì mở đề ra vẫn còn. */
function usePaperDraft<T>(paperId: string, skill: string, empty: T) {
  const key = `ielts_v2_exam_${paperId}_${skill}`;
  const [initial] = useState<T>(() => {
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' ? { ...empty, ...v } : empty; } catch { return empty; }
  });
  const save = (value: T | null) => {
    try { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key); } catch { /* hết chỗ: vẫn làm tiếp được, chỉ không có bản nháp */ }
  };
  return { initial, save };
}

export const PaperExam: React.FC<Props> = (props) => (props.skill === 'Writing' ? <WritingExam {...props} /> : props.skill === 'Speaking' ? <SpeakingExam {...props} /> : <ObjectiveExam {...props} skill={props.skill} />);

const ObjectiveExam: React.FC<Props & { skill: 'Listening' | 'Reading' }> = ({ paper, skill, onClose }) => {
  const { recordExamAttempt, addErrorLog } = useApp();
  const sections = (skill === 'Listening' ? paper.listening : paper.reading) ?? [];
  const questions = useMemo(() => sections.flatMap((s) => s.questions), [sections]);
  const [index, setIndex] = useState(0);
  const draft = usePaperDraft(paper.id, skill, { answers: {} as Record<string, string>, sec: 0 });
  const [answers, setAnswers] = useState<Record<string, string>>(draft.initial.answers);
  const [score, setScore] = useState<number | null>(null);
  const sec = useSeconds(score === null, draft.initial.sec);
  useEffect(() => { if (score !== null) draft.save(null); else if (Object.keys(answers).length) draft.save({ answers, sec }); }, [answers, Math.floor(sec / 10), score]);
  const top = useRef<HTMLDivElement>(null);
  const limit = skill === 'Reading' ? (paper.reading ?? []).reduce((a, p) => a + p.recommendedMinutes, 0) * 60 : 0;
  const filled = questions.filter((q) => answers[q.id]?.trim()).length;
  const section = sections[index];
  useEffect(() => { top.current?.scrollIntoView({ block: 'start' }); }, [index, score]);

  const submit = () => {
    if (filled < questions.length && !window.confirm(`${questions.length - filled} answers are empty. Submit anyway?`)) return;
    stopSpeaking();
    const right = questions.filter((q) => isRight(q, answers[q.id] ?? '')).length;
    setScore(right);
    setIndex(0);
    recordExamAttempt({ examId: paper.id, examTitle: paper.title, tier: paper.tier, skill, correctCount: right, totalCount: questions.length, estimatedBand: estimateIeltsBand(right, questions.length, skill), durationMinutes: Math.max(1, Math.round(sec / 60)), byType: tallyTypes(questions.map((q) => ({ type: typeFromName(q.questionType), right: isRight(q, answers[q.id] ?? '') }))) });
    for (const q of [...questions].reverse()) {
      const a = (answers[q.id] ?? '').trim();
      if (a && !isRight(q, a)) addErrorLog({ skill, errorType: q.questionType, source: `${paper.title}, question ${q.number}`, note: `You wrote "${a}". Correct answer: "${accepted(q)[0]}"`, fixStrategy: q.explanation });
    }
  };
  const close = () => { if (score === null && filled > 0 && !window.confirm('Leave the test? Your answers are saved and you can continue later.')) return; stopSpeaking(); onClose(); };
  const overtime = limit > 0 && sec > limit;

  return (
    <ExamShell title={en(paper.title)} onClose={close} clock={score !== null ? undefined : limit ? (overtime ? `Over ${formatClock(sec - limit)}` : formatClock(limit - sec)) : formatClock(sec)} clockAlert={overtime}>
      {score !== null && (
        <div aria-live="polite" className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-ok-soft px-4 py-3">
          <div><p className="text-lg font-bold">{score}/{questions.length} correct, about band {estimateIeltsBand(score, questions.length, skill).toFixed(1)}</p><p className="text-sm">{questions.length < 40 ? 'This is a short test, so the band is a rough guess. ' : ''}{filled > score ? 'Your mistakes are saved in Library.' : ''}</p></div>
          <Button size="sm" onClick={close}>Done</Button>
        </div>
      )}
      <main className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4 lg:overflow-hidden">
        <div ref={top} />
        <div className="mx-auto grid max-w-6xl gap-4 lg:h-full lg:grid-cols-2">
          <div className="lg:min-h-0 lg:overflow-y-auto">
            {sections.length > 1 && (
              <div className="mb-3 flex gap-1">{sections.map((_, i) => <Button key={i} size="sm" variant={i === index ? 'primary' : 'secondary'} aria-current={i === index ? 'true' : undefined} onClick={() => { stopSpeaking(); setIndex(i); }}>{skill === 'Listening' ? 'Part' : 'Passage'} {i + 1}</Button>)}</div>
            )}
            {skill === 'Listening' ? <LinesPlayer key={index} part={section as ExamListeningPart} reveal={score !== null} /> : (
              <Panel><h2 className="text-xl font-bold">{en(section.title)}</h2>{'subtitle' in section && section.subtitle && <p className="mt-1 text-muted">{en(section.subtitle)}</p>}
                <div className="mt-4 max-w-prose space-y-4 text-base leading-relaxed sm:text-[1.0625rem]">{'paragraphs' in section && section.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div></Panel>
            )}
          </div>
          <div className="space-y-3 lg:min-h-0 lg:overflow-y-auto">
            {section.questions.map((q) => <Question key={q.id} q={q} value={answers[q.id] ?? ''} done={score !== null} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />)}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
              <p className="text-sm text-muted tabular-nums">{filled}/{questions.length} answered</p>
              {index + 1 < sections.length ? <Button onClick={() => { stopSpeaking(); setIndex(index + 1); }}>Go to part {index + 2}</Button> : score === null ? <Button onClick={submit}>Submit</Button> : <Button onClick={close}>Done</Button>}
            </div>
          </div>
        </div>
      </main>
    </ExamShell>
  );
};

const Question: React.FC<{ q: ExamQuestion; value: string; done: boolean; onChange: (v: string) => void }> = ({ q, value, done, onChange }) => {
  const right = done && isRight(q, value);
  return (
    <fieldset disabled={done} className={`rounded-xl border-2 bg-surface p-4 ${!done ? 'border-line' : right ? 'border-ok' : 'border-pen'}`}>
      <legend className="sr-only">Question {q.number}</legend>
      <p className="whitespace-pre-line font-medium"><span className="mr-2 text-brand tabular-nums">{q.number}.</span>{en(q.prompt)}</p>
      {q.options ? (
        <div className="mt-3 space-y-1.5">
          {q.options.map((o) => (
            <label key={o} className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2 ${done && accepted(q).includes(o) ? 'border-ok bg-ok-soft' : value === o ? (done ? 'border-pen bg-pen-soft' : 'border-brand bg-brand-soft') : 'border-line'} ${done ? '' : 'cursor-pointer hover:border-brand'}`}>
              <input type="radio" name={q.id} checked={value === o} onChange={() => onChange(o)} className="size-4 shrink-0 accent-[var(--brand)]" />{en(o)}
            </label>
          ))}
        </div>
      ) : <input value={value} onChange={(e) => onChange(e.target.value)} aria-label={`Question ${q.number}`} autoComplete="off" autoCapitalize="off" spellCheck={false} className="mt-3 h-11 w-full rounded-lg border-2 border-line bg-surface px-3 text-base focus:border-brand focus:outline-none" />}
      {done && (
        <div className="mt-3 border-t border-line pt-3 text-sm">
          {!right && <p>Answer: <strong>{accepted(q).join(' / ')}</strong></p>}
          {q.evidenceQuote && <p className="mt-1">In the text: {q.evidenceQuote}</p>}
          <p className="mt-1 text-muted">{q.explanation}</p>
        </div>
      )}
    </fieldset>
  );
};

const LinesPlayer: React.FC<{ part: ExamListeningPart; reveal: boolean }> = ({ part, reveal }) => {
  const [line, setLine] = useState(-1);
  const [plays, setPlays] = useState(0);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const toggle = () => {
    if (line >= 0) { stop.current?.(); setLine(-1); return; }
    setPlays((p) => p + 1);
    stop.current = speakLines(part.lines, { onLine: setLine, onEnd: () => setLine(-1) });
  };
  return (
    <Panel>
      <h2 className="text-xl font-bold">{en(part.title)}</h2>
      <p className="mt-1 text-muted">{en(part.instruction)}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button onClick={toggle}>{line >= 0 ? <Square className="size-4" /> : <Play className="size-4" />} {line >= 0 ? 'Stop' : plays ? 'Play again' : 'Play'}</Button>
        <p className="text-sm text-muted" aria-live="polite">{line >= 0 ? `Line ${line + 1}/${part.lines.length}` : 'This practice test uses a computer voice'}</p>
      </div>
      {reveal && <div className="mt-5 space-y-2 border-t border-line pt-4 leading-relaxed">{part.lines.map((l, i) => <p key={i} className={line === i ? 'bg-marker text-marker-ink' : ''}><strong>{l.speaker}:</strong> {l.text}</p>)}</div>}
    </Panel>
  );
};

const WritingExam: React.FC<Props> = ({ paper, onClose }) => {
  const { settings, recordExamAttempt } = useApp();
  const tasks = paper.writing ?? [];
  const [index, setIndex] = useState(0);
  const draft = usePaperDraft(paper.id, 'Writing', { essays: {} as Record<number, string>, sec: 0 });
  const [essays, setEssays] = useState<Record<number, string>>(draft.initial.essays);
  const [feedback, setFeedback] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<'' | 'outline' | 'grade'>('');
  const [gradedText, setGradedText] = useState<Record<number, string>>({});
  const [savedText, setSavedText] = useState<Record<number, string>>({});
  const loggedSec = useRef(0);
  const unsaved = tasks.some((_, i) => (essays[i] ?? '').trim() && essays[i] !== savedText[i]);
  const sec = useSeconds(unsaved || !Object.keys(savedText).length, draft.initial.sec);
  useEffect(() => { if (unsaved) draft.save({ essays, sec }); else if (Object.keys(savedText).length) draft.save(null); }, [essays, Math.floor(sec / 10), unsaved, savedText]);
  const task: ExamWritingTask = tasks[index];
  const essay = essays[index] ?? '';
  const words = essay.trim() ? essay.trim().split(/\s+/).length : 0;
  const hasKey = settings.geminiApiKey.trim() !== '';
  const limit = tasks.reduce((a, t) => a + t.recommendedMinutes, 0) * 60;
  const band = (text = '') => { const m = /OVERALL\s*BAND[:\s*]*([0-9](?:\.[05])?)/i.exec(text); return m ? Math.min(9, Number(m[1])) : null; };

  const run = async (kind: 'outline' | 'grade') => {
    setBusy(kind);
    const at = index;
    let text: string;
    try {
      text = await (kind === 'outline' ? reviewWritingOutline : gradeIeltsWriting)(settings.geminiApiKey, settings.geminiModel, task.prompt, essay, task.taskNumber === 1 ? 'task1' : 'task2');
    } catch (err) {
      text = err instanceof Error ? err.message : 'The AI did not answer. Check your internet and try again.';
    }
    setFeedback((f) => ({ ...f, [at]: text }));
    setGradedText((g) => ({ ...g, [at]: kind === 'grade' ? essay : '' }));
    setBusy('');
  };
  // Sửa bài sau khi chấm thì band cũ không còn đúng với bài nữa.
  const graded = essay && gradedText[index] === essay ? band(feedback[index]) : null;
  const saved = !!essay && savedText[index] === essay;
  const save = () => {
    if (graded === null) return;
    recordExamAttempt({ examId: paper.id, examTitle: `${paper.title}, Task ${task.taskNumber}`, tier: paper.tier, skill: 'Writing', estimatedBand: graded, durationMinutes: Math.max(1, Math.round((sec - loggedSec.current) / 60)), note: `${words} words` });
    loggedSec.current = sec;
    setSavedText((s) => ({ ...s, [index]: essay }));
  };
  return (
    <ExamShell title={en(paper.title)} onClose={onClose} clock={sec > limit ? `Over ${formatClock(sec - limit)}` : formatClock(limit - sec)} clockAlert={sec > limit}>
      <main className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4 sm:py-8">
        <div className="mx-auto max-w-3xl">
          {tasks.length > 1 && <div className="mb-3 flex gap-1">{tasks.map((t, i) => <Button key={i} size="sm" variant={i === index ? 'primary' : 'secondary'} onClick={() => setIndex(i)}>Task {t.taskNumber}</Button>)}</div>}
          <Panel>
            <h2 className="text-xl font-bold">{en(task.title)}</h2>
            <p className="mt-3 max-w-prose whitespace-pre-line leading-relaxed">{en(task.prompt)}</p>
            {task.chartSummary && <pre className="mt-3 overflow-x-auto rounded-lg bg-brand-soft p-4 text-sm">{en(task.chartSummary)}</pre>}
            <textarea value={essay} disabled={busy === 'grade'} onChange={(e) => setEssays((s) => ({ ...s, [index]: e.target.value }))} rows={14} aria-label="Your writing" placeholder="Write here in English" className="mt-4 w-full rounded-lg border-2 border-line bg-surface p-3 text-base leading-relaxed focus:border-brand focus:outline-none" />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="secondary" disabled={!hasKey || !!busy} onClick={() => run('outline')}>{busy === 'outline' ? 'Reading…' : 'Help with a plan'}</Button>
              <Button disabled={!hasKey || !!busy || words < 20} onClick={() => run('grade')}>{busy === 'grade' ? 'Marking…' : 'Mark my writing'}</Button>
              {graded !== null && <Button variant="secondary" disabled={saved} onClick={save}>{saved ? 'Saved' : `Save band ${graded.toFixed(1)}`}</Button>}
              <span className={`text-sm tabular-nums ${words >= task.minWords ? 'text-ok' : 'text-muted'}`}>{words}/{task.minWords} words</span>
            </div>
            {!hasKey && <p className="mt-2 text-sm text-muted">Muốn AI chấm thì nhập Gemini API key trong Settings.</p>}
            {feedback[index] && <div className="mt-4 whitespace-pre-wrap rounded-lg bg-brand-soft p-4 leading-relaxed">{feedback[index]}</div>}
          </Panel>
        </div>
      </main>
    </ExamShell>
  );
};

const SpeakingExam: React.FC<Props> = ({ paper, onClose }) => {
  const { recordExamAttempt } = useApp();
  const s = paper.speaking!;
  const [stage, setStage] = useState(0);
  const [left, setLeft] = useState(0);
  const [band, setBand] = useState('');
  const rec = useRecorder();
  const sec = useSeconds(true);
  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => { setLeft(left - 1); if (left === 1 && stage === 2) rec.stop(); }, 1000);
    return () => window.clearTimeout(t);
  }, [left, stage]);
  useEffect(() => { if (stage === 1 && left === 0) { setStage(2); setLeft(s.part2.speakSeconds); } }, [left, stage]);
  const go = (n: number) => { setStage(n); setLeft(n === 1 ? s.part2.prepSeconds : 0); };
  const list = (topic: string, qs: string[]) => <><h2 className="text-xl font-bold">{topic}</h2><ol className="mt-3 list-decimal space-y-3 pl-6 text-lg">{qs.map((q) => <li key={q}>{q}</li>)}</ol></>;
  const save = () => { recordExamAttempt({ examId: paper.id, examTitle: paper.title, tier: paper.tier, skill: 'Speaking', estimatedBand: Number(band), durationMinutes: Math.max(1, Math.round(sec / 60)), note: 'Self-marked' }); onClose(); };
  return (
    <ExamShell title={en(paper.title)} onClose={onClose} clock={left > 0 ? formatClock(left) : undefined}>
      <main className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4 sm:py-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-3 flex gap-1">{['Part 1', 'Part 2', 'Part 3'].map((l, i) => { const on = i === 0 ? stage === 0 : i === 1 ? stage === 1 || stage === 2 : stage === 3; return <Button key={l} size="sm" variant={on ? 'primary' : 'secondary'} onClick={() => go(i === 2 ? 3 : i)}>{l}</Button>; })}</div>
          <Panel>
            {stage === 0 && list(s.part1.topic, s.part1.questions)}
            {(stage === 1 || stage === 2) && <><p className="text-muted">{stage === 1 ? 'You have 1 minute to prepare. Make notes on paper.' : left > 0 ? 'Keep talking until the time is up' : 'Time is up'}</p><h2 className="mt-1 text-xl font-bold">{s.part2.cueCard}</h2><ul className="mt-3 list-disc space-y-1.5 pl-6 text-lg">{s.part2.bullets.map((b) => <li key={b}>{b}</li>)}</ul></>}
            {stage === 3 && list(s.part3.topic, s.part3.questions)}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
              <Button variant="secondary" onClick={rec.recording ? rec.stop : rec.start}>{rec.recording ? <Square className="size-4" /> : <Mic className="size-4" />} {rec.recording ? 'Stop recording' : 'Record'}</Button>
              {rec.url && <audio src={rec.url} controls className="h-11 max-w-full" />}
            </div>
            {rec.error && <p className="mt-2 text-sm text-pen">{rec.error}</p>}
          </Panel>
          <Panel className="mt-4">
            <p className="font-medium">Listen to your recording and give yourself a band</p>
            <p className="mt-1 text-sm text-muted">5.0: many stops, short sentences. 6.0: long answers with some mistakes. 7.0: smooth, few stops to find words.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <select value={band} onChange={(e) => setBand(e.target.value)} aria-label="Your band" className="h-11 rounded-lg border-2 border-line bg-surface px-3"><option value="">Choose a band</option>{['4.0', '4.5', '5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0'].map((b) => <option key={b}>{b}</option>)}</select>
              <Button disabled={!band} onClick={save}>Save</Button>
            </div>
          </Panel>
        </div>
      </main>
    </ExamShell>
  );
};
