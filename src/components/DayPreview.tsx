import React, { useEffect, useState } from 'react';
import { DUOLINGO_LESSONS, getResolvedTheoryCard, type DuolingoExercise, type LessonSection } from '../data/duolingoPath';
import type { DayPlan } from '../services/dayPlan';
import { en, enOptions, pl } from '../services/en';
import { getSession } from '../services/lessonStore';
import { clipLabel } from '../services/dayPlan';
import { findSpeaking, findWriting, type OutputBank } from '../services/outputTasks';
import { loadPhrases, type Phrase } from '../services/phrases';
import { loadSounds, soundLessonOf, type SoundLesson } from '../services/soundLessons';
import { dayInWeek, mockSkill, outputSlot, weekOf } from '../services/weekPlan';
import { HiddenVi } from './lesson/TheoryPanel';
import { Dialog } from './ui';

const box = 'mt-2 divide-y divide-line rounded-xl border border-line';
const Fold: React.FC<{ title: string; hint?: string; children: React.ReactNode }> = ({ title, hint, children }) => (
  <li><details><summary className="min-h-12 cursor-pointer px-4 py-3 font-semibold hover:bg-brand-soft">{title}{hint && <span className="ml-2 text-sm font-normal text-muted">{hint}</span>}</summary><div className="space-y-4 border-t border-line p-4">{children}</div></details></li>
);
const Tips: React.FC<{ items: string[] }> = ({ items }) => (items.length ? <ul className="list-disc space-y-1 pl-5 text-muted">{items.map((t) => <li key={t}>{t}</li>)}</ul> : null);

/** Câu hỏi để xem trước, không kèm đáp án. */
const Question: React.FC<{ ex: DuolingoExercise }> = ({ ex }) => (
  <li>
    <p>{en(ex.prompt)}</p>
    {ex.kind !== 'listen' && ex.sentenceWithBlank && <p className="font-medium">{ex.sentenceWithBlank}</p>}
    {ex.options && ex.kind !== 'order' && <p className="text-sm text-muted">{[...enOptions(ex.options)].sort((a, b) => a.localeCompare(b)).join(' / ')}</p>}
  </li>
);

const Section: React.FC<{ section: LessonSection; lesson: number; questions: DuolingoExercise[] }> = ({ section: s, lesson, questions }) => {
  const card = getResolvedTheoryCard(s, DUOLINGO_LESSONS[lesson - 1]);
  return (
    <Fold title={s.skill === 'Vocab' ? 'Vocabulary' : s.skill} hint={pl(questions.length, 'question')}>
      <div><p className="font-semibold">{en(card.title)}</p>{card.bilingualSummary.vi && <p className="mt-1 leading-relaxed">{card.bilingualSummary.vi}</p>}</div>
      {card.formulas?.slice(0, Math.max(4, card.lead ?? 0)).map((f, i) => <div key={i}><p className="text-sm text-muted">{en(f.label)}</p><p className="font-semibold">{f.pattern}</p>{f.exampleEn && <p>{en(f.exampleEn)}</p>}<HiddenVi text={f.exampleVi} /></div>)}
      {s.readingPassage && <div><p className="font-semibold">{s.readingPassage.title}</p>{s.readingPassage.paragraphs.map((p, i) => <p key={i} className="mt-2 leading-relaxed">{p}</p>)}</div>}
      <div><p className="font-semibold">Questions</p><ol className="mt-2 list-decimal space-y-3 pl-6">{questions.map((ex, i) => <Question key={i} ex={ex} />)}</ol></div>
    </Fold>
  );
};

