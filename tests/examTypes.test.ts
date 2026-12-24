import { describe, expect, it } from 'vitest';
import { focusExam, mockTarget, nextExam, questionTypes, tallyTypes, typeFromName, typeStats, weakestType } from '../src/services/examTypes';
import { examDoneToday } from '../src/services/today';
import type { ExamPack, ExamPackTest } from '../src/services/packTypes';
import type { ExamAttempt } from '../src/types';

const answers = (n: number, f: (i: number) => string[]) => Array.from({ length: n + 1 }, (_, i) => (i ? f(i) : [])) as unknown as ExamPackTest['answers']['Reading'];
const makeTest = (id: string): ExamPackTest => ({
  id, title: 'Test 1',
  answers: { Listening: answers(40, () => ['word']), Reading: answers(40, (i) => (i <= 5 ? ['TRUE'] : i <= 10 ? ['iv'] : i <= 13 ? ['B'] : ['word'])) },
  parts: [
    { skill: 'Listening', part: 1, from: 1, to: 10, pages: [] }, { skill: 'Listening', part: 2, from: 11, to: 20, pages: [] },
    { skill: 'Reading', part: 1, from: 1, to: 13, pages: [] }, { skill: 'Reading', part: 2, from: 14, to: 26, pages: [], types: { '14-18': 'matching', '19-26': 'choice' } },
  ],
} as unknown as ExamPackTest);
const pack = (n: number, ids: string[]): ExamPack => ({ id: `de-cam${n}`, title: `Cambridge IELTS ${n}`, tests: ids.map(makeTest) } as unknown as ExamPack);
const attempt = (over: Partial<ExamAttempt>): ExamAttempt => ({ id: 'x', date: '2026-12-24', examTitle: '', tier: 4, skill: 'Reading', estimatedBand: 5, durationMinutes: 1, createdAt: '', ...over });

describe('dạng câu hỏi', () => {
  const t = makeTest('cam12-t1');
  it('ghi sẵn thì dùng, không ghi thì suy từ đáp án', () => {
    const p1 = questionTypes(t, t.parts[2]);
    expect([p1[1], p1[6], p1[11]]).toEqual(['tfng', 'heading', 'letter']);
    const p2 = questionTypes(t, t.parts[3]);
    expect([p2[14], p2[18], p2[19], p2[26]]).toEqual(['matching', 'matching', 'choice', 'choice']);
    expect(Object.keys(p2)).toHaveLength(13);
  });
  it('tên dạng câu của đề gõ sẵn', () => {
    expect(['T/F/NG', 'Y/N/NG', 'Matching Headings', 'Multiple Choice', 'Form Completion', 'Map', 'Matching Features', 'Sentence Endings', '???'].map(typeFromName))
      .toEqual(['tfng', 'ynng', 'heading', 'choice', 'gap', 'map', 'matching', 'matching', 'other']);
  });
});

describe('thống kê dạng yếu', () => {
  it('bài cũ không có dạng câu và dữ liệu hỏng thì bỏ qua', () => {
    expect(typeStats([attempt({}), attempt({ byType: null as never }), attempt({ byType: { lạ: [1, 2] } }), attempt({ byType: { gap: 'x' as never } })])).toEqual([]);
    expect(weakestType([])).toBeNull();
  });
  it('cộng dồn qua nhiều bài, đủ 8 câu mới kết luận', () => {
    const h = [attempt({ byType: { tfng: [1, 5], gap: [6, 7] } }), attempt({ byType: { tfng: [2, 5], heading: [0, 3] } })];
    expect(weakestType(typeStats(h))).toMatchObject({ skill: 'Reading', type: 'tfng', right: 3, total: 10, pct: 30 });
  });
  it('đúng gần hết thì không gọi là yếu', () => expect(weakestType(typeStats([attempt({ byType: { gap: [19, 20] } })]))).toBeNull());
  it('đếm đúng', () => expect(tallyTypes([{ type: 'gap', right: true }, { type: 'gap', right: false }])).toEqual({ gap: [1, 2] }));
});

describe('chọn đề', () => {
  const exams = [pack(19, ['cam19-t1', 'cam19-t2']), pack(13, ['cam13-t1']), pack(12, ['cam12-t1', 'cam12-t2']), pack(20, ['cam20-t1'])];
  it('đi từ cuốn cũ tới mới, bỏ đề đã làm, không đụng Cam 19 và 20', () => {
    expect(nextExam(exams, [], 'Reading', 60)).toMatchObject({ testId: 'cam12-t1', scope: 0 });
    expect(nextExam(exams, [{ examId: 'cam12-t1-Reading' }], 'Reading', 60)?.testId).toBe('cam12-t2');
    const all = ['cam12-t1', 'cam12-t2', 'cam13-t1'].map((t) => ({ examId: `${t}-Reading` }));
    expect(nextExam(exams, all, 'Reading', 60)).toBeNull();
  });
  it('ít giờ hoặc đã làm một phần thì giao từng phần', () => {
    expect(nextExam(exams, [], 'Reading', 30)).toMatchObject({ testId: 'cam12-t1', scope: 1 });
    expect(nextExam(exams, [{ examId: 'cam12-t1-Reading-p1' }], 'Reading', 60)).toMatchObject({ testId: 'cam12-t1', scope: 2 });
  });
  it('luyện dạng yếu chọn phần có đủ câu dạng đó', () => {
    expect(focusExam(exams, [], 'Reading', 'matching')).toMatchObject({ scope: 2, purpose: 'focus' });
    expect(focusExam(exams, [], 'Reading', 'map')).not.toBeNull();
    expect(focusExam([], [], 'Reading', 'map')).toBeNull();
  });
  it('tuần thi thử dùng đúng đề để dành', () => {
    expect(mockTarget(20, 'Listening', exams)?.testId).toBe('cam19-t1');
    expect(mockTarget(24, 'Reading', exams)?.testId).toBe('cam19-t2');
    expect(mockTarget(35, 'Reading', exams)?.testId).toBe('cam20-t1');
    expect(mockTarget(28, 'Reading', exams)).toBeNull();
    expect(mockTarget(21, 'Reading', exams)).toBeNull();
  });
});

describe('ngày làm đề tính là xong khi nào', () => {
  const day = (week: number, d: number) => (week - 1) * 7 + d;
  const t = '2026-12-24';
  it('ngày thường: đề Nghe hoặc Đọc bất kỳ, trừ bài luyện dạng yếu', () => {
    expect(examDoneToday([attempt({})], t, day(18, 2))).toBe(true);
    expect(examDoneToday([attempt({ focus: true })], t, day(18, 2))).toBe(false);
  });
  it('ngày thi thử: đúng kỹ năng và đủ cả đề; không có gói đề thì đề nào cũng được', () => {
    expect(examDoneToday([attempt({ skill: 'Listening', totalCount: 10 })], t, day(20, 2))).toBe(false);
    expect(examDoneToday([attempt({ skill: 'Listening', totalCount: 40 })], t, day(20, 2))).toBe(true);
    expect(examDoneToday([attempt({ totalCount: 40 })], t, day(20, 2))).toBe(false);
    expect(examDoneToday([attempt({ totalCount: 13 })], t, day(20, 2), false)).toBe(true);
    expect(examDoneToday([attempt({ skill: 'Writing' })], t, day(20, 5))).toBe(true);
    expect(examDoneToday([attempt({ totalCount: 40 })], t, day(20, 5))).toBe(false);
  });
});
