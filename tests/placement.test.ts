import { describe, expect, it } from 'vitest';
import { GRAMMAR_BLOCKS, PLACEMENT_READING } from '../src/data/placementTest';
import a from '../src/data/ngslDeck.json';
import b from '../src/data/wordDeck2.json';
import type { DeckEntry } from '../src/services/deck';
import { DONT_KNOW, placementDictation, placementWords, scorePlacement, type PlacementState } from '../src/services/placement';

const deck = [...(a as DeckEntry[]), ...(b as DeckEntry[])];
const words = placementWords(deck);
const grammar = GRAMMAR_BLOCKS.flatMap((x) => x.items);

/** Người học giả: biết tới khúc từ nào, ngữ pháp tới khối nào, đọc đúng mấy câu, nghe được bao nhiêu phần trăm. */
function learner(vocabBands: number, blocks: number, reading: number, listen: number | null): PlacementState {
  const answers: Record<string, string> = {};
  for (const w of words) answers[`w:${w.w}`] = w.band < vocabBands ? w.m : DONT_KNOW;
  GRAMMAR_BLOCKS.forEach((g, i) => g.items.forEach((q) => { answers[q.id] = i < blocks ? q.answer : DONT_KNOW; }));
  PLACEMENT_READING.items.forEach((q, i) => { answers[q.id] = i < reading ? q.answer : DONT_KNOW; });
  return { startedAt: '', answers, dictation: listen === null ? null : [{ packId: 'x', trackId: 'x', sentence: 0 }], heard: listen === null ? {} : { a: { heard: listen, total: 100 } } };
}

describe('kiểm tra đầu vào', () => {
  it('đủ 25 từ khác nhau, mỗi từ bốn nghĩa có đáp án đúng, lần nào mở cũng như nhau', () => {
    expect(words).toHaveLength(25);
    expect(new Set(words.map((w) => w.w)).size).toBe(25);
    for (const w of words) { expect(w.choices).toContain(w.m); expect(new Set(w.choices).size).toBe(4); }
    expect(placementWords(deck)).toEqual(words);
  });
  it('20 câu ngữ pháp và 6 câu đọc đều có đáp án nằm trong lựa chọn, vị trí rải đều', () => {
    expect(grammar).toHaveLength(20);
    const all = [...grammar, ...PLACEMENT_READING.items];
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    for (const q of all) { expect(q.options).toContain(q.answer); expect(new Set(q.options).size).toBe(q.options.length); }
    const pos = [0, 1, 2, 3].map((p) => grammar.filter((q) => q.options.indexOf(q.answer) === p).length);
    expect(Math.max(...pos)).toBeLessThanOrEqual(6);
  });
  it('người yếu bắt đầu từ tuần 1', () => {
    const r = scorePlacement(words, learner(1, 0, 1, 15), deck.length);
    expect(r.week).toBe(1); expect(r.minutes).toBe(60); expect(r.band[1]).toBeLessThanOrEqual(3.5); expect(r.weak).toContain('Nghe chép câu');
  });
  it('người vừa bắt đầu ở giữa', () => {
    const r = scorePlacement(words, learner(3, 2, 4, 60), deck.length);
    expect(r.week).toBe(9); expect(r.minutes).toBe(90); expect(r.vocabSize).toBe(1500); expect(r.band[1]).toBe(4.5);
  });
  it('người khá vào thẳng phần luyện đề, band không vượt quá 6', () => {
    const r = scorePlacement(words, learner(5, 4, 6, 95), deck.length);
    expect(r.week).toBe(17); expect(r.band[1]).toBe(6); expect(r.weak).toEqual([]);
  });
  it('giỏi ngữ pháp mà nghe kém thì không nhảy cóc', () => {
    expect(scorePlacement(words, learner(5, 4, 6, 20), deck.length).week).toBe(5);
    expect(scorePlacement(words, learner(5, 4, 6, 45), deck.length).week).toBe(9);
  });
  it('chưa có gói nghe thì bỏ phần nghe, không tính là 0 điểm', () => {
    const r = scorePlacement(words, learner(5, 4, 6, null), deck.length);
    expect(r.listenPct).toBeNull(); expect(r.week).toBe(17); expect(r.weak).toEqual([]);
    expect(placementDictation([])).toBeNull();
  });
  it('bỏ dở thì phần chưa làm tính là chưa đúng, không lỗi', () => {
    const r = scorePlacement(words, { startedAt: '', answers: {}, dictation: null, heard: {} }, deck.length);
    expect(r.week).toBe(1); expect(r.vocabSize).toBe(0);
  });
});
