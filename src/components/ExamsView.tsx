import { en } from '../services/en';
import React, { useEffect, useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAllExamCatalog, loadExamPaperById, type ExamCatalogEntry } from '../data/examBank';
import { estimateIeltsBand } from '../services/band';
import { isReserved, takeRequestedExam, type ExamTarget } from '../services/examTypes';
import { skillLabel } from '../services/lessonStore';
import { deletePack, useListeningPacks } from '../services/packStore';
import type { ExamPack, ExamPackTest } from '../services/packTypes';
import type { ExamAttempt, ExamPaper, ExamSkill, ExamTier } from '../types';
import { PackExam } from './exam/PackExam';
import { PaperExam } from './exam/PaperExam';
import { PackImport } from './listening/PackImport';
import { Button, Card, Dialog } from './ui';

const SKILLS: ExamSkill[] = ['Listening', 'Reading', 'Writing', 'Speaking'];
const LEVELS: Record<ExamTier, string> = { 1: 'Below 5.0', 2: '5.0 to 6.0', 3: '6.0 to 6.5', 4: '6.5 and above' };
/** Bỏ phần đầu kiểu "Tầng 1 Mini-Exam #1 —" và phần band ở cuối, vì đã có ô chọn trình độ. */
const examTitle = (t: string) => t.replace(/^(Reading|Listening|Writing|Speaking):\s*/, '').replace(/^Tầng \d[^—]*—\s*/, '').replace(/\s*\([^()]*(→|Band)[^()]*\)\s*$/, '');
const shortDate = (iso: string) => `${Number(iso.slice(8))}/${Number(iso.slice(5, 7))}`;
type Active = { kind: 'pack'; pack: ExamPack; test: ExamPackTest; skill: 'Listening' | 'Reading'; target?: ExamTarget } | { kind: 'paper'; paper: ExamPaper; skill: ExamSkill } | null;

