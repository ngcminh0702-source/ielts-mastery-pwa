import React, { useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, Plus, Trash2, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MONTHLY_HANDBOOK, type MonthlyGrammarRule, type MonthlySkillTactic, type MonthlyVocabItem } from '../data/monthlyLibrary';
import { SIMON_24_IDEAS } from '../data/simonIdeas';
import { FIVE_ANGLE_IDEA_MATRIX, SPEAKING_FORMULAS, WRITING_TASK1_GUIDES, WRITING_TASK2_GUIDES, type WritingGuideItem } from '../data/writingSpeakingTheory';
import { loadDriveCurriculum } from '../services/curriculum';
import { skillLabel } from '../services/lessonStore';
import { speak } from '../services/speech';
import type { DriveResource, ErrorSkill, SrsItem } from '../types';
import { Button, Dialog } from './ui';

const ERROR_TYPES = [
  'Paraphrase (Không nhận ra từ đồng nghĩa)',
  'Distractor (Bẫy đổi ý / thông tin gây nhiễu)',
  'Spelling / Singular-Plural (Sai chính tả / số ít-nhiều)',
  'Nghe nhầm âm nối / âm cuối',
  'Suy diễn quá mức (T/F/NG - Y/N/NG)',
  'Thiếu thời gian / Đọc lướt sót từ khóa',
];
const field = 'h-11 w-full rounded-lg border-2 border-line bg-surface px-3 text-base focus:border-brand focus:outline-none';
const list = 'divide-y divide-line rounded-xl border border-line bg-surface';

const Listen: React.FC<{ text: string }> = ({ text }) => (
  <button type="button" onClick={() => speak(text)} aria-label={`Nghe: ${text}`} className="grid size-10 shrink-0 place-items-center rounded-lg text-brand hover:bg-brand-soft"><Volume2 className="size-5" /></button>
);

/** Thêm vào phần ôn; đã có rồi thì báo là có, không thêm trùng. */
const SaveCard: React.FC<{ card: Pick<SrsItem, 'type' | 'front' | 'back'> & Partial<Pick<SrsItem, 'example' | 'structureNote'>> }> = ({ card }) => {
  const { srsItems, addSrsItem } = useApp();
  const saved = srsItems.some((i) => i.front.toLowerCase() === card.front.toLowerCase());
  return saved ? <span className="inline-flex min-h-10 items-center gap-1 px-2 text-sm font-medium text-ok"><Check className="size-4" /> Đang ôn</span>
    : <Button size="sm" variant="quiet" aria-label={`Thêm vào ôn tập: ${card.front}`} onClick={() => addSrsItem(card)}><Plus className="size-4" /> Ôn</Button>;
};

export const LibraryView: React.FC = () => {
  const { errorLogs } = useApp();
  const [tab, setTab] = useState<'book' | 'output' | 'errors'>('book');
  const tabs = [['book', 'Cẩm nang'], ['output', 'Viết và nói'], ['errors', `Sổ lỗi${errorLogs.length ? ` (${errorLogs.length})` : ''}`]] as const;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Thư viện</h1>
      <div className="mt-4 flex gap-1 border-b border-line" role="group" aria-label="Mục trong thư viện">
        {tabs.map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`-mb-px min-h-11 border-b-3 px-3 font-semibold ${tab === id ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'}`}>{label}</button>)}
      </div>
      {tab === 'book' ? <Handbook /> : tab === 'output' ? <OutputGuides /> : <ErrorBook />}
    </div>
  );
};

