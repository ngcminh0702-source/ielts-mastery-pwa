import { en } from '../../services/en';
import React, { lazy, Suspense } from 'react';
import { useApp } from '../../context/AppContext';
import { findSpeaking, findWriting, WRITING_RULES, type OutputBank } from '../../services/outputTasks';
import { mockExamId } from '../../services/mocks';
import { markTask } from '../../services/studyLog';
import { MOCK_MINUTES, outputMinutes } from '../../services/today';
import { mockSkill, outputSlot, weekOf } from '../../services/weekPlan';
import type { SpeakingPart } from './SpeakingScreen';

const WritingScreen = lazy(() => import('./WritingScreen').then((m) => ({ default: m.WritingScreen })));
const SpeakingScreen = lazy(() => import('./SpeakingScreen').then((m) => ({ default: m.SpeakingScreen })));

export const mockId = (week: number, skill: 'Writing' | 'Speaking') => mockExamId(week, skill);

/** Mở đúng đề viết hoặc nói của một ngày, kể cả ngày thi thử. */
/** today là bài của hôm nay: làm nốt bài của hôm trước thì không tính vào việc hôm nay. */
export const OutputLauncher: React.FC<{ lessonNumber: number; today: number; minutes: number; bank: OutputBank; onClose: () => void }> = ({ lessonNumber, today, minutes, bank, onClose }) => {
  const { recordExamAttempt } = useApp();
  const week = weekOf(lessonNumber);
  const mock = mockSkill(lessonNumber);
  const exam = bank.mocks.find((m) => m.week === week);
  const slot = outputSlot(lessonNumber);
  const markDone = () => { if (lessonNumber === today) markTask('output', lessonNumber); };
  const saveMock = (skill: 'Writing' | 'Speaking') => (band: number | undefined, spent: number) => {
    if (band !== undefined) recordExamAttempt({ examId: mockId(week, skill), examTitle: `Mock test, week ${week}, ${skill}`, tier: 4, skill, estimatedBand: band, durationMinutes: spent });
    if (skill === 'Speaking') markDone();
  };
  const body = () => {
    if (mock === 'Writing' && exam) return (
      <WritingScreen id={mockId(week, 'Writing')} title={`Mock test, week ${week}: Writing`} mock minutes={MOCK_MINUTES.Writing}
        parts={[{ kind: 'task1', prompt: exam.task1.prompt, data: exam.task1.data }, { kind: 'task2', prompt: exam.task2.prompt }]} onFinish={saveMock('Writing')} onClose={onClose} />
    );
    if (mock === 'Speaking' && exam) return (
      <SpeakingScreen id={mockId(week, 'Speaking')} title={`Mock test, week ${week}: Speaking`} mock onFinish={saveMock('Speaking')} onClose={onClose}
        parts={[
          { label: 'Part 1', kind: 'questions', heading: exam.part1.topics.map((t) => t.topic).join(', '), items: exam.part1.topics.flatMap((t) => t.questions), talk: 300 },
          { label: 'Part 2', kind: 'cue', heading: exam.part2.card, items: exam.part2.bullets, prep: 60, talk: 120 },
          { label: 'Part 3', kind: 'questions', items: exam.part3, talk: 300 },
        ]} />
    );
    if (!slot) return null;
    const id = `w${week}${slot.slot}`;
    if (slot.skill === 'Writing') {
      const t = findWriting(bank, slot);
      return t && <WritingScreen id={id} title={`Writing: ${en(t.topic)}`} minutes={Math.min(minutes, WRITING_RULES[t.kind].minutes)} short={minutes < outputMinutes(lessonNumber)}
        parts={[{ kind: t.kind, prompt: t.prompt, data: t.data, guide: t.guide, phrases: t.phrases, sample: t.sample }]} onFinish={markDone} onClose={onClose} />;
    }
    const t = findSpeaking(bank, slot);
    if (!t) return null;
    const parts: SpeakingPart[] = [];
    if (t.part1.length) parts.push({ label: 'Part 1', kind: 'questions', items: t.part1, talk: 180 });
    parts.push({ label: t.kind === 'minute' ? 'One-minute talk' : 'Part 2', kind: 'cue', heading: t.card, items: t.bullets, prep: t.kind === 'minute' ? 30 : 60, talk: t.kind === 'minute' ? 60 : 120 });
    if (t.part3.length) parts.push({ label: 'Part 3', kind: 'questions', items: t.part3, talk: 240 });
    return <SpeakingScreen id={id} title={`Speaking: ${en(t.topic)}`} parts={parts} guide={t.guide} phrases={t.phrases} sample={t.sample} onFinish={markDone} onClose={onClose} />;
  };
  return <Suspense fallback={null}>{body()}</Suspense>;
};