export const ExamsView: React.FC = () => {
  const { examHistory, deleteExamAttempt } = useApp();
  const { ready, exams } = useListeningPacks();
  const [active, setActive] = useState<Active>(null);
  const [logging, setLogging] = useState(false);
  const [allHistory, setAllHistory] = useState(false);

  // Màn Hôm nay chọn sẵn đề thì mở luôn đề đó.
  useEffect(() => {
    if (!ready) return;
    const t = takeRequestedExam();
    const pack = t && exams.find((p) => p.id === t.packId);
    const test = pack && pack.tests.find((x) => x.id === t.testId);
    if (t && pack && test) setActive({ kind: 'pack', pack, test, skill: t.skill, target: t });
  }, [ready, exams]);

  /** Lần làm tốt nhất của từng đề. */
  const best = useMemo(() => {
    const m = new Map<string, ExamAttempt>();
    for (const a of examHistory) if (a.examId && a.estimatedBand > (m.get(a.examId)?.estimatedBand ?? -1)) m.set(a.examId, a);
    return m;
  }, [examHistory]);
  const history = allHistory ? examHistory : examHistory.slice(0, 5);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Tests</h1>

      <section className="mt-5">
        <h2 className="text-xl font-bold">Cambridge tests</h2>
        {exams.length > 0 ? exams.map((p) => (
          <Card key={p.id} className="mt-3 overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
              <div><h3 className="font-semibold">{p.title}</h3>{isReserved(p.id) && <p className="text-sm text-muted">Saved for the mock tests from week 20. If you do it early, your mock score will be too high.</p>}</div>
              <button type="button" aria-label={`Delete ${p.title} from this browser`} onClick={() => { if (window.confirm(`Xóa ${p.title} khỏi trình duyệt này? File gốc trên máy và điểm đã làm vẫn còn.`)) void deletePack(p.id); }} className="grid size-10 place-items-center rounded-lg text-muted hover:bg-pen-soft hover:text-pen"><Trash2 className="size-4" /></button>
            </div>
            <ul className="divide-y divide-line">
              {(p.tests ?? []).map((t) => (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-5">
                  <span className="font-medium">{t.title}</span>
                  <span className="flex gap-2">{(['Listening', 'Reading'] as const).filter((s) => t.parts.some((x) => x.skill === s)).map((s) => <SkillButton key={s} skill={s} best={best.get(`${t.id}-${s}`)} onClick={() => setActive({ kind: 'pack', pack: p, test: t, skill: s })} />)}</span>
                </li>
              ))}
              {(p.papers ?? []).map((x, i) => (
                <li key={x.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-5">
                  <span className="font-medium">Test {i + 1}</span>
                  <SkillButton skill="Reading" best={best.get(x.id)} onClick={() => setActive({ kind: 'paper', paper: x, skill: 'Reading' })} />
                </li>
              ))}
            </ul>
          </Card>
        )) : ready && (
          <Card className="mt-3 p-5 sm:p-7">
            <p className="font-semibold">Import a test pack</p>
            <p className="mt-1 max-w-prose text-muted">Bấm nút dưới rồi chọn file đề (.ieltspack) trên máy. Nhập một lần là làm được đề thật ngay trên web. Đề chỉ lưu trong trình duyệt này.</p>
            <div className="mt-4"><PackImport label="Choose a test file" /></div>
          </Card>
        )}
        {exams.length > 0 && <div className="mt-3"><PackImport label="Import more tests" variant="secondary" /></div>}
      </section>

      <PracticeBank best={best} onOpen={(paper, skill) => setActive({ kind: 'paper', paper, skill })} />

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Finished</h2><Button size="sm" variant="secondary" onClick={() => setLogging(true)}>Add a paper test score</Button></div>
        {examHistory.length === 0 ? <p className="mt-3 text-muted">No tests yet. Your scores will show here.</p> : (
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {history.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-2.5">
                <span className="w-11 shrink-0 text-sm text-muted tabular-nums">{shortDate(a.date)}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-medium">{en(a.examTitle)}</span><span className="block text-sm text-muted">{skillLabel(a.skill)}{a.totalCount ? `, ${a.correctCount ?? 0}/${a.totalCount} correct` : ''}, {a.durationMinutes} min{a.note ? `, ${en(a.note)}` : ''}</span></span>
                <strong className="text-lg tabular-nums">{a.estimatedBand.toFixed(1)}</strong>
                <button type="button" aria-label={`Delete this result: ${a.examTitle}`} onClick={() => { if (window.confirm('Delete this result?')) deleteExamAttempt(a.id); }} className="grid size-10 place-items-center rounded-lg text-muted hover:bg-pen-soft hover:text-pen"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        )}
        {examHistory.length > 5 && <Button size="sm" variant="quiet" className="mt-2" onClick={() => setAllHistory(!allHistory)}>{allHistory ? 'Show less' : `Show all ${examHistory.length}`}</Button>}
      </section>

      {active?.kind === 'pack' && <PackExam key={`${active.test.id}-${active.skill}`} pack={active.pack} test={active.test} skill={active.skill} target={active.target} onClose={() => setActive(null)} />}
      {active?.kind === 'paper' && <PaperExam key={`${active.paper.id}-${active.skill}`} paper={active.paper} skill={active.skill} onClose={() => setActive(null)} />}
      {logging && <PaperLog onClose={() => setLogging(false)} />}
    </div>
  );
};

const SkillButton: React.FC<{ skill: ExamSkill; best?: ExamAttempt; onClick: () => void }> = ({ skill, best, onClick }) => (
  <Button size="sm" variant="secondary" onClick={onClick}>{skillLabel(skill)}{best && <span className="rounded bg-ok-soft px-1.5 text-ok tabular-nums"><span className="sr-only">band </span>{best.estimatedBand.toFixed(1)}</span>}</Button>
);

const PracticeBank: React.FC<{ best: Map<string, ExamAttempt>; onOpen: (p: ExamPaper, s: ExamSkill) => void }> = ({ best, onOpen }) => {
  const catalog = useMemo(getAllExamCatalog, []);
  const [skill, setSkill] = useState<ExamSkill>('Reading');
  const [tier, setTier] = useState<ExamTier>(1);
  const [query, setQuery] = useState('');
  const [count, setCount] = useState(8);
  const [error, setError] = useState('');
  const q = query.trim().toLowerCase();
  const list = catalog.filter((e) => e.skills.includes(skill) && (q ? `${e.title} ${e.topic}`.toLowerCase().includes(q) : e.tier === tier)).sort((a, b) => Number(best.has(a.id)) - Number(best.has(b.id)));
  const open = async (e: ExamCatalogEntry) => {
    setError('');
    try {
      const paper = await loadExamPaperById(e.id, e.packKey);
      if (paper) onOpen(paper, skill); else setError('This test was not found.');
    } catch {
      setError('The test did not load. Check your internet and try again.');
    }
  };
  const field = 'h-11 rounded-lg border-2 border-line bg-surface px-3 text-base focus:border-brand focus:outline-none';
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Short practice tests</h2>
      <p className="mt-1 max-w-prose text-muted">IELTS-style tests, shorter than the real ones. Use them to practise question types. Use Cambridge tests to check your band.</p>
      <div className="mt-4 flex gap-1 overflow-x-auto" role="group" aria-label="Skill">{SKILLS.map((s) => <Button key={s} size="sm" variant={s === skill ? 'primary' : 'secondary'} aria-pressed={s === skill} onClick={() => { setSkill(s); setCount(8); }}>{skillLabel(s)}</Button>)}</div>
      <div className="mt-3 flex flex-wrap gap-2">
        <select aria-label="Level" value={tier} disabled={!!q} onChange={(e) => { setTier(Number(e.target.value) as ExamTier); setCount(8); }} className={field}>{([1, 2, 3, 4] as const).map((t) => <option key={t} value={t}>{LEVELS[t]}</option>)}</select>
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setCount(8); }} placeholder="Search by topic" aria-label="Search tests by topic" className={`${field} min-w-0 flex-1`} />
      </div>
      {error && <p className="mt-2 text-pen">{error}</p>}
      {list.length === 0 ? <p className="mt-4 text-muted">No {skillLabel(skill).toLowerCase()} tests found. Try another level.</p> : (
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
          {list.slice(0, count).map((e) => { const b = best.get(e.id); return (
            <li key={e.id}><button type="button" onClick={() => void open(e)} className="flex min-h-15 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-brand-soft sm:px-5"><span className="min-w-0 flex-1"><span className="block font-medium">{en(examTitle(e.title))}</span><span className="block text-sm text-muted">{en(e.topic)}</span></span>{b && <span className="rounded bg-ok-soft px-2 py-0.5 font-semibold text-ok tabular-nums">{b.estimatedBand.toFixed(1)}</span>}</button></li>
          ); })}
        </ul>
      )}
      {count < list.length && <Button size="sm" variant="quiet" className="mt-2" onClick={() => setCount(count + 12)}>Show {list.length - count} more</Button>}
    </section>
  );
};

