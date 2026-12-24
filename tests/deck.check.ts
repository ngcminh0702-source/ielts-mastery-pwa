import { describe, expect, it } from 'vitest';
import first from '../src/data/ngslDeck.json';
import more from '../src/data/wordDeck2.json';

const deck = [...first, ...more];
// Tên khoa học và đơn vị viết theo chính tả tiếng Việt vẫn có chữ lạ.
const LOANS = new Set(['natri', 'canxi', 'axit', 'enzim', 'oxy', 'cm']);

const POS = new Set(['n', 'v', 'adj', 'adv', 'other']);
// Bỏ chữ cái cuối (e, y) để khớp cả dạng biến đổi: move → moving, study → studies
const stem = (w: string) => (w.length > 3 ? w.toLowerCase().replace(/[ey]$/, '') : w.toLowerCase());
const tokens = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];
// Âm tiết tiếng Việt không dấu vẫn hợp lệ (cho, con, xem); chỉ bắt dạng chữ tiếng Việt không có
const looksEnglish = (t: string) =>
  /^[a-z]+$/.test(t) && !LOANS.has(t) &&
  (/[fjwz]/.test(t) || !/^(ngh|ng|nh|ch|gh|gi|kh|ph|th|tr|qu|[bcdghklmnpqrstvx])?[aeiouy]{1,3}(ng|nh|ch|[cmnpt])?$/.test(t));
const dupes = (xs: string[]) => [...new Set(xs.filter((x, i) => xs.indexOf(x) !== i))];

describe('bộ từ tần suất cao (NGSL 1.2)', () => {
  it('1000 từ đầu giữ nguyên, tổng đủ 12 từ mỗi ngày học trong 36 tuần', () => {
    expect(first.length).toBe(1000);
    expect(deck.length).toBeGreaterThanOrEqual(12 * 6 * 36);
  });

  it('không trùng từ, không trùng nghĩa', () => {
    expect(dupes(deck.map((d) => d.w.toLowerCase()))).toEqual([]);
    expect(dupes(deck.map((d) => d.m.normalize('NFC').toLowerCase()))).toEqual([]);
  });

  it('đủ trường và từ loại hợp lệ', () => {
    const bad = deck.filter((d) => ![d.w, d.p, d.m, d.e].every((f) => f && f.trim()) || !POS.has(d.p));
    expect(bad.map((d) => d.w)).toEqual([]);
  });

  it('câu ví dụ 4-14 từ và có chứa từ đang học', () => {
    const bad = deck.filter((d) => {
      const t = tokens(d.e);
      return t.length < 4 || t.length > 14 || !t.some((x) => x.startsWith(stem(d.w)));
    });
    expect(bad.map((d) => `${d.w}: ${d.e}`)).toEqual([]);
  });

  it('nghĩa không lẫn tiếng Anh', () => {
    const bad = deck.filter((d) => tokens(d.m).some((t) => t === d.w.toLowerCase() || looksEnglish(t)));
    expect(bad.map((d) => `${d.w}: ${d.m}`)).toEqual([]);
  });
});
