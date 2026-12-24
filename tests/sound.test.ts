import { beforeEach, describe, expect, it, vi } from 'vitest';
import raw from '../src/data/soundLessons.json';
import { splitWords } from '../src/services/dictation';
import { addSoundMisses, checkTyped, finishSound, lessonOfKind, readSounds, SOUND_TITLES, soundKindOf, soundLessonOf, soundToReview, type SoundLesson } from '../src/services/soundLessons';
import { planDay } from '../src/services/today';
import { STUDY_MINUTES } from '../src/services/weekPlan';

const lessons = raw as unknown as SoundLesson[];
let store: Record<string, string> = {};
beforeEach(() => { store = {}; vi.stubGlobal('localStorage', { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } }); });

describe('bài nối âm', () => {
  it('24 bài, mỗi bài 3 dòng quy tắc, 8 câu gõ, 3 câu nói, tên khớp với lịch', () => {
    expect(lessons.map((l) => l.title)).toEqual(SOUND_TITLES);
    for (const l of lessons) {
      expect([l.n, l.rule.length, l.type.length, l.shadow.length]).toEqual([lessonOfKind(l.kind), 3, 8, 3]);
      for (const x of [...l.type, ...l.shadow]) { if (x.mp3) { expect(x.e! - x.s!).toBeGreaterThan(0.8); expect(x.e! - x.s!).toBeLessThan(7); } expect(checkTyped(x.text, x.text).heard).toBe(splitWords(x.text).length); }
    }
  });
  it('đủ 24 bài trong tuần 1 đến 12, giờ lấy từ phần nghe nên tổng không đổi', () => {
    const got = Array.from({ length: 252 }, (_, i) => soundLessonOf(i + 1)).filter(Boolean);
    expect(got).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    for (const m of STUDY_MINUTES) for (let n = 1; n <= 84; n++) if (n % 7) expect(Object.values(planDay(n, m)).reduce((a, x) => a + x, 0)).toBe(m);
  });
  it('gõ dạng đầy đủ cũng tính đúng, gõ sai thì không', () => {
    const ok = (a: string, b: string) => { const r = checkTyped(a, b); return r.heard === r.total; };
    expect(ok("I'm gonna call you later.", 'I am going to call you later')).toBe(true);
    expect(ok("I'll buy dessert.", 'i will buy dessert')).toBe(true);
    expect(ok("I can't cook.", 'i cannot cook')).toBe(true);
    expect(ok("I can't cook.", 'i can cook')).toBe(false);
    expect(ok("I'll buy dessert.", 'i buy dessert')).toBe(false);
    expect(ok("It's Anna's book.", "it is anna's book")).toBe(true);
  });
  it('đoán đúng kiểu sót và nhắc bài khi sót từ 3 lần, học lại thì thôi nhắc', () => {
    const at = (s: string, w: string) => soundKindOf(splitWords(s), splitWords(s).indexOf(w));
    expect(at('I want to go', 'to')).toBe('to');
    expect(at('He used to smoke', 'used')).toBe('used');
    expect(at('Did you see it', 'Did')).toBe('dy');
    expect(at('Until next time', 'next')).toBe('td');
    expect(at('Please call him now', 'him')).toBe('h');
    expect(at('They played football', 'played')).toBe('ed');
    addSoundMisses(['td', 'td']); expect(soundToReview()).toBeNull();
    addSoundMisses(['td']); expect(soundToReview()).toEqual({ n: 9, count: 3 });
    finishSound(lessons[8], { date: '2026-01-01', right: 1, total: 2 });
    expect(soundToReview()).toBeNull(); expect(readSounds().done[9].right).toBe(1);
  });
});
