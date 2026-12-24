import { describe, expect, it } from 'vitest';
import { parseBackup, restoreLocalStudyData } from '../src/services/backup';
import { matches } from '../src/services/examGrade';
import { mergeErrorLogs, mergeProgress, mergeSrs, NEVER } from '../src/services/syncMerge';
import { examDoneToday } from '../src/services/today';
import type { ExamAttempt, SrsItem, StudyProgress } from '../src/types';

const progress = (o: Partial<StudyProgress>): StudyProgress => ({ currentStage: 1, currentLessonDay: 1, startDate: '2026-12-24', completedDays: [], completedDocs: [], pomodoroSessions: [], totalMinutes: 0, updatedAt: NEVER, ...o });
const card = (id: string, updatedAt: string, o: Partial<SrsItem> = {}): SrsItem => ({ id, type: 'vocab', front: id, back: id, stepIndex: 0, nextReviewDate: '2026-12-24', createdAt: updatedAt, updatedAt, ...o });

describe('gộp dữ liệu hai máy', () => {
  const old = progress({ currentLessonDay: 100, currentStage: 2, startDate: '2026-09-01', completedDays: ['2026-12-20'], totalMinutes: 900, updatedAt: '2026-12-23T00:00:00.000Z' });
  it('máy mới không đè tiến độ của máy đã học, kể cả khi đồng hồ đã chạy vài phút', () => {
    expect(mergeProgress(progress({}), old)).toMatchObject({ currentLessonDay: 100, currentStage: 2, startDate: '2026-09-01', totalMinutes: 900 });
    expect(mergeProgress(progress({ totalMinutes: 3, updatedAt: '2026-12-24T00:00:00.000Z' }), old)).toMatchObject({ currentLessonDay: 100, startDate: '2026-09-01', completedDays: ['2026-12-20'], totalMinutes: 900 });
  });
  it('thẻ mới chấm trên máy không bị bản cũ đè, thẻ đã xóa không quay lại', () => {
    const local = [card('a', '2026-12-24T02', { stepIndex: 3, lastMs: 900 }), card('b', '2026-12-24T01', { lastMs: 700 })];
    const out = mergeSrs(local, [card('a', '2026-12-24T01'), card('b', '2026-12-24T03', { stepIndex: 2 }), card('gone', '2026-12-24T03')], new Set(['gone']));
    expect(out.map((i) => [i.id, i.stepIndex, i.lastMs])).toEqual([['a', 3, 900], ['b', 2, 700]]);
    expect(mergeErrorLogs([], [{ id: 'x' } as never], new Set(['x']))).toEqual([]);
  });
});

describe('khôi phục bản sao lưu', () => {
  it('từ chối file hỏng trước khi ghi bất cứ gì', () => {
    for (const bad of ['{"progress":true,"srsItems":[]}', '{"progress":{},"srsItems":[null]}', '{"srsItems":[{"id":"a"}]}', '{"progress":{"currentLessonDay":"9"}}', '{"progress":{},"examHistory":{}}']) expect(() => parseBackup(bad), bad).toThrow(/hỏng/);
    expect(() => parseBackup('{"progress":{},"local":{"ielts_v2_log":"{hỏng"}}')).toThrow(/hỏng/);
    expect(parseBackup(JSON.stringify({ version: 1, progress: { currentLessonDay: 5 }, srsItems: [card('a', 'x')] }))).toHaveProperty('srsItems');
  });
  it('hết chỗ giữa chừng thì trả lại như cũ', () => {
    const m = new Map([['ielts_v2_log', 'cũ']]);
    let left = 2;
    const storage = { get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null, removeItem: (k: string) => { m.delete(k); left++; }, setItem: (k: string, v: string) => { if (left-- <= 0) throw new Error('quota'); m.set(k, v); } };
    expect(() => restoreLocalStudyData(storage, { ielts_v2_log: 'mới', ielts_v2_listen: '1', ielts_v2_wrong_fixed: '2' })).toThrow(/hết chỗ/);
    expect([...m]).toEqual([['ielts_v2_log', 'cũ']]);
  });
});

describe('chấm số', () => {
  it('số âm, số thập phân và khoảng số không lẫn với nhau', () => {
    expect(matches('.5', ['5'])).toBe(false);
    expect(matches('-10', ['10'])).toBe(false);
    expect(matches('30-40', ['3040'])).toBe(false);
    expect(matches('30 – 40', ['30-40'])).toBe(true);
    expect(matches('.5', ['.5'])).toBe(true);
    expect(matches('5.', ['5'])).toBe(true);
    expect(matches('07700-900-123', ['07700900123'])).toBe(true);
    expect(matches('-321000', ['321,000'])).toBe(false);
    expect(matches('100-200', ['100200'])).toBe(false);
    expect(matches('(-10)', ['10'])).toBe(false);
    expect(matches('constructor', ['builder'])).toBe(false);
    expect(matches('well-known', ['well known'])).toBe(true);
  });
});

it('ngày làm đề chỉ tính đề Nghe hoặc Đọc', () => {
  const a = (skill: string) => [{ skill, date: '2026-12-24' } as ExamAttempt];
  expect(examDoneToday(a('Speaking'), '2026-12-24')).toBe(false);
  expect(examDoneToday(a('Reading'), '2026-12-24')).toBe(true);
});
