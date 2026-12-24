import { beforeEach, expect, it, vi } from 'vitest';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k),
  key: (i: number) => [...store.keys()][i] ?? null, get length() { return store.size; },
});
import { exerciseSignature } from '../src/services/exercise';
import { getFixSet, getSession, saveAnswer } from '../src/services/lessonStore';
import { DUOLINGO_LESSONS } from '../src/data/duolingoPath';
import { coreSize } from '../src/services/today';
import { getDayKind, weekOf } from '../src/services/weekPlan';

const fixDays = DUOLINGO_LESSONS.map((l) => l.lessonNumber).filter((n) => getDayKind(n) === 'fix');
beforeEach(() => store.clear());

it('không còn câu sai thì ngày chữa lỗi vẫn đủ câu mới, không lặp câu chính trong tuần', () => {
  expect(fixDays.length).toBeGreaterThan(0);
  const short: string[] = [];
  for (const n of fixDays) {
    const { wrong, fill } = getFixSet(n, 90);
    expect(wrong).toEqual([]);
    const sigs = fill.map((f) => exerciseSignature(f.exercise));
    expect(new Set(sigs).size).toBe(sigs.length);
    const core = new Set([1, 2, 3, 4, 5].flatMap((d) => { const ln = (weekOf(n) - 1) * 7 + d; const lesson = DUOLINGO_LESSONS.find((l) => l.lessonNumber === ln)!; return getSession(ln, 90).core.map((c) => exerciseSignature(lesson.sections[c.secIdx].exercises[c.exIdx])); }));
    expect(sigs.filter((s) => core.has(s))).toEqual([]);
    if (fill.length < coreSize(n, 90)) short.push(`tuần ${weekOf(n)}: ${fill.length}/${coreSize(n, 90)}`);
  }
  expect(short).toEqual([]);
});

it('câu sai đứng trước, phần còn thiếu mới lấy câu chưa làm', () => {
  const n = fixDays[0];
  const day = n - 5;
  const first = getSession(day, 90).core[0];
  saveAnswer(day, first.key, false);
  const { wrong, fill } = getFixSet(n, 90);
  expect(wrong).toHaveLength(1);
  expect(wrong.length + fill.length).toBe(coreSize(n, 90));
});
