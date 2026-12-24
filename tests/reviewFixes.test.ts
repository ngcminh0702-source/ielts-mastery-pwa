import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ExamAttempt, StudyProgress } from '../src/types';
import { parseMark } from '../src/services/aiMark';
import { fullExam } from '../src/services/examTypes';
import { mockResults } from '../src/services/mocks';
import { saveEssay, saveOutput, unfinishedEssay } from '../src/services/outputTasks';
import type { ExamPack } from '../src/services/packTypes';
import { scorePlacement } from '../src/services/placement';
import { markTask, readLog, resetTodayLesson, addToLog } from '../src/services/studyLog';
import { mergeProgress } from '../src/services/syncMerge';
import { getTodayISO } from '../src/services/srs';
import { lessonForToday, planDay } from '../src/services/today';

const attempt = (o: Partial<ExamAttempt>): ExamAttempt => ({ id: Math.random().toString(), date: '2026-12-01', examTitle: '', tier: 4, skill: 'Reading', estimatedBand: 5, durationMinutes: 60, createdAt: '2026-12-01T00:00:00Z', ...o });
const part = (n: number, from: number, to: number) => ({ part: n, skill: 'Reading' as const, from, to, pages: [] });
const pack = (id: string): ExamPack => ({ id, title: id, tests: [1, 2].map((t) => ({ id: `${id}-t${t}`, title: `Test ${t}`, parts: [part(1, 1, 13), part(2, 14, 26), part(3, 27, 40)], answers: { Listening: {}, Reading: {} } })) }) as unknown as ExamPack;
const progress = (day: number, updatedAt: string, resetAt?: string): StudyProgress => ({ currentStage: 1, currentLessonDay: day, startDate: '2026-10-01', completedDays: [], completedDocs: [], pomodoroSessions: [], totalMinutes: 0, updatedAt, ...(resetAt ? { resetAt } : {}) });

const store = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
beforeEach(() => store.clear());

describe('các lỗi tìm được khi soát code', () => {
  it('ngày thi thử thiếu Cam 19 thì đưa cả đề, ưu tiên đề chưa đụng tới', () => {
    const exams = [pack('de-cam12'), pack('de-cam19')];
    expect(fullExam(exams, [{ examId: 'de-cam12-t1-Reading-p1' }], 'Reading')).toMatchObject({ testId: 'de-cam12-t2', scope: 0 });
    expect(fullExam(exams, [{ examId: 'de-cam12-t1-Reading-p1' }, { examId: 'de-cam12-t2-Reading' }], 'Reading')).toMatchObject({ testId: 'de-cam12-t1', scope: 0 });
    expect(fullExam([pack('de-cam19')], [], 'Reading')).toBeNull();
  });
  it('đề thay thế vẫn lên bảng thi thử, và bài cũ thiếu giờ tạo không làm hỏng trang', () => {
    const w20 = (h: ExamAttempt[]) => mockResults(h).find((r) => r.week === 20)!.bands.Reading;
    expect(w20([attempt({ examId: 'de-cam12-t2-Reading', mockWeek: 20, estimatedBand: 6 })])).toBe(6);
    expect(w20([attempt({ examId: 'cam19-t1-Reading', mockWeek: 24 })])).toBeUndefined();
    const old = (band: number, date: string) => attempt({ examId: 'cam19-t1-Reading', estimatedBand: band, date, createdAt: undefined as unknown as string });
    expect(w20([old(6, '2026-12-05'), old(4, '2026-12-01')])).toBe(4);
  });
  it('AI trả thiếu tiêu chí thì không lấy một tiêu chí làm band cả bài', () => {
    expect(parseMark('{"overall":5.5,"criteria":[{"name":"Grammar","band":8}]}').overall).toBe(5.5);
    expect(() => parseMark('{"criteria":[{"name":"Grammar","band":8}]}')).toThrow();
  });
  it('bỏ qua hết câu nghe thì coi là chưa đo', () => {
    const r = scorePlacement([], { startedAt: '', answers: {}, heard: {}, dictation: [{ packId: 'a', trackId: 'b', sentence: 0 }] }, 2594);
    expect(r.listenPct).toBeNull();
  });
  it('đổi tuần thì hôm nay sang bài mới, số liệu đã học vẫn còn', () => {
    markTask('lesson', 1); markTask('vocab'); addToLog({ answered: 12 });
    resetTodayLesson();
    const day = readLog()[getTodayISO()];
    expect(lessonForToday(57, day)).toBe(57);
    expect(day.tasks).toEqual({ vocab: true });
    expect(day.answered).toBe(12);
  });
  it('lùi tuần rồi đồng bộ thì không bị kéo về chỗ cũ', () => {
    const remote = progress(100, '2026-12-20T00:00:00Z');
    expect(mergeProgress(progress(29, '2026-12-21T00:00:00Z', '2026-12-21T00:00:00Z'), remote).currentLessonDay).toBe(29);
    expect(mergeProgress(progress(29, '2026-12-21T00:00:00Z'), remote).currentLessonDay).toBe(100);
    expect(mergeProgress(progress(29, '2026-12-19T00:00:00Z', '2026-12-19T00:00:00Z'), remote).currentLessonDay).toBe(100);
  });
  it('ngày làm đề đủ chỗ cho đúng đề được giao', () => {
    const reading = 16 * 7 + 4, listening = 16 * 7 + 2;
    expect(planDay(reading, 30).lesson).toBeGreaterThanOrEqual(20);
    expect(planDay(reading, 90).lesson).toBe(60);
    expect(planDay(listening, 60).lesson).toBe(35);
    for (const m of [30, 60, 90, 120] as const) for (const n of [reading, listening]) expect(Object.values(planDay(n, m)).reduce((a, b) => a + b, 0)).toBe(m);
  });
  it('bài viết dở hôm trước vẫn tìm lại được, lưu rồi thì thôi', () => {
    expect(unfinishedEssay(4)).toBeNull();
    saveEssay('w1a', { texts: ['Hello there'], sec: 5 });
    expect(unfinishedEssay(4)).toBe(2);
    expect(unfinishedEssay(2)).toBeNull();
    saveOutput({ id: 'w1a', date: '2026-12-01', skill: 'Writing', title: 'x' });
    expect(unfinishedEssay(4)).toBeNull();
  });
});
