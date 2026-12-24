import { describe, expect, it } from 'vitest';
import { mockExamId, mockResults, overallBand } from '../src/services/mocks';
import { mockTarget } from '../src/services/examTypes';
import bank from '../src/data/outputBank.json';
import { MOCK_WEEKS, mockSkill, outputSlot } from '../src/services/weekPlan';
import type { ExamAttempt } from '../src/types';

const a = (examId: string, band: number, createdAt = '1'): ExamAttempt => ({ id: examId + createdAt, examId, date: '', examTitle: '', tier: 4, skill: 'Reading', estimatedBand: band, durationMinutes: 1, createdAt });
describe('thi thử định kỳ', () => {
  it('làm tròn band chung theo cách của IELTS', () => {
    expect(overallBand([6, 6, 6, 7])).toBe(6.5);
    expect(overallBand([6, 6.5, 5, 7])).toBe(6);
    expect(overallBand([6, 6, 6, 6.5])).toBe(6);
    expect(overallBand([6, undefined, 6, 6])).toBeNull();
  });
  it('lấy lần làm đầu, thiếu kỹ năng thì chưa có điểm chung', () => {
    const [first] = mockResults([a('cam19-t1-Listening', 8, '2'), a('cam19-t1-Listening', 5, '1'), a('cam19-t1-Reading', 5.5), a('mock-w20-Writing', 5)]);
    expect(first).toEqual({ week: 20, bands: { Listening: 5, Reading: 5.5, Writing: 5 }, overall: null });
    expect(mockResults([a('cam19-t1-Listening', 5), a('cam19-t1-Reading', 5.5), a('mock-w20-Writing', 5), a('mock-w20-Speaking', 5)])[0].overall).toBe(5);
  });
  it('mã đề trong biểu đồ trùng mã đề mà màn Hôm nay mở', () => {
    for (const w of MOCK_WEEKS) {
      const id = mockExamId(w, 'Reading').replace('-Reading', '');
      const pack = { id: `de-${id.split('-')[0]}`, title: '', tests: [{ id, title: '', parts: [{ skill: 'Reading', part: 1, from: 1, to: 40, pages: [] }] }] };
      expect(mockTarget(w, 'Reading', [pack as never])?.testId).toBe(id);
    }
  });
});
describe('kho đề viết và nói', () => {
  it('ngày nào có buổi viết hoặc nói là có đề', () => {
    const missing: number[] = [];
    for (let n = 1; n <= 252; n++) {
      const s = outputSlot(n);
      if (mockSkill(n)) { if (!bank.mocks.some((m) => m.week === Math.ceil(n / 7))) missing.push(n); continue; }
      if (s && !(s.skill === 'Writing' ? bank.writing : bank.speaking).some((t) => t.week === s.week && t.slot === s.slot)) missing.push(n);
    }
    expect(missing).toEqual([]);
  });
  it('không lặp đề trong vòng 8 tuần', () => {
    for (const [list, key] of [[bank.writing, 'prompt'], [bank.speaking, 'card']] as const) {
      const rows = list as unknown as { week: number; [k: string]: unknown }[];
      expect(rows.filter((t, i) => rows.slice(0, i).some((u) => u[key] === t[key] && t.week - u.week < 8))).toEqual([]);
    }
  });
});