const GrammarRow: React.FC<{ rule: MonthlyGrammarRule; tag?: string }> = ({ rule: g, tag }) => {
  const [vi, setVi] = useState(false);
  return (
    <li className="p-4 sm:px-5">
      <div className="flex items-start justify-between gap-3"><h3 className="font-semibold">{g.title}{tag && <span className="ml-2 text-sm font-normal text-muted">{tag}</span>}</h3><SaveCard card={{ type: 'grammar', front: g.title, back: g.formula, example: g.exampleEn, structureNote: g.explanationVi }} /></div>
      <p className="mt-1 inline-block rounded-md bg-brand-soft px-2.5 py-1 font-medium">{g.formula}</p>
      <p className="mt-2 max-w-prose text-muted">{g.explanationVi}</p>
      <div className="mt-1 flex items-center gap-1"><Listen text={g.exampleEn} /><p>{g.exampleEn}</p></div>
      {vi ? <p className="pl-11 text-muted">{g.exampleVi}</p> : <Button size="sm" variant="quiet" className="ml-8" onClick={() => setVi(true)}>Xem nghĩa</Button>}
    </li>
  );
};
const VocabRow: React.FC<{ item: MonthlyVocabItem; tag?: string }> = ({ item: v, tag }) => (
  <li className="flex items-start gap-2 p-3 sm:px-4">
    <Listen text={v.term} />
    <div className="min-w-0 flex-1 pt-1"><p><strong>{v.term}</strong>{v.ipa && <span className="ml-2 text-sm text-muted">{v.ipa}</span>}{tag && <span className="ml-2 text-sm text-muted">{tag}</span>}</p><p>{v.meaningVi}{v.paraphrase && <span className="text-muted"> (cách nói khác: {v.paraphrase})</span>}</p><p className="mt-0.5 text-sm text-muted">{v.exampleEn}</p></div>
    <SaveCard card={{ type: 'vocab', front: v.term, back: v.meaningVi, example: v.exampleEn, structureNote: v.paraphrase ? `Cách nói khác: ${v.paraphrase}` : undefined }} />
  </li>
);
const TacticRow: React.FC<{ tactic: MonthlySkillTactic; tag?: string }> = ({ tactic: t, tag }) => (
  <li className="p-4 sm:px-5"><p className="text-sm text-muted">{skillLabel(t.skill)}{tag && `, ${tag}`}</p><h3 className="font-semibold">{t.title}</h3><ol className="mt-2 list-decimal space-y-1 pl-5">{t.stepsVi.map((s) => <li key={s}>{s.replace(/^\s*(\d+[.)]|Bước \d+:)\s*/i, '')}</li>)}</ol><p className="mt-2 rounded-md bg-pen-soft px-3 py-2"><strong>Bẫy:</strong> {t.trapVi}</p></li>
);
const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => <section className="mt-8"><h2 className="text-xl font-bold">{title}</h2><ul className={`mt-3 ${list}`}>{children}</ul></section>;

