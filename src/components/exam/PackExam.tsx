import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Headphones, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { estimateIeltsBand } from '../../services/band';
import { answerKinds, gradePart, guessErrorType, type AnswerKind, type ExamResult } from '../../services/examGrade';
import { questionTypes, tallyTypes, TYPE_LABEL, type ExamTarget } from '../../services/examTypes';
import { getTodayISO } from '../../services/srs';
import { markTask, readLog } from '../../services/studyLog';
import { lessonForToday } from '../../services/today';
import { mockSkill, weekOf } from '../../services/weekPlan';
import { getPackFile } from '../../services/packStore';
import type { ExamPack, ExamPackPart, ExamPackTest } from '../../services/packTypes';
import { Button } from '../ui';
import { ExamShell, formatClock, useSeconds } from './ExamShell';

type Skill = 'Listening' | 'Reading';
interface Draft { scope: number; answers: Record<number, string>; sec: number; /** Mở từ việc Luyện dạng yếu. Phải nhớ, vì có thể thoát rồi vào làm tiếp từ Thi thử. */ focus?: boolean }
/** Mỗi phần một bản nháp riêng, để làm thử phần 2 không xóa mất cả đề đang làm dở. */
const draftKey = (testId: string, skill: Skill, scope: number) => `ielts_v2_exam_${testId}_${skill}${scope ? `_p${scope}` : ''}`;
const countFilled = (d: Draft | null) => Object.values(d?.answers ?? {}).filter((a) => a.trim()).length;
function readDraft(testId: string, skill: Skill, scope: number): Draft | null {
  try {
    const d = JSON.parse(localStorage.getItem(draftKey(testId, skill, scope)) || 'null');
    return d && typeof d === 'object' && d.answers && typeof d.scope === 'number' ? d : null;
  } catch {
    return null;
  }
}
const PART_NAME: Record<Skill, string> = { Listening: 'Part', Reading: 'Passage' };

interface Props { pack: ExamPack; test: ExamPackTest; skill: Skill; target?: ExamTarget; onClose: () => void }