const PaperLog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { recordExamAttempt } = useApp();
  const [f, setF] = useState({ title: '', skill: 'Listening' as ExamSkill, correct: '', total: '40', band: '', minutes: '30' });
  const counted = f.skill === 'Listening' || f.skill === 'Reading';
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const correct = Number(f.correct);
  const total = Number(f.total);
  const valid = f.title.trim() && Number(f.minutes) > 0 && (counted ? f.correct !== '' && total > 0 && correct >= 0 && correct <= total : Number(f.band) > 0 && Number(f.band) <= 9);
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    recordExamAttempt({ examTitle: f.title.trim(), tier: 4, skill: f.skill, ...(counted ? { correctCount: correct, totalCount: total } : {}), estimatedBand: counted ? estimateIeltsBand(correct, total, f.skill as 'Listening' | 'Reading') : Number(f.band), durationMinutes: Number(f.minutes) }, true);
    onClose();
  };
  const field = 'mt-1 h-11 w-full rounded-lg border-2 border-line bg-surface px-3 text-base focus:border-brand focus:outline-none';
  return (
    <Dialog title="Add a paper test score" onClose={onClose}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <label className="font-medium sm:col-span-2">Test name<input value={f.title} onChange={set('title')} className={field} /></label>
        <label className="font-medium">Skill<select value={f.skill} onChange={set('skill')} className={field}>{SKILLS.map((s) => <option key={s} value={s}>{skillLabel(s)}</option>)}</select></label>
        <label className="font-medium">Minutes<input type="number" min={1} value={f.minutes} onChange={set('minutes')} className={field} /></label>
        {counted ? <><label className="font-medium">Correct answers<input type="number" min={0} value={f.correct} onChange={set('correct')} className={field} /></label><label className="font-medium">Total questions<input type="number" min={1} value={f.total} onChange={set('total')} className={field} /></label></>
          : <label className="font-medium">Band<input type="number" min={1} max={9} step={0.5} value={f.band} onChange={set('band')} className={field} /></label>}
        <div className="flex justify-end gap-2 sm:col-span-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" disabled={!valid}>Save score</Button></div>
      </form>
    </Dialog>
  );
};
