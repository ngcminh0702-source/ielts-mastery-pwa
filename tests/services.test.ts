import { describe, expect, it } from 'vitest';
import type { DuolingoExercise, DuolingoLessonNode } from '../src/data/duolingoPath';
import { collectLocalStudyData, parseBackup, restoreLocalStudyData } from '../src/services/backup';
import { hasFixedOrder, isTypedAnswerCorrect, leakedAnswer, optionOrder } from '../src/services/exercise';
import { buildWeekSessions, collectWrongItems, lessonStatus } from '../src/services/sessionBuilder';
import { getDayKind } from '../src/services/weekPlan';

class FakeStorage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
}
const mcq = (prompt: string, options: string[], correctIndex: number): DuolingoExercise => ({ kind: 'mcq', prompt, options, correctIndex, explanation: '' });
const lesson = (n: number, prefix: string, count = 40): DuolingoLessonNode => ({
  lessonNumber: n, stage: 1, unitTitle: '', title: '', sourceBook: '',
  sections: [{ id: `s${n}`, sectionLabel: '', skill: 'Grammar', logicTips: [], exercises: Array.from({ length: count }, (_, i) => mcq(`${prefix}${i}`, ['a', 'b', 'c'], 1)) }],
});

describe('sao lưu', () => {
  it('giữ tiến độ từng bài, bỏ qua cài đặt có API key', () => {
    const src = new FakeStorage();
    src.setItem('ielts_lesson_resume_v1_3', '{"answeredMap":{"0-1":true}}');
    src.setItem('ielts_lesson_completed_v1_2', 'true');
    src.setItem('ielts_v2_listening', '{}');
    src.setItem('ielts_mastery_settings_v1', '{"geminiApiKey":"SECRET"}');
    const data = collectLocalStudyData(src);
    expect(Object.keys(data).sort()).toEqual(['ielts_lesson_completed_v1_2', 'ielts_lesson_resume_v1_3', 'ielts_v2_listening']);
    expect(JSON.stringify(data)).not.toContain('SECRET');
    const dst = new FakeStorage();
    expect(restoreLocalStudyData(dst, data)).toBe(3);
    expect(collectLocalStudyData(dst)).toEqual(data);
  });
  it('không cho file lạ ghi đè cài đặt', () => {
    const dst = new FakeStorage();
    expect(restoreLocalStudyData(dst, { ielts_mastery_settings_v1: 'x', other: 'y', ielts_v2_a: 5 })).toBe(0);
    expect(dst.length).toBe(0);
  });
  it('nhận bản sao lưu cũ và từ chối file sai', () => {
    expect(parseBackup('{"version":2,"progress":{}}')).toHaveProperty('progress');
    expect(() => parseBackup('abc')).toThrow();
    expect(() => parseBackup('[]')).toThrow();
    expect(() => parseBackup('{"a":1}')).toThrow();
  });
});

describe('chấm và đảo đáp án', () => {
  it('chấp nhận dấu nháy cong của điện thoại, khoảng trắng và dấu chấm cuối', () => {
    expect(isTypedAnswerCorrect(' Isn\u2019t. ', ["isn't"])).toBe(true);
    expect(isTypedAnswerCorrect('', [''])).toBe(false);
    expect(isTypedAnswerCorrect('are', ['is'])).toBe(false);
  });
  it('giữ nguyên thứ tự TRUE/FALSE/NOT GIVEN và Option A/B', () => {
    expect(hasFixedOrder(['TRUE', 'FALSE', 'NOT GIVEN'])).toBe(true);
    expect(optionOrder(mcq('q', ['Option A', 'Option B'], 0))).toEqual([0, 1]);
  });
  it('luôn là hoán vị, "None of these" ở cuối, cùng muối cho cùng kết quả', () => {
    for (let i = 0; i < 200; i++) {
      const order = optionOrder(mcq(`q${i}`, ['x', 'y', 'z', 'None of these'], 1), 's');
      expect([...order].sort()).toEqual([0, 1, 2, 3]);
      expect(order[3]).toBe(3);
      expect(optionOrder(mcq(`q${i}`, ['x', 'y', 'z', 'None of these'], 1), 's')).toEqual(order);
    }
  });
  it('phát hiện câu in sẵn đáp án', () => {
    expect(leakedAnswer({ kind: 'fill', prompt: '', sentenceWithBlank: 'Can you _____ (guess) it?', acceptedAnswers: ['guess'], explanation: '' })).toBe('guess');
    expect(leakedAnswer({ kind: 'fill', prompt: '', sentenceWithBlank: 'She _____ (go) home.', acceptedAnswers: ['goes'], explanation: '' })).toBeNull();
  });
});

describe('chia buổi học', () => {
  const week1 = Array.from({ length: 7 }, (_, i) => lesson(i + 1, `L${i + 1}-`));
  it('giữ nguyên định dạng khóa tiến độ cũ và không mất câu nào', () => {
    const s = buildWeekSessions(week1, 25).get(1)!;
    expect(s.core).toHaveLength(25);
    expect([...s.core, ...s.extra].map((x) => x.key).sort()).toEqual(week1[0].sections[0].exercises.map((_, i) => `0-${i}`).sort());
  });
  it('tuần dùng chung bộ câu vẫn chia đều, không lặp', () => {
    const shared = Array.from({ length: 7 }, (_, i) => lesson(113 + i, 'same-', 30));
    const s = buildWeekSessions(shared, 25);
    const drill = shared.filter((l) => getDayKind(l.lessonNumber) === 'drill');
    const keys = drill.flatMap((l) => s.get(l.lessonNumber)!.core.map((c) => c.key));
    expect(drill).toHaveLength(3);
    expect(new Set(keys).size).toBe(keys.length);
    expect(drill.every((l) => s.get(l.lessonNumber)!.core.length === 10)).toBe(true);
  });
  it('bài xong ở bản cũ vẫn là xong, bài dở giữ số câu', () => {
    const s = buildWeekSessions(week1, 25).get(1)!;
    expect(lessonStatus(s, null, true).done).toBe(true);
    const part = lessonStatus(s, { answeredMap: { [s.core[0].key]: true, [s.core[1].key]: false } }, false);
    expect(part).toMatchObject({ answered: 2, correct: 1, done: false });
  });
  it('gom câu sai, bỏ câu đã chữa', () => {
    const read = (n: number) => (n === 2 ? { answeredMap: { '0-1': false, '0-2': true, '9-9': false } } : null);
    const wrong = collectWrongItems(week1, read, new Set());
    expect(wrong).toHaveLength(1);
    expect(collectWrongItems(week1, read, new Set([wrong[0].signature]))).toHaveLength(0);
  });
});