/** Xem trước mọi thứ trong một ngày học. Chỉ đọc, không ghi gì vào tiến độ. */
export const DayPreview: React.FC<{ day: DayPlan; bank: OutputBank | null; onClose: () => void }> = ({ day: d, bank, onClose }) => {
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [sounds, setSounds] = useState<SoundLesson[]>([]);
  useEffect(() => { loadPhrases().then(setPhrases, () => undefined); loadSounds().then(setSounds, () => undefined); }, []);
  const week = weekOf(d.lesson);
  const ofWeek = phrases.filter((p) => p.week === week);
  const sound = sounds.find((s) => s.n === soundLessonOf(d.lesson));
  const slot = outputSlot(d.lesson);
  const mock = mockSkill(d.lesson);
  const writing = bank && slot?.skill === 'Writing' ? findWriting(bank, slot) : null;
  const speaking = bank && slot?.skill === 'Speaking' && !mock ? findSpeaking(bank, slot) : null;
  const lesson = DUOLINGO_LESSONS[d.lesson - 1];
  const core = getSession(d.lesson, d.minutes).core;
  const sections = d.kind !== 'drill' ? [] : lesson.sections.map((section, i) => ({ section, questions: core.filter((c) => c.secIdx === i).map((c) => section.exercises[c.exIdx]) })).filter((x) => x.questions.length > 0);

  return (
    <Dialog title={`Week ${week}, day ${dayInWeek(d.lesson)}`} onClose={onClose}>
      <ol className="space-y-6">
        {d.tasks.map((t) => (
          <li key={t.id}>
            <div className="flex items-start justify-between gap-3"><h3 className="font-semibold">{t.title}</h3><span className="shrink-0 text-sm text-muted tabular-nums">{t.minutes} min</span></div>
            {t.detail && <p className="text-sm">{t.detail}</p>}
            {t.how && <p className="text-sm text-muted">{t.how}</p>}
            {t.id === 'vocab' && ofWeek.length > 0 && <ul className={box}><Fold title="Phrases this week" hint={String(ofWeek.length)}><ul className="space-y-2">{ofWeek.map((p) => <li key={p.text}><span className="font-semibold">{p.text}</span> <span className="text-muted">{p.meaning}</span><span className="block text-sm">{p.example}</span></li>)}</ul></Fold></ul>}
            {t.id === 'listen' && d.clips.length > 1 && <ul className="mt-1 list-disc pl-5 text-sm">{d.clips.map((c) => <li key={c.key}>{clipLabel(c).title}</li>)}</ul>}
            {t.id === 'sound' && sound && <ul className={box}><Fold title="The rule"><div className="space-y-1">{sound.rule.map((r) => <p key={r}>{r}</p>)}</div></Fold></ul>}
            {t.id === 'lesson' && sections.length > 0 && <ul className={box}>{sections.map((x) => <Section key={x.section.id} section={x.section} lesson={d.lesson} questions={x.questions} />)}</ul>}
            {t.id === 'output' && writing && <ul className={box}><Fold title="The task"><p className="leading-relaxed">{writing.prompt}</p><Tips items={writing.guide} /><p>Useful phrases: {writing.phrases.join('; ')}</p></Fold></ul>}
            {t.id === 'output' && speaking && <ul className={box}><Fold title="The questions">
              {speaking.part1.length > 0 && <ul className="list-disc space-y-1 pl-5">{speaking.part1.map((q) => <li key={q}>{q}</li>)}</ul>}
              {speaking.card && <div><p className="font-semibold">{speaking.card}</p><ul className="mt-1 list-disc pl-5">{speaking.bullets.map((b) => <li key={b}>{b}</li>)}</ul></div>}
              {speaking.part3.length > 0 && <ul className="list-disc space-y-1 pl-5">{speaking.part3.map((q) => <li key={q}>{q}</li>)}</ul>}
              <Tips items={speaking.guide} /><p>Useful phrases: {speaking.phrases.join('; ')}</p>
            </Fold></ul>}
            {/* Đề thi thử mà biết trước thì điểm không còn đúng. */}
            {mock && ((t.id === 'lesson' && d.kind === 'exam') || (t.id === 'output' && mock === 'Speaking')) && <p className="mt-1 text-sm">The mock test stays hidden until the day, so your score is real.</p>}
          </li>
        ))}
        {d.extra && <li><div className="flex items-start justify-between gap-3"><h3 className="font-semibold">{d.extra.kind === 'again' ? 'Listen again' : 'Extra listening'}: {d.extra.item.title}</h3><span className="shrink-0 text-sm text-muted">{d.extraMinutes} min</span></div><p className="text-sm text-muted">{en(d.extra.item.vi)}</p></li>}
      </ol>
    </Dialog>
  );
};