const Handbook: React.FC = () => {
  const { progress } = useApp();
  const now = Math.min(9, Math.max(1, Math.ceil((progress.currentLessonDay || 1) / 28)));
  const [month, setMonth] = useState(now);
  const [query, setQuery] = useState('');
  const [docs, setDocs] = useState<DriveResource[]>([]);
  useEffect(() => { loadDriveCurriculum().then(setDocs, () => setDocs([])); }, []);
  const entry = MONTHLY_HANDBOOK.find((m) => m.month === month) ?? MONTHLY_HANDBOOK[0];
  const monthDocs = useMemo(() => {
    const keys = entry.driveKeywords.map((k) => k.toLowerCase());
    return docs.filter((d) => keys.some((k) => `${d.folder} ${d.name}`.toLowerCase().includes(k)));
  }, [docs, entry]);
  const q = query.trim().toLowerCase();
  const found = useMemo(() => {
    if (!q) return null;
    const has = (...parts: (string | undefined)[]) => parts.join(' ').toLowerCase().includes(q);
    const pick = <T,>(get: (m: (typeof MONTHLY_HANDBOOK)[number]) => T[], ok: (x: T) => boolean) => MONTHLY_HANDBOOK.flatMap((m) => get(m).filter(ok).map((x) => ({ x, tag: `tháng ${m.month}` })));
    return {
      grammar: pick((m) => m.grammarRules, (g) => has(g.title, g.formula, g.explanationVi, g.exampleEn)),
      vocab: pick((m) => m.vocabBank, (v) => has(v.term, v.meaningVi, v.paraphrase, v.topic, v.exampleEn)),
      tactics: pick((m) => m.skillTactics, (t) => has(t.skill, t.title, ...t.stepsVi, t.trapVi)),
    };
  }, [q]);

  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-2">
        <select aria-label="Tháng" value={month} disabled={!!q} onChange={(e) => setMonth(Number(e.target.value))} className={`${field} sm:!w-auto`}>{MONTHLY_HANDBOOK.map((m) => <option key={m.month} value={m.month}>Tháng {m.month}{m.month === now ? ' (đang học)' : ''}</option>)}</select>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm công thức, từ, mẹo làm bài" aria-label="Tìm trong cẩm nang" className={`${field} sm:!w-auto sm:flex-1`} />
      </div>
      {found ? (
        found.grammar.length + found.vocab.length + found.tactics.length === 0 ? <p className="mt-8 text-muted">Không thấy gì khớp với "{query}". Thử từ ngắn hơn.</p> : <>
          {found.vocab.length > 0 && <Section title="Từ vựng">{found.vocab.map(({ x, tag }) => <VocabRow key={`${tag}${x.term}`} item={x} tag={tag} />)}</Section>}
          {found.grammar.length > 0 && <Section title="Ngữ pháp">{found.grammar.map(({ x, tag }) => <GrammarRow key={`${tag}${x.title}`} rule={x} tag={tag} />)}</Section>}
          {found.tactics.length > 0 && <Section title="Cách làm bài">{found.tactics.map(({ x, tag }) => <TacticRow key={`${tag}${x.title}`} tactic={x} tag={tag} />)}</Section>}
        </>
      ) : (
        <>
          <p className="mt-6 text-lg font-semibold">{entry.title}</p>
          <p className="mt-1 max-w-prose text-muted">{entry.summaryVi}</p>
          <Section title="Ngữ pháp">{entry.grammarRules.map((g) => <GrammarRow key={`${month}${g.title}`} rule={g} />)}</Section>
          <Section title="Từ vựng">{entry.vocabBank.map((v) => <VocabRow key={`${month}${v.term}`} item={v} />)}</Section>
          <Section title="Cách làm bài">{entry.skillTactics.map((t) => <TacticRow key={`${month}${t.title}`} tactic={t} />)}</Section>
          {monthDocs.length > 0 && <Section title="Sách trên Google Drive">{monthDocs.map((d) => <li key={d.id}><a href={d.viewUrl} target="_blank" rel="noreferrer" className="flex min-h-13 items-center gap-3 px-4 py-2 hover:bg-brand-soft sm:px-5"><span className="min-w-0 flex-1"><span className="block truncate font-medium">{d.name}</span><span className="block truncate text-sm text-muted">{d.folder}</span></span><ExternalLink className="size-4 shrink-0 text-muted" /></a></li>)}</Section>}
        </>
      )}
    </div>
  );
};

type OutputTab = 'task1' | 'task2' | 'speaking' | 'ideas' | 'simon';
const OUTPUT_TABS: [OutputTab, string][] = [['task1', 'Writing Task 1'], ['task2', 'Writing Task 2'], ['speaking', 'Speaking'], ['ideas', 'Tìm ý theo 5 góc'], ['simon', '24 chủ đề của Simon']];
const Sample: React.FC<{ en: string; vi: string }> = ({ en, vi }) => {
  const [open, setOpen] = useState(false);
  return <div className="mt-3 rounded-lg bg-brand-soft p-3"><div className="flex items-start gap-1"><Listen text={en} /><p className="pt-2 leading-relaxed">{en}</p></div>{open ? <p className="mt-2 pl-11 text-muted">{vi}</p> : <Button size="sm" variant="quiet" className="ml-8" onClick={() => setOpen(true)}>Xem nghĩa</Button>}</div>;
};
const Phrases: React.FC<{ items: { term: string; meaningVi: string }[]; note: string }> = ({ items, note }) => (
  <ul className="mt-3 divide-y divide-line">{items.map((p) => <li key={p.term} className="flex items-center justify-between gap-3 py-1"><span><strong className="font-medium">{p.term}</strong> <span className="text-muted">{p.meaningVi}</span></span><SaveCard card={{ type: 'vocab', front: p.term, back: p.meaningVi, structureNote: note }} /></li>)}</ul>
);
const Fold: React.FC<{ title: string; hint?: string; children: React.ReactNode }> = ({ title, hint, children }) => (
  <li><details><summary className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 font-semibold hover:bg-brand-soft sm:px-5"><span>{title}</span>{hint && <span className="shrink-0 text-sm font-normal text-muted">{hint}</span>}</summary><div className="border-t border-line p-4 sm:px-5">{children}</div></details></li>
);
const Traps: React.FC<{ items: string[] }> = ({ items }) => items.length ? <div className="mt-3 rounded-md bg-pen-soft px-3 py-2"><strong>Hay sai:</strong><ul className="list-disc pl-5">{items.map((t) => <li key={t}>{t}</li>)}</ul></div> : null;

