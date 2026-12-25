import { describe, expect, it } from 'vitest';
import compounds from '../src/data/compounds.json';
import raw from '../src/data/phrases.json';
import { canReverse, checkRecall, firstLetters, gapOf, isPhrase, loadPhrases, phraseCard, phrasesLeft, phrasesPerDay, pickPhrases, recentPhrases, reverseQuota } from '../src/services/phrases';
import type { SrsItem } from '../src/types';

const card = (over: Partial<SrsItem>): SrsItem => ({ id: 'x', type: 'vocab', front: 'apple', back: 'quả táo', example: 'I eat an apple.', stepIndex: 2, nextReviewDate: '2026-01-01', createdAt: '2026-01-01', updatedAt: '2026-01-01', lastMs: 900, ...over });

describe('thẻ cụm từ', () => {
  it('28 tuần, mỗi tuần 15 cụm, không trùng, cụm nào cũng khuyết được trong câu', async () => {
    expect(Object.keys(raw).map(Number)).toEqual(Array.from({ length: 28 }, (_, i) => i + 5));
    const list = await loadPhrases();
    expect(new Set(list.map((p) => p.text.toLowerCase())).size).toBe(600);
    expect(Object.entries(compounds).map(([w, l]) => [Number(w), l.length])).toEqual(Array.from({ length: 32 }, (_, i) => [i + 1, i < 4 ? 10 : 5]));
    // Tuần nào có cụm thì mỗi ngày học 3 cụm và 1 từ ghép.
    const w9 = list.filter((p) => p.week === 9);
    expect(w9).toHaveLength(20);
    for (let i = 0; i < 20; i += 4) expect(w9.slice(i, i + 4).map((p) => !!p.compound)).toEqual([false, false, false, true]);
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
    // Từ ghép: thiếu s số nhiều hay thiếu một từ thì không được tính là đúng hẳn.
    expect(checkRecall('traffic lights', 'traffic light').grade).not.toBe('ok');
    expect(checkRecall('bus stop', 'bus').grade).toBe('wrong');
  });
  it('chọn cụm tuần này trước, không lặp cụm đã có thẻ', async () => {
    const list = await loadPhrases();
    const first = pickPhrases(list, 6, [], 3);
    expect(first.every((p) => p.week === 6)).toBe(true);
    const items = list.filter((p) => p.week === 6).map((p, i) => card({ ...phraseCard(p), id: String(i), createdAt: `2026-01-${10 + i}` }));
    expect(items.every(isPhrase)).toBe(true);
    expect(pickPhrases(list, 6, items, 3).every((p) => p.week === 5)).toBe(true);
    expect(pickPhrases(list, 4, [], 2).every((p) => p.week === 4 && p.compound)).toBe(true);
    expect([1, 4, 5, 36].map(phrasesPerDay)).toEqual([2, 2, 4, 4]);
    expect(recentPhrases(items)).toEqual(items.slice(-3).reverse().map((i) => i.front));
    expect([phrasesLeft(1, 0), phrasesLeft(4, 0), phrasesLeft(5, 40), phrasesLeft(36, 580)]).toEqual([10, 40, 20, 20]);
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
