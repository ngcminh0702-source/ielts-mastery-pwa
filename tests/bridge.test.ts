import { describe, expect, it, vi } from 'vitest';
import { BRIDGE_READING } from '../src/data/bridgeReading';
import { DUOLINGO_LESSONS, getResolvedTheoryCard } from '../src/data/duolingoPath';
import { EXTRA_TENSES } from '../src/data/extraTenses';
import bank from '../src/data/outputBank.json';
import { takeClips, type ClipRef } from '../src/services/listening';
import type { ListeningPack } from '../src/services/packTypes';
import { addDaysISO, getTodayISO } from '../src/services/srs';
import type { StudyDay } from '../src/services/studyLog';
import { vocabToday } from '../src/services/today';
import type { SrsItem } from '../src/types';
import { getSession } from '../src/services/lessonStore';
import { lessonOutput } from '../src/services/sessionBuilder';
import { outputSlot, weekOf } from '../src/services/weekPlan';

vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined });
const words = (id: string) => BRIDGE_READING[id].paragraphs.join(' ').split(/\s+/).length;
const plain = (s: string) => s.replace(/\s+/g, ' ').toLowerCase();

describe('bài đọc tuần 7 đến 16', () => {
  it('mỗi tuần hai bài, dài dần tới gần bài đọc của đề thật', () => {
    const avg = Array.from({ length: 10 }, (_, i) => i + 7).map((w) => {
      const ids = Object.keys(BRIDGE_READING).filter((k) => k.startsWith(`${w}-`));
      expect(ids, `tuần ${w}`).toHaveLength(2);
      return (words(ids[0]) + words(ids[1])) / 2;
    });
    console.log(avg.map(Math.round).join(' '));
    for (let i = 1; i < avg.length; i++) expect(avg[i], `tuần ${i + 7}`).toBeGreaterThan(avg[i - 1]);
    expect(avg[0]).toBeLessThan(260);
    expect(avg[9]).toBeGreaterThan(500);
  });
  it('đáp án điền từ và câu trích trong lời giải đều có thật trong bài', () => {
    const bad: string[] = [];
    for (const [id, d] of Object.entries(BRIDGE_READING)) {
      const text = plain(d.paragraphs.join(' '));
      for (const i of d.items) {
        if (i[0] === 'gap' && !(i[2] as string[]).some((a) => text.includes(a.toLowerCase()))) bad.push(`${id} gap ${i[2]}`);
        for (const [, q] of (i[i.length - 1] as string).matchAll(/"([^"]+)"/g)) for (const part of q.split('...')) if (!text.includes(plain(part).trim().replace(/[.,;]$/, ''))) bad.push(`${id} trích "${part}"`);
      }
      for (const [term] of d.glossary) if (!term.includes('...') && !text.includes(term.slice(0, Math.max(3, term.length - 2)).toLowerCase())) bad.push(`${id} từ ${term}`);
      expect(new Set(d.items.map((i) => i[0])).size, id).toBe(3);
      expect(d.items.some((i) => i[2] === 'NOT GIVEN'), id).toBe(true);
    }
    expect(bad).toEqual([]);
  });
  it('vào hết phần chính của ngày đó, ở mọi mức phút từ 60', () => {
    for (const id of Object.keys(BRIDGE_READING)) {
      const [w, d] = id.split('-').map(Number);
      const n = (w - 1) * 7 + d;
      const at = DUOLINGO_LESSONS[n - 1].sections.findIndex((s) => s.id === `plus-${id}-r`);
      for (const m of [60, 90] as const) expect(getSession(n, m).core.filter((c) => c.secIdx === at).length, `${id} ${m}`).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('ghi chú và phần cuối bài', () => {
  it('ba thì bổ sung có mặt trong phần chính', () => {
    for (const id of Object.keys(EXTRA_TENSES)) {
      const [w, d] = id.split('-').map(Number);
      const n = (w - 1) * 7 + d;
      const at = DUOLINGO_LESSONS[n - 1].sections.findIndex((s) => s.id === `plus-${id}-g`);
      expect(getSession(n, 60).core.filter((c) => c.secIdx === at).length, id).toBeGreaterThanOrEqual(4);
    }
  });
  it('ghi chú không in sẵn câu hoặc đáp án của phần chính', () => {
    const leaks: string[] = [];
    for (const l of DUOLINGO_LESSONS) {
      const core = getSession(l.lessonNumber, 120).core;
      l.sections.forEach((s, i) => {
        const ex = core.filter((c) => c.secIdx === i).map((c) => s.exercises[c.exIdx]);
        if (!ex.length) return;
        const shown = new Set((getResolvedTheoryCard(s, l).formulas ?? []).map((f) => plain(f.exampleEn)).filter(Boolean));
        for (const e of ex) if (shown.has(plain(e.targetSentence ?? '')) || shown.has(plain(e.prompt))) leaks.push(`${l.lessonNumber} ${s.id}`);
      });
    }
    expect(leaks).toEqual([]);
  });
  it('bài ngữ pháp tuần 1 đến 11 mở đầu bằng ghi chú của chính hôm đó', () => {
    for (const l of DUOLINGO_LESSONS.filter((x) => weekOf(x.lessonNumber) <= 11 && x.lessonNumber % 7)) {
      const s = l.sections.find((x) => x.skill === 'Grammar')!;
      if (s.logicTips.length) expect(getResolvedTheoryCard(s, l).formulas![0].pattern).toBe(s.logicTips[0]);
    }
  });
  it('không bắt viết cả đoạn ngoài số phút của ngày', () => {
    for (let n = 1; n <= 252; n++) if (lessonOutput(n) === 'core') { expect(weekOf(n)).toBeLessThanOrEqual(6); expect(outputSlot(n)).toBeNull(); }
  });
});

describe('tập viết và nói trước lần thi thử đầu tiên', () => {
  it('tuần 17 đến 20 ghép dần thành Task 2, bài mẫu đủ số từ đề yêu cầu', () => {
    const ladder = [17, 18, 19, 20].map((w) => bank.writing.find((t) => t.week === w && t.slot === 'a')!);
    const count = (s: string) => s.trim().split(/\s+/).length;
    expect(ladder.map((t) => t.kind)).toEqual(['essay', 'essay', 'essay', 'essay']);
    expect(ladder.map((t) => t.sample.split('\n\n').length)).toEqual([2, 2, 4, 4]);
    for (const t of ladder) { const [, lo, hi] = /\((\d+)-(\d+) words\)/.exec(t.prompt)!.map(Number); expect(count(t.sample), `tuần ${t.week}`).toBeGreaterThanOrEqual(lo - 5); expect(count(t.sample), `tuần ${t.week}`).toBeLessThanOrEqual(hi); }
  });
  it('trước tuần 20 đã tập Speaking phần 3 và biểu đồ tròn', () => {
    expect(bank.speaking.filter((t) => t.week >= 17 && t.week <= 19).every((t) => t.part3.length >= 3)).toBe(true);
    const pies = bank.writing.filter((t) => t.data?.type === 'pie');
    expect(pies.map((t) => t.week)).toContain(18);
    for (const t of pies) { const d = t.data as { cols: string[]; rows: (string | number)[][] }; d.cols.forEach((_, i) => expect(d.rows.reduce((a, r) => a + Number(r[i + 1]), 0)).toBe(100)); }
  });
});

describe('ôn từ vựng', () => {
  const card = (n: number, step: number, date: string): SrsItem => ({ id: `${n}`, type: 'vocab', front: `w${n}`, back: 'x', stepIndex: step, nextReviewDate: date, createdAt: '', updatedAt: '' }) as SrsItem;
  const past = addDaysISO(getTodayISO(), -1);
  it('chưa có thẻ thì học đủ từ mới, thẻ dồn nhiều thì ôn trước và bớt từ mới', () => {
    const many = Array.from({ length: 300 }, (_, i) => card(i, i % 5, past));
    expect(vocabToday(64, 90, []).newWords).toBe(15);
    const busy = vocabToday(64, 90, many);
    expect(busy.newWords).toBe(0);
    expect(busy.review.length).toBeGreaterThan(90);
    // Thẻ mới học, dễ quên nhất, phải được ôn trước.
    expect(busy.review[0].stepIndex).toBe(0);
    expect(busy.review.length * 7).toBeLessThanOrEqual(15 * 60);
  });
  it('số từ mới của ngày không đổi khi đã ôn xong một phần', () => {
    const start = Array.from({ length: 60 }, (_, i) => card(i, 1, past));
    const day = { wordsReviewed: 40, wordsNew: 0, phrasesNew: 0 } as StudyDay;
    expect(vocabToday(64, 90, start.slice(40), day).newWords).toBe(vocabToday(64, 90, start).newWords);
  });
  it('tuần cuối và ngày bận không thêm từ mới', () => {
    expect(vocabToday(246, 120, []).newWords).toBe(0);
    expect(vocabToday(64, 90, [], { busy: true } as StudyDay).newWords).toBe(0);
  });
});

describe('nghe lại audio của đề vừa làm', () => {
  const pack = (id: string, titles: string[]): ListeningPack => ({ id, title: id, tracks: titles.map((title, t) => ({ id: `t${t}`, title, clips: [{ id: `t${t}-c1` }] })) }) as unknown as ListeningPack;
  const refs = (p: ListeningPack): ClipRef[] => p.tracks.map((track) => ({ pack: p, track, clip: track.clips[0], key: `${p.id}/${track.clips[0].id}` }));
  const cam = pack('cam11', ['Test1_Part1', 'Test1_Part2', 'Test1_Part3', 'Test1_Part4', 'Test2_Part1', 'Test2_Part2']);
  const queue = [...refs(pack('basic-3', ['01'])), ...refs(cam)];
  it('trước tuần 21 vẫn nghe gói luyện thường', () => expect(takeClips(queue, [{ examId: 'cam11-t1-Listening' }], 1, '', 20)[0].pack.id).toBe('basic-3'));
  it('từ tuần 21 nghe audio đề đã làm, đề chưa làm thì giữ kín', () => {
    const got = takeClips(queue, [{ examId: 'cam11-t1-Listening' }], 9, '', 21);
    expect(got[0].track.title).toBe('Test1_Part2');
    expect(got.map((c) => c.track.title)).not.toContain('Test2_Part1');
  });
  it('mới làm lẻ một phần thì các phần khác của đề đó vẫn kín', () => {
    expect(takeClips(queue, [{ examId: 'cam11-t2-Listening-p2' }], 9, '', 21).filter((c) => c.pack.id === 'cam11').map((c) => c.track.title)).toEqual(['Test2_Part2']);
  });
});