export const PackExam: React.FC<Props> = (props) => {
  const { pack, test, skill, target, onClose } = props;
  const drafts = useMemo(() => [0, ...test.parts.filter((p) => p.skill === skill).map((p) => p.part)].map((s) => readDraft(test.id, skill, s)).filter((d): d is Draft => countFilled(d) > 0), [test, skill]);
  const [start, setStart] = useState<{ scope: number; real: boolean; draft: Draft | null } | null>(null);
  const [scope, setScope] = useState(target?.scope ?? 0);
  const [real, setReal] = useState(true);
  if (start) return <Running {...props} scope={start.scope} real={start.real} draft={start.draft} />;

  const parts = test.parts.filter((p) => p.skill === skill);
  const begin = () => {
    const old = countFilled(drafts.find((d) => d.scope === scope) ?? null);
    if (old && !window.confirm(`You have ${old} saved answers for this part. Start again and lose them?`)) return;
    setStart({ scope, real: skill === 'Listening' && real, draft: null });
  };
  const option = (value: number, label: string, detail: string) => (
    <label key={value} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border-2 px-4 py-2 ${scope === value ? 'border-brand bg-brand-soft' : 'border-line hover:border-brand'}`}>
      <input type="radio" name="scope" checked={scope === value} onChange={() => setScope(value)} className="size-4 accent-[var(--brand)]" />
      <span><span className="block font-semibold">{label}</span><span className="block text-sm text-muted">{detail}</span></span>
    </label>
  );
  return (
    <ExamShell title={`${pack.title}, ${test.title}`} onClose={onClose}>
      <main className="flex-1 overflow-y-auto px-3 py-6 sm:py-10">
        <div className="mx-auto max-w-xl rounded-xl border border-line bg-surface p-5 sm:p-8">
          <h2 className="text-2xl font-bold">{skill === 'Listening' ? 'Listening' : 'Reading'}</h2>
          {drafts.map((draft) => (
            <div key={draft.scope} className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-marker p-4 text-marker-ink">
              <p>Unfinished: {draft.scope ? `${PART_NAME[skill].toLowerCase()} ${draft.scope}` : 'full test'}, {countFilled(draft)} answered.</p>
              <Button size="sm" onClick={() => setStart({ scope: draft.scope, real: false, draft })}>Continue</Button>
            </div>
          ))}
          <fieldset className="mt-5 space-y-2">
            <legend className="mb-2 font-medium">How much?</legend>
            {option(0, 'Full test, 40 questions', skill === 'Listening' ? 'About 32 minutes' : '60 minutes, best for your band')}
            {parts.map((p) => option(p.part, `${PART_NAME[skill]} ${p.part}, questions ${p.from} to ${p.to}`, skill === 'Listening' ? `About ${Math.max(1, Math.round((p.durationSec ?? 480) / 60))} minutes` : '20 minutes'))}
          </fieldset>
          {skill === 'Listening' && (
            <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" checked={real} onChange={(e) => setReal(e.target.checked)} className="size-5 accent-[var(--brand)]" />
              <span>Listen once, like the real test</span>
            </label>
          )}
          <Button size="lg" className="mt-6 w-full" onClick={begin}>Start</Button>
        </div>
      </main>
    </ExamShell>
  );
};

const Running: React.FC<Props & { scope: number; real: boolean; draft: Draft | null }> = ({ pack, test, skill, scope, real, draft, target, onClose }) => {
  const { recordExamAttempt, addErrorLog, progress } = useApp();
  const focus = draft?.focus ?? target?.purpose === 'focus';
  const parts = useMemo(() => test.parts.filter((p) => p.skill === skill && (!scope || p.part === scope)), [test, skill, scope]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>(draft?.answers ?? {});
  const [result, setResult] = useState<ExamResult | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [zoom, setZoom] = useState(false);
  const sec = useSeconds(!result, draft?.sec ?? 0);
  const part = parts[Math.min(index, parts.length - 1)];
  const limit = skill === 'Reading' ? parts.length * 20 * 60 : 0;
  const total = parts.reduce((a, p) => a + p.to - p.from + 1, 0);
  const filled = parts.reduce((a, p) => { for (let n = p.from; n <= p.to; n++) if (answers[n]?.trim()) a++; return a; }, 0);
  const pagesRef = useRef<HTMLDivElement>(null);
  useEffect(() => { pagesRef.current?.scrollTo({ top: 0, left: 0 }); }, [index]);

  // Lưu nháp sau mỗi câu và mỗi 10 giây, lỡ tải lại trang thì không mất bài.
  useEffect(() => {
    if (!result && Object.keys(answers).length) localStorage.setItem(draftKey(test.id, skill, scope), JSON.stringify({ scope, answers, sec, focus } satisfies Draft));
  }, [answers, Math.floor(sec / 10), result]);

  const submit = () => {
    setConfirming(false);
    const right: Record<number, boolean> = {};
    for (const p of parts) Object.assign(right, gradePart(test, skill, p.from, p.to, answers).right);
    const correct = Object.values(right).filter(Boolean).length;
    setResult({ right, correct, total });
    const name = `${pack.title} ${test.title}${scope ? `, ${PART_NAME[skill].toLowerCase()} ${scope}` : ''}`;
    const lesson = lessonForToday(progress.currentLessonDay || 1, readLog()[getTodayISO()]);
    recordExamAttempt({
      examId: `${test.id}-${skill}${scope ? `-p${scope}` : ''}`, examTitle: name, tier: 4, skill,
      correctCount: correct, totalCount: total, estimatedBand: estimateIeltsBand(correct, total, skill), durationMinutes: Math.max(1, Math.round(sec / 60)),
      byType: tallyTypes(parts.flatMap((p) => Object.entries(questionTypes(test, p)).map(([n, type]) => ({ type, right: !!right[Number(n)] })))),
      ...(focus ? { focus: true } : !scope && mockSkill(lesson) === skill ? { mockWeek: weekOf(lesson) } : {}),
    });
    if (focus) markTask('focus');
    // Thấy điểm đã nằm trong bộ nhớ rồi mới xóa bản nháp, lỡ hết chỗ thì bài vẫn còn.
    const examId = `${test.id}-${skill}${scope ? `-p${scope}` : ''}`;
    const key0 = draftKey(test.id, skill, scope);
    const seen = () => (localStorage.getItem('ielts_mastery_exam_history_v1') ?? '').split(`"${examId}"`).length;
    const before = seen();
    window.setTimeout(() => { if (seen() > before) localStorage.removeItem(key0); }, 400);
    for (const p of parts) {
      const kinds = answerKinds(test, p);
      for (let n = p.to; n >= p.from; n--) {
        const user = (answers[n] ?? '').trim();
        // Câu bỏ trống không có gì để phân tích nên không ghi vào sổ lỗi.
        if (right[n] || !user) continue;
        const key = test.answers[skill][n];
        addErrorLog({ skill, errorType: guessErrorType(user, key, kinds[n]), source: `${name}, question ${n}`, note: `You wrote "${user}". Correct answer: "${key.join(' / ')}"`, fixStrategy: '' });
      }
    }
  };
  const close = () => {
    if (!result && filled > 0 && !window.confirm('Leave the test? Your answers are saved and you can continue later.')) return;
    onClose();
  };
  const overtime = limit > 0 && sec > limit;

  return (
    <ExamShell title={`${pack.title}, ${test.title}`} onClose={close}
      clock={result ? undefined : limit ? (overtime ? `Over ${formatClock(sec - limit)}` : formatClock(limit - sec)) : formatClock(sec)} clockAlert={overtime}
      tools={<button type="button" onClick={() => setZoom(!zoom)} aria-pressed={zoom} aria-label={zoom ? 'Zoom out' : 'Zoom in'} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-brand-soft">{zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}</button>}>
      {result && <ResultBar result={result} skill={skill} blank={total - filled} missed={missedTypes(test, parts, result)} onClose={onClose} />}
      {!result && skill === 'Listening' && <ExamAudio packId={pack.id} parts={parts} index={index} real={real} onIndex={setIndex} />}
      <div className="grid min-h-0 flex-1 grid-rows-[3fr_2fr] lg:grid-cols-[minmax(0,1fr)_23rem] lg:grid-rows-1">
        <div ref={pagesRef} className="overflow-auto p-2 sm:p-4"><Pages packId={pack.id} names={part.pages} zoom={zoom} /></div>
        <section aria-label="Answer sheet" className="flex min-h-0 flex-col border-t border-line bg-surface lg:border-l lg:border-t-0">
          {parts.length > 1 && (
            <div className="flex shrink-0 gap-1 border-b border-line p-2">
              {parts.map((p, i) => <button key={p.part} type="button" aria-current={i === index ? 'true' : undefined} onClick={() => setIndex(i)} className={`min-h-10 flex-1 rounded-md text-sm font-semibold ${i === index ? 'bg-brand text-on-brand' : 'text-muted hover:bg-brand-soft'}`}>{PART_NAME[skill]} {p.part}</button>)}
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <AnswerSheet test={test} part={part} answers={answers} result={result} onAnswer={(n, v) => setAnswers((a) => ({ ...a, [n]: v }))} />
          </div>
          {!result && (
            <div className="shrink-0 border-t border-line p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              {confirming ? (
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm">{total - filled} answers are empty. Submit anyway?</p><span className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => setConfirming(false)}>Continue</Button><Button size="sm" onClick={submit}>Submit</Button></span></div>
              ) : (
                <div className="flex items-center justify-between gap-3"><p className="text-sm text-muted tabular-nums">{filled}/{total} answered</p><Button onClick={() => (filled < total ? setConfirming(true) : submit())}>Submit</Button></div>
              )}
            </div>
          )}
        </section>
      </div>
    </ExamShell>
  );
};

/** Hai dạng câu mất nhiều điểm nhất của bài vừa nộp. */
function missedTypes(test: ExamPackTest, parts: ExamPackPart[], result: ExamResult): string {
  const tally = tallyTypes(parts.flatMap((p) => Object.entries(questionTypes(test, p)).map(([n, type]) => ({ type, right: !!result.right[Number(n)] }))));
  return Object.entries(tally).map(([type, [ok, all]]) => ({ type, lost: all - ok, all })).filter((x) => x.lost > 0).sort((a, b) => b.lost - a.lost).slice(0, 2)
    .map((x) => `${TYPE_LABEL[x.type as keyof typeof TYPE_LABEL].toLowerCase()} sai ${x.lost}/${x.all}`).join(', ');
}

const ResultBar: React.FC<{ result: ExamResult; skill: Skill; blank: number; missed: string; onClose: () => void }> = ({ result, skill, blank, missed, onClose }) => (
  <div aria-live="polite" className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line bg-ok-soft px-4 py-3">
    <div>
      <p className="text-lg font-bold">{result.correct}/{result.total} correct, about band {estimateIeltsBand(result.correct, result.total, skill).toFixed(1)}</p>
      <p className="text-sm">{result.total < 40 ? 'This is only one part, so the band is a rough guess. ' : ''}{result.correct + blank < result.total ? 'Your mistakes are saved in Library.' : ''}</p>
      {missed && <p className="text-sm">Most points lost: {missed}.</p>}
    </div>
    <Button size="sm" onClick={onClose}>Done</Button>
  </div>
);

const CHOICES: Record<'tfng' | 'ynng', string[]> = { tfng: ['TRUE', 'FALSE', 'NOT GIVEN'], ynng: ['YES', 'NO', 'NOT GIVEN'] };

const AnswerSheet: React.FC<{ test: ExamPackTest; part: ExamPackPart; answers: Record<number, string>; result: ExamResult | null; onAnswer: (n: number, v: string) => void }> = ({ test, part, answers, result, onAnswer }) => {
  const kinds = useMemo<Record<number, AnswerKind>>(() => answerKinds(test, part), [test, part]);
  const numbers = Array.from({ length: part.to - part.from + 1 }, (_, i) => part.from + i);
  const list = useRef<HTMLOListElement>(null);
  const focusNext = (n: number) => list.current?.querySelector<HTMLElement>(`[data-n="${n + 1}"]`)?.focus();
  return (
    <ol ref={list} className="space-y-2">
      {numbers.map((n) => {
        const kind = kinds[n];
        const value = answers[n] ?? '';
        const right = result?.right[n];
        const field = `h-11 w-full rounded-lg border-2 bg-surface px-3 text-base focus:border-brand focus:outline-none disabled:opacity-100 ${!result ? 'border-line' : right ? 'border-ok bg-ok-soft' : 'border-pen bg-pen-soft'}`;
        return (
          <li key={n} className="flex items-start gap-2">
            <span className="w-7 shrink-0 pt-2.5 text-right font-semibold tabular-nums">{n}</span>
            <div className="min-w-0 flex-1">
              {kind === 'tfng' || kind === 'ynng' ? (
                <select data-n={n} aria-label={`Question ${n}`} disabled={!!result} value={value} onChange={(e) => onAnswer(n, e.target.value)} className={field}>
                  <option value="">Choose</option>
                  {CHOICES[kind].map((c) => <option key={c}>{c}</option>)}
                </select>
              ) : (
                <input data-n={n} aria-label={`Question ${n}`} disabled={!!result} value={value} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                  onChange={(e) => onAnswer(n, kind === 'letter' ? e.target.value.toUpperCase() : e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); focusNext(n); } }} className={field} />
              )}
              {result && !right && <p className="mt-0.5 text-sm">Answer: <strong>{test.answers[part.skill][n].join(' / ')}</strong></p>}
            </div>
            {result && <span className="pt-3">{right ? <Check aria-label="Correct" className="size-5 text-ok" /> : <X aria-label="Wrong" className="size-5 text-pen" />}</span>}
          </li>
        );
      })}
    </ol>
  );
};

const Pages: React.FC<{ packId: string; names: string[]; zoom: boolean }> = ({ packId, names, zoom }) => {
  const [urls, setUrls] = useState<(string | null)[] | null>(null);
  useEffect(() => {
    let alive = true;
    let made: string[] = [];
    setUrls(null);
    void Promise.all(names.map((n) => getPackFile(packId, n))).then((blobs) => {
      if (!alive) return;
      const list = blobs.map((b) => (b ? URL.createObjectURL(b) : null));
      made = list.filter((u): u is string => !!u);
      setUrls(list);
    });
    return () => { alive = false; made.forEach((u) => URL.revokeObjectURL(u)); };
  }, [packId, names]);
  if (!urls) return <p className="py-10 text-center text-muted">Loading the test…</p>;
  if (urls.some((u) => !u)) return <p className="mx-auto max-w-md py-10 text-center">Trình duyệt đã dọn mất ảnh đề. Vào Tests, nhập lại gói này là làm tiếp được.</p>;
  return (
    <div className={`mx-auto space-y-3 ${zoom ? 'w-[72rem] max-w-none' : 'max-w-3xl'}`}>
      {urls.map((u, i) => <img key={u} src={u!} alt={`Test page ${i + 1}`} className="w-full rounded-lg border border-line bg-white dark:brightness-90" />)}
    </div>
  );
};

/** Bài nghe: thi thật thì phát liền các phần, không dừng; luyện thì có thanh điều khiển của trình duyệt. */
const ExamAudio: React.FC<{ packId: string; parts: ExamPackPart[]; index: number; real: boolean; onIndex: (i: number) => void }> = ({ packId, parts, index, real, onIndex }) => {
  const [playing, setPlaying] = useState(-1);
  const [done, setDone] = useState(false);
  const [state, setState] = useState<{ url: string; missing: boolean }>({ url: '', missing: false });
  const audio = useRef<HTMLAudioElement>(null);
  const current = real ? Math.max(0, playing) : index;
  const file = parts[current].file ?? '';
  useEffect(() => {
    let alive = true;
    let url = '';
    setState({ url: '', missing: false });
    void getPackFile(packId, file).then((b) => {
      if (!alive) return;
      if (b) url = URL.createObjectURL(b);
      setState({ url, missing: !b });
    });
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [packId, file]);
  useEffect(() => { if (real && playing >= 0 && state.url) void audio.current?.play().catch(() => setPlaying(-1)); }, [real, playing, state.url]);

  return (
    <div className="flex min-h-14 shrink-0 flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-2">
      {state.missing ? <p className="text-pen">Không mở được audio. Nhập lại gói đề này rồi làm tiếp.</p> : real ? (
        <>
          {playing < 0 && !done && <Button size="sm" disabled={!state.url} onClick={() => { onIndex(0); setPlaying(0); }}><Headphones className="size-4" /> Start listening</Button>}
          <p className="text-sm text-muted" aria-live="polite">{done ? 'The audio is finished. Check your answers and submit.' : playing < 0 ? 'The audio plays once and does not stop.' : `Playing part ${parts[playing].part}`}</p>
          <audio ref={audio} src={state.url || undefined} onEnded={() => { if (playing + 1 < parts.length) { onIndex(playing + 1); setPlaying(playing + 1); } else { setPlaying(-1); setDone(true); } }} />
        </>
      ) : <audio controls src={state.url || undefined} className="h-11 w-full max-w-xl" aria-label={`Audio, part ${parts[current].part}`} />}
    </div>
  );
};
