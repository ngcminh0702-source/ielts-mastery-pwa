import { beforeEach, describe, expect, it, vi } from 'vitest';
import raw from '../src/data/voaListen.json';
import { extraKind, finishExtra, levelOf, openExtra, pickExtra, readExtra, slotIndex, swapExtra, type ExtraData, type ExtraState } from '../src/services/extraListen';

const data = raw as unknown as ExtraData;
const empty: ExtraState = { done: {}, days: {} };
const RANK = { Easy: 0, Medium: 1, Hard: 2 };
let store: Record<string, string> = {};
beforeEach(() => {
  store = {};
  vi.stubGlobal('localStorage', { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } });
});

describe('dữ liệu nghe thêm', () => {
  it('đủ 216 ngày học và 144 bài khác nhau', () => {
    const days = Array.from({ length: 252 }, (_, i) => i + 1).filter((l) => extraKind(l) !== 'rest');
    expect(days).toHaveLength(216);
    const fresh = days.filter((l) => extraKind(l) === 'new').map((l) => pickExtra(data, l, empty)!.item.id);
    expect(new Set(fresh).size).toBe(144);
    expect(days.every((l) => pickExtra(data, l, empty))).toBe(true);
    expect(data.slots.filter((s) => s.later === 'bbc')).toHaveLength(28);
  });
  it('khó dần: trung bình mỗi cụm 4 tuần phải tăng, không nhảy quá một bậc', () => {
    const score = data.slots.map((s) => data.items.find((i) => i.id === s.id)!.score);
    const avg = Array.from({ length: 9 }, (_, b) => score.slice(b * 16, b * 16 + 16).reduce((a, x) => a + x, 0));
    avg.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(avg[i]));
    for (let w = 1; w < 36; w++) {
      const prev = Math.max(...score.slice(w * 4 - 4, w * 4).map((s) => RANK[levelOf(s)]));
      expect(Math.max(...score.slice(w * 4, w * 4 + 4).map((s) => RANK[levelOf(s)]))).toBeLessThanOrEqual(prev + 1);
    }
  });
  it('mỗi bài 3 câu, 3 lựa chọn khác nhau, câu hỏi và lời giới thiệu không chứa đáp án', () => {
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
    for (const i of data.items) {
      expect(i.questions).toHaveLength(3);
      expect(i.paras.length).toBeGreaterThan(3);
      expect(i.mp3).toMatch(/^https:\/\//);
      for (const q of i.questions) {
        expect(new Set(q.options.map(norm)).size).toBe(3);
        expect(q.options[q.answer]).toBeTruthy();
        const a = norm(q.options[q.answer]);
        expect(norm(q.q).includes(a) || norm(i.title).includes(a), `${i.id}: ${q.q}`).toBe(false);
      }
      expect(new Set(i.questions.map((q) => norm(q.options[q.answer]))).size).toBe(3);
    }
  });
});

describe('chọn bài theo ngày', () => {
  const result = (feel: 0 | 1 | 2) => ({ date: '2026-01-01', right: 1, total: 3, feel });
  it('hai bài liền chưa hiểu thì hôm sau dễ hơn và không trùng bài cũ', () => {
    vi.useFakeTimers();
    for (const [l, t] of [[71, 1], [72, 2]] as const) { vi.setSystemTime(new Date(2026, 0, t)); finishExtra(l, pickExtra(data, l, readExtra())!.item.id, 'new', result(0)); }
    vi.useRealTimers();
    const p = pickExtra(data, 74, readExtra())!;
    expect(p.easier).toBe(true);
    expect(p.item.score).toBeLessThan(data.items.find((i) => i.id === data.slots[slotIndex(71)].id)!.score);
    expect(readExtra().done[p.item.id]).toBeUndefined();
  });
  it('ngày nghe lại lấy bài hiểu ít hơn', () => {
    finishExtra(1, data.slots[0].id, 'new', result(0));
    finishExtra(2, data.slots[1].id, 'new', result(2));
    expect(pickExtra(data, 3, readExtra())!.item.id).toBe(data.slots[0].id);
  });
  it('đổi bài thì mở lại vẫn đúng bài đã đổi, bài đã nghe không giao lại', () => {
    const cur = pickExtra(data, 1, empty)!.item;
    const next = swapExtra(data, 1, cur)!;
    expect(next.id).not.toBe(cur.id);
    expect(pickExtra(data, 1, readExtra())!.item.id).toBe(next.id);
    finishExtra(1, next.id, 'new', result(2));
    for (const l of [2, 4, 5]) expect(pickExtra(data, l, readExtra())!.item.id).not.toBe(next.id);
    openExtra(2, data.slots[1].id);
    expect(readExtra().days[2]).toBe(data.slots[1].id);
  });
  it('dữ liệu hỏng thì coi như chưa có gì', () => { store.ielts_v2_extra = '[1'; expect(readExtra()).toEqual(empty); });
});
