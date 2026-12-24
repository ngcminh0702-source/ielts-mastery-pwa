import { describe, expect, it } from 'vitest';
import { coreSize, MOCK_MINUTES, planDay } from '../src/services/today';
import { getDayKind, minutesForWeek, MOCK_WEEKS, mockSkill, outputSlot, STUDY_MINUTES, weekOf } from '../src/services/weekPlan';

const days = Array.from({ length: 252 }, (_, i) => i + 1);

describe('lịch 252 ngày', () => {
  for (const m of STUDY_MINUTES) {
    it(`mức ${m} phút: tổng đúng bằng số phút đã chọn`, () => {
      const wrong = days.flatMap((n) => {
        if (getDayKind(n) === 'rest') return [];
        const total = Object.values(planDay(n, m)).reduce((a, b) => a + b, 0);
        const mock = mockSkill(n);
        const want = mock && mock !== 'Speaking' ? Math.max(m, MOCK_MINUTES[mock]) : m;
        return total === want ? [] : [`bài ${n}: ${total}`];
      });
      expect(wrong).toEqual([]);
    });
    it(`mức ${m} phút: không việc nào vụn dưới 5 phút`, () => {
      const tiny = days.filter((n) => Object.values(planDay(n, m)).some((v) => v < 5));
      expect(tiny).toEqual([]);
    });
  }
  it('mỗi tuần đủ hai buổi viết, hai buổi nói, tính cả thi thử', () => {
    for (let w = 1; w <= 36; w++) {
      const mine = days.filter((n) => weekOf(n) === w);
      const writing = mine.filter((n) => outputSlot(n)?.skill === 'Writing' || mockSkill(n) === 'Writing').length;
      expect([w, writing, mine.filter((n) => outputSlot(n)?.skill === 'Speaking').length]).toEqual([w, 2, 2]);
    }
  });
  it('tuần thi thử có đủ bốn kỹ năng', () => {
    for (const w of MOCK_WEEKS) expect(days.filter((n) => weekOf(n) === w).map(mockSkill).filter(Boolean)).toEqual(['Listening', 'Reading', 'Writing', 'Speaking']);
  });
  it('tuần 1 mức 60 phút, ngày không viết nói giữ nguyên như cũ', () => {
    expect(planDay(1, 60)).toEqual({ vocab: 12, listen: 12, sound: 6, lesson: 30 });
    expect(coreSize(1, 60)).toBe(25);
  });
  it('số phút tự tăng theo giai đoạn', () => expect([1, 8, 9, 20, 21, 36].map(minutesForWeek)).toEqual([60, 60, 90, 90, 120, 120]));
});