const OutputGuides: React.FC = () => {
  const [tab, setTab] = useState<OutputTab>('task1');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const simon = q ? SIMON_24_IDEAS.filter((i) => [i.topic, ...i.keyVocab, ...i.causes].join(' ').toLowerCase().includes(q)) : SIMON_24_IDEAS;
  const guide = (g: WritingGuideItem) => (
    <Fold key={g.id} title={g.vietnameseTitle} hint={g.typeName}>
      <ol className="list-decimal space-y-2 pl-5">{g.formulaSteps.map((s) => <li key={s.step}><strong className="font-semibold">{s.step.replace(/^\s*\d+[.)]\s*/, '')}</strong><p>{s.en}</p><p className="text-muted">{s.vi}</p></li>)}</ol>
      <Phrases items={g.keyLanguage.map((k) => ({ term: k.phrase, meaningVi: k.meaningVi }))} note={g.typeName} />
      <Sample en={g.sampleEn} vi={g.sampleVi} />
      <Traps items={g.examTraps} />
    </Fold>
  );
  return (
    <div className="mt-5">
      <select aria-label="Phần" value={tab} onChange={(e) => setTab(e.target.value as OutputTab)} className={`${field} sm:!w-auto`}>{OUTPUT_TABS.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
      {tab === 'simon' && <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm chủ đề, ví dụ education" aria-label="Tìm chủ đề" className={`mt-2 ${field}`} />}
      <ul className={`mt-4 ${list}`}>
        {tab === 'task1' && WRITING_TASK1_GUIDES.map(guide)}
        {tab === 'task2' && WRITING_TASK2_GUIDES.map(guide)}
        {tab === 'speaking' && SPEAKING_FORMULAS.map((s) => (
          <Fold key={s.id} title={s.formulaName} hint={s.part}>
            <p className="inline-block rounded-md bg-brand-soft px-2.5 py-1 font-medium">{s.structure}</p><p className="mt-2 text-muted">{s.explanationVi}</p>
            <p className="mt-3">Câu chêm: {s.fillers.join(', ')}</p><p className="mt-3 font-semibold">{s.sampleQuestion}</p>
            <Sample en={s.sampleAnswerEn} vi={s.sampleAnswerVi} /><Traps items={s.examTraps} />
          </Fold>
        ))}
        {tab === 'ideas' && FIVE_ANGLE_IDEA_MATRIX.map((i) => (
          <Fold key={i.id} title={i.vietnameseLabel} hint={i.angle}>
            <ul className="list-disc space-y-1 pl-5">{i.triggerQuestions.map((t) => <li key={t}>{t}</li>)}</ul>
            <Phrases items={i.collocations} note={i.angle} /><Sample en={i.sampleEn} vi={i.sampleVi} />
          </Fold>
        ))}
        {tab === 'simon' && simon.map((i) => (
          <Fold key={i.id} title={i.topic}>
            <dl className="space-y-3">{([['Nguyên nhân', i.causes], ['Hệ quả', i.effects], ['Giải pháp', i.solutions]] as const).map(([l, xs]) => xs.length > 0 && <div key={l}><dt className="font-semibold">{l}</dt><dd><ul className="list-disc pl-5">{xs.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>)}</dl>
            <p className="mt-3"><strong className="font-semibold">Từ khóa:</strong> {i.keyVocab.join(', ')}</p>
          </Fold>
        ))}
      </ul>
      {tab === 'simon' && simon.length === 0 && <p className="mt-4 text-muted">Không có chủ đề nào khớp.</p>}
    </div>
  );
};

const ErrorBook: React.FC = () => {
  const { errorLogs, deleteErrorLog } = useApp();
  const [skill, setSkill] = useState<'all' | ErrorSkill>('all');
  const [adding, setAdding] = useState(false);
  const [count, setCount] = useState(20);
  const shown = skill === 'all' ? errorLogs : errorLogs.filter((e) => e.skill === skill);
  const top = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of errorLogs) m.set(e.errorType, (m.get(e.errorType) ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, 3);
  }, [errorLogs]);
  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <select aria-label="Kỹ năng" value={skill} onChange={(e) => setSkill(e.target.value as 'all' | ErrorSkill)} className={`${field} !w-auto`}><option value="all">Mọi kỹ năng</option>{(['Listening', 'Reading'] as const).map((s) => <option key={s} value={s}>{skillLabel(s)}</option>)}</select>
        <Button variant="secondary" onClick={() => setAdding(true)}><Plus className="size-4" /> Ghi lỗi</Button>
      </div>
      {top.length > 0 && (
        <div className="mt-5 rounded-xl bg-marker p-4 text-marker-ink"><p className="font-semibold">Hay sai nhất</p><ol className="mt-1">{top.map(([t, n]) => <li key={t} className="flex justify-between gap-3"><span>{t}</span><strong className="tabular-nums">{n}</strong></li>)}</ol></div>
      )}
      {shown.length === 0 ? <p className="mt-6 text-muted">{errorLogs.length ? 'Kỹ năng này chưa có lỗi nào.' : 'Chưa có lỗi nào. Câu sai khi làm đề sẽ tự vào đây.'}</p> : (
        <ul className={`mt-5 ${list}`}>{shown.slice(0, count).map((e) => (
          <li key={e.id} className="flex items-start gap-3 p-4 sm:px-5"><div className="min-w-0 flex-1"><p className="font-medium">{e.note}</p>{e.fixStrategy && <p className="mt-1">{e.fixStrategy}</p>}<p className="mt-1 text-sm text-muted">{skillLabel(e.skill)}, {e.errorType}{e.source && `, ${e.source}`}</p></div>
            <button type="button" aria-label="Xóa lỗi này" onClick={() => deleteErrorLog(e.id)} className="grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-pen-soft hover:text-pen"><Trash2 className="size-4" /></button></li>
        ))}</ul>
      )}
      {count < shown.length && <Button size="sm" variant="quiet" className="mt-2" onClick={() => setCount(count + 40)}>Xem thêm {shown.length - count} lỗi</Button>}
      {adding && <AddError onClose={() => setAdding(false)} />}
    </div>
  );
};

