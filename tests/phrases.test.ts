import { describe, expect, it } from 'vitest';
import raw from '../src/data/phrases.json';
import { canReverse, checkRecall, firstLetters, gapOf, isPhrase, loadPhrases, phraseCard, phrasesLeft, pickPhrases, recentPhrases, reverseQuota } from '../src/services/phrases';
import type { SrsItem } from '../src/types';

const card = (over: Partial<SrsItem>): SrsItem => ({ id: 'x', type: 'vocab', front: 'apple', back: 'quả táo', example: 'I eat an apple.', stepIndex: 2, nextReviewDate: '2026-01-01', createdAt: '2026-01-01', updatedAt: '2026-01-01', lastMs: 900, ...over });

describe('thẻ cụm từ', () => {
  it('28 tuần, mỗi tuần 15 cụm, không trùng, cụm nào cũng khuyết được trong câu', async () => {
    expect(Object.keys(raw).map(Number)).toEqual(Array.from({ length: 28 }, (_, i) => i + 5));
    const list = await loadPhrases();
    expect(new Set(list.map((p) => p.text.toLowerCase())).size).toBe(420);
    for (const p of list) {
      const gap = gapOf(p.example, p.text)!;
      expect(gap, p.text).not.toBeNull();
      expect(gap.join('').length).toBeGreaterThan(3);
      expect(checkRecall(p.text, p.text).grade, p.text).toBe('ok');
      expect(p.meaning.trim()).not.toBe('');
    }
  });
  it('chấm: hoa thường, gạch nối không tính lỗi, sai một chữ là gần đúng, thiếu từ là sai', () => {
    expect(checkRecall('face-to-face contact', 'Face to face contact').grade).toBe('ok');
    expect(checkRecall('public transport', 'public transprt').grade).toBe('near');
    expect(checkRecall('look forward to', 'look forward').grade).toBe('wrong');
    expect(checkRecall('look forward to', 'look forward to the').grade).toBe('wrong');
    expect(checkRecall('look forward to', '').grade).toBe('wrong');
    expect(firstLetters('give up')).toBe('g... u.');
  });
  it('chọn cụm tuần này trước, không lặp cụm đã có thẻ', async () => {
    const list = await loadPhrases();
    const first = pickPhrases(list, 6, [], 3);
    expect(first.every((p) => p.week === 6)).toBe(true);
    const items = list.filter((p) => p.week === 6).map((p, i) => card({ ...phraseCard(p), id: String(i), createdAt: `2026-01-${10 + i}` }));
    expect(items.every(isPhrase)).toBe(true);
    expect(pickPhrases(list, 6, items, 3).every((p) => p.week === 5)).toBe(true);
    expect(pickPhrases(list, 4, [], 3)).toEqual([]);
    expect(recentPhrases(items)).toEqual(items.slice(-3).reverse().map((i) => i.front));
    expect([phrasesLeft(4, 0), phrasesLeft(5, 0), phrasesLeft(36, 400)]).toEqual([0, 15, 20]);
  });
  it('hỏi ngược Việt sang Anh từ 550 từ, chỉ với từ đã nhận ra nhanh', () => {
    expect([549, 550, 1299, 1300].map(reverseQuota)).toEqual([0, 5, 5, 10]);
    expect(canReverse(card({}))).toBe(true);
    expect(canReverse(card({ lastMs: 4000 }))).toBe(false);
    expect(canReverse(card({ stepIndex: 0 }))).toBe(false);
    expect(canReverse(card({ type: 'phrasal' }))).toBe(false);
    expect(canReverse(card({ example: 'Two apples.' }))).toBe(false);
  });
});
