import { describe, expect, it } from 'vitest';
import { estimateIeltsBand, recentBand } from '../src/services/band';
import { answerKinds, gradePart, guessErrorType, matches } from '../src/services/examGrade';
import { parsePackManifest, type ExamPackTest } from '../src/services/packTypes';

const key = (o: Record<number, string[]>) => o as unknown as Record<string, string[]>;
const test: ExamPackTest = {
  id: 't', title: 'Test', parts: [],
  answers: { Listening: key({ 1: ['115', 'one hundred and fifteen'], 2: ['A'], 3: ['D'], 4: ['litre', 'liter'], 5: ['F'] }), Reading: key({ 1: ['NOT GIVEN'], 2: ['FALSE'], 3: ['NOT GIVEN'], 4: ['YES'], 5: ['lifting frame', 'frame'] }) },
  swaps: { Listening: [[2, 3]] },
};

describe('chấm đề thật', () => {
  it('bỏ qua hoa thường, khoảng trắng, dấu tiền và dấu phẩy trong số', () => {
    expect(matches(' £115 ', ['115'])).toBe(true);
    expect(matches('321000', ['321,000'])).toBe(true);
    expect(matches('PE97QT', ['PE9 7QT'])).toBe(true);
    expect(matches('4:30 PM', ['4.30 pm'])).toBe(true);
    expect(matches('Orang utan', ['orang-utan'])).toBe(true);
    expect(matches('', ['A'])).toBe(false);
    expect(matches('dog', ['dogs'])).toBe(false);
  });
  it('viết tắt T/F/NG chỉ tính cho câu đúng loại', () => {
    expect(matches('f', ['FALSE'])).toBe(true);
    expect(matches('ng', ['NOT GIVEN'])).toBe(true);
    expect(matches('F', ['F'])).toBe(true);
    expect(matches('false', ['F'])).toBe(false);
  });
  it('nhóm viết theo thứ tự nào cũng được, nhưng ghi trùng một chữ chỉ tính một lần', () => {
    expect(gradePart(test, 'Listening', 1, 5, { 1: '115', 2: 'D', 3: 'a', 4: 'liter', 5: 'f' }).correct).toBe(5);
    expect(gradePart(test, 'Listening', 1, 5, { 2: 'A', 3: 'A' }).right).toMatchObject({ 2: true, 3: false });
  });
  it('nhóm có đáp án trùng nhau thì viết thứ tự nào cũng ra cùng điểm', () => {
    const t: ExamPackTest = { ...test, answers: { ...test.answers, Reading: key({ 1: ['frame', 'lifting frame'], 2: ['frame'] }) }, swaps: { Reading: [[1, 2]] } };
    expect(gradePart(t, 'Reading', 1, 2, { 1: 'frame', 2: 'lifting frame' }).correct).toBe(2);
    expect(gradePart(t, 'Reading', 1, 2, { 1: 'lifting frame', 2: 'frame' }).correct).toBe(2);
    expect(gradePart(t, 'Reading', 1, 2, { 1: 'lifting frame', 2: 'lifting frame' }).correct).toBe(1);
  });
  it('nhận ra loại ô trả lời', () => {
    const kinds = answerKinds(test, { skill: 'Reading', part: 1, from: 1, to: 5, pages: [] });
    expect(kinds).toEqual({ 1: 'tfng', 2: 'tfng', 3: 'tfng', 4: 'ynng', 5: 'text' });
  });
  it('đoán loại lỗi', () => {
    expect(guessErrorType('buterflies', ['butterflies'], 'text')).toContain('Spelling');
    expect(guessErrorType('house', ['wall'], 'text')).toContain('Paraphrase');
    expect(guessErrorType('TRUE', ['FALSE'], 'tfng')).toContain('T/F/NG');
  });
});

describe('band', () => {
  it('giữ đúng bảng quy đổi cũ', () => {
    expect([39, 30, 26, 23, 3].map((n) => estimateIeltsBand(n, 40, 'Listening'))).toEqual([9, 7, 6.5, 6, 2.5]);
    expect([30, 27, 26, 15].map((n) => estimateIeltsBand(n, 40, 'Reading'))).toEqual([7, 6.5, 6, 5]);
  });
  it('gộp các bài ngắn cho đủ 40 câu, không để một bài 10 câu quyết định', () => {
    const a = (correctCount: number, totalCount: number) => ({ skill: 'Reading', correctCount, totalCount, estimatedBand: 9 });
    expect(recentBand([a(10, 10), a(15, 40)], 'Reading')).toBe(5.5);
    expect(recentBand([a(30, 40), a(0, 40)], 'Reading')).toBe(7);
    expect(recentBand([], 'Reading')).toBeNull();
  });
});

describe('gói đề', () => {
  it('nhận gói chỉ có đề chữ và từ chối gói rỗng', () => {
    const base = { format: 'ielts-exam-pack', version: 1, id: 'x', title: 'X', createdAt: '' };
    expect(parsePackManifest({ ...base, tests: [], papers: [{}] }).id).toBe('x');
    expect(() => parsePackManifest({ ...base, tests: [] })).toThrow();
  });
});