const AddError: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addErrorLog } = useApp();
  const [f, setF] = useState({ skill: 'Reading' as ErrorSkill, errorType: ERROR_TYPES[0], source: '', note: '', fixStrategy: '' });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <Dialog title="Ghi lỗi" onClose={onClose}>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (!f.note.trim()) return; addErrorLog({ ...f, source: f.source.trim(), note: f.note.trim(), fixStrategy: f.fixStrategy.trim() }); onClose(); }}>
        <label className="font-medium">Kỹ năng<select value={f.skill} onChange={set('skill')} className={`mt-1 ${field}`}>{(['Listening', 'Reading'] as const).map((s) => <option key={s} value={s}>{skillLabel(s)}</option>)}</select></label>
        <label className="font-medium">Loại lỗi<select value={f.errorType} onChange={set('errorType')} className={`mt-1 ${field}`}>{ERROR_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label className="font-medium sm:col-span-2">Sai gì<input required value={f.note} onChange={set('note')} className={`mt-1 ${field}`} /></label>
        <label className="font-medium sm:col-span-2">Lần sau làm thế nào<input value={f.fixStrategy} onChange={set('fixStrategy')} className={`mt-1 ${field}`} /></label>
        <label className="font-medium sm:col-span-2">Lấy từ đâu<input value={f.source} onChange={set('source')} placeholder="Cam 17 Test 1, câu 14" className={`mt-1 ${field}`} /></label>
        <div className="flex justify-end gap-2 sm:col-span-2"><Button variant="secondary" onClick={onClose}>Thôi</Button><Button type="submit" disabled={!f.note.trim()}>Lưu lỗi</Button></div>
      </form>
    </Dialog>
  );
};
