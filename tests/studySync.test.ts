import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mergeStudy, syncStudy } from '../src/services/studySync';
import { daysOff, emptyDay, LOG_KEY, readLog, setBusy, type StudyDay } from '../src/services/studyLog';
import { readEssay, saveEssay } from '../src/services/outputTasks';
import { getTodayISO } from '../src/services/srs';

function device() {
  const m = new Map<string, string>();
  return { m, ls: { get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } } };
}
const use = (d: ReturnType<typeof device>) => vi.stubGlobal('localStorage', d.ls);
/** Supabase giả: một bảng trong bộ nhớ. */
function cloud(fail?: { code: string }) {
  const rows = new Map<string, any>();
  let writes = 0;
  return { rows, writes: () => writes, client: { from: (t: string) => { expect(t).toBe('study_store'); return {
    select: () => ({ eq: async (_: string, code: string) => (fail ? { data: null, error: fail } : { data: [...rows.values()].filter((r) => r.sync_code === code), error: null }) }),
    upsert: async (list: any[]) => { writes += list.length; for (const r of list) rows.set(`${r.sync_code}|${r.key}`, r); return { error: null }; },
  }; } } as any };
}
const day = (o: Partial<StudyDay>): StudyDay => ({ ...emptyDay(), ...o });
beforeEach(() => use(device()));

describe('đồng bộ bài viết và nhật ký', () => {
  it('học trên hai máy rồi đồng bộ qua lại: hai máy giống nhau, không cộng dồn, không mất gì', async () => {
    const a = device(), b = device(), c = cloud();
    a.m.set(LOG_KEY, JSON.stringify({ '2026-12-20': day({ clips: 3, lessons: [1], tasks: { lesson: true } }), '2026-12-21': day({ wordsNew: 12 }) }));
    a.m.set('ielts_v2_write_w5a', JSON.stringify({ texts: ['bài của máy A'], sec: 60, at: '2026-12-21T10:00' }));
    a.m.set('ielts_v2_extra', JSON.stringify({ done: { x: { date: '2026-12-20', at: '2026-12-20T1', feel: 1 } }, days: { 1: 'x' } }));
    a.m.set('ielts_mastery_settings_v1', '{"geminiKey":"bí mật"}');
    b.m.set(LOG_KEY, JSON.stringify({ '2026-12-20': day({ clips: 1, wordsReviewed: 9, tasks: { vocab: true } }), '2026-12-22': day({ wordsNew: 5 }) }));
    b.m.set('ielts_v2_write_w5a', JSON.stringify({ texts: ['bài sửa sau ở máy B'], sec: 90, at: '2026-12-22T10:00' }));
    b.m.set('ielts_v2_write_w5b', JSON.stringify({ texts: ['bài khác'], sec: 5 }));
    b.m.set('ielts_v2_extra', JSON.stringify({ done: { y: { date: '2026-12-22', at: '2026-12-22T1', feel: 2 } }, days: { 2: 'y' } }));
    for (const d of [a, b, a, b]) { use(d); expect(await syncStudy(c.client, 'm')).toBe('ok'); }
    for (const k of [LOG_KEY, 'ielts_v2_write_w5a', 'ielts_v2_write_w5b', 'ielts_v2_extra']) expect(JSON.parse(a.m.get(k)!), k).toEqual(JSON.parse(b.m.get(k)!));
    const log = JSON.parse(a.m.get(LOG_KEY)!);
    expect(log['2026-12-20']).toMatchObject({ clips: 3, wordsReviewed: 9, lessons: [1], tasks: { lesson: true, vocab: true } });
    expect(Object.keys(log)).toHaveLength(3);
    expect(JSON.parse(a.m.get('ielts_v2_write_w5a')!).texts).toEqual(['bài sửa sau ở máy B']);
    expect(Object.keys(JSON.parse(a.m.get('ielts_v2_extra')!).done)).toEqual(expect.arrayContaining(['x', 'y']));
    expect([...c.rows.values()].some((r) => r.value.includes('bí mật'))).toBe(false);
    const before = c.writes();
    use(a); await syncStudy(c.client, 'm');
    expect(c.writes()).toBe(before);
  });
  it('mã đồng bộ khác thì không thấy dữ liệu của nhau', async () => {
    const c = cloud(), a = device(), b = device();
    a.m.set('ielts_v2_write_w5a', '{"texts":["A"],"sec":1}');
    use(a); await syncStudy(c.client, 'mot'); use(b); await syncStudy(c.client, 'hai');
    expect(b.m.size).toBe(0);
  });
  it('chưa có bảng thì báo, không hỏng gì trên máy; lỗi khác thì ném ra; đổi mã giữa chừng thì bỏ', async () => {
    const a = device(); a.m.set(LOG_KEY, '{}'); use(a);
    expect(await syncStudy(cloud({ code: 'PGRST205' }).client, 'm')).toBe('missing-table');
    await expect(syncStudy(cloud({ code: '500' }).client, 'm')).rejects.toBeTruthy();
    const c = cloud(); await syncStudy(c.client, 'm', () => true); expect(c.writes()).toBe(0);
    expect(a.m.get(LOG_KEY)).toBe('{}');
  });
  it('bản trên mạng hỏng hoặc rỗng không đè bản trên máy', () => {
    const essay = '{"texts":["dài và quan trọng"],"sec":1,"at":"2026-01-01"}';
    for (const bad of ['{hỏng', '"chữ"', '[]', 'null', '{"texts":[""],"at":"2027-01-01"}']) expect(mergeStudy('ielts_v2_write_w5a', essay, bad), bad).toBe(essay);
    for (const bad of ['{hỏng', '[]', '3']) expect(mergeStudy(LOG_KEY, '{"2026-12-20":{}}', bad), bad).toBe('{"2026-12-20":{}}');
  });
  it('đổi bài trong ngày rồi thì việc của bài cũ từ máy kia không sống lại', () => {
    const old = JSON.stringify({ '2026-12-20': day({ lessons: [1], tasks: { lesson: true, vocab: true } }) });
    const fresh = JSON.stringify({ '2026-12-20': day({ resetAt: '2026-12-20T09:00', tasks: { listen: true } }) });
    for (const [x, y] of [[old, fresh], [fresh, old]]) expect(JSON.parse(mergeStudy(LOG_KEY, x, y)!)['2026-12-20']).toMatchObject({ lessons: [], tasks: { vocab: true, listen: true } });
    expect(JSON.parse(mergeStudy(LOG_KEY, fresh, old)!)['2026-12-20'].tasks.lesson).toBeUndefined();
  });
  it('chỉ mở bài viết ra xem thì không thành bản mới hơn', () => {
    localStorage.setItem('ielts_v2_write_w5a', '{"texts":["cũ"],"sec":1,"at":"2026-01-01"}');
    saveEssay('w5a', { texts: ['cũ'], sec: 50 });
    expect(readEssay('w5a')).toEqual({ texts: ['cũ'], sec: 50, at: '2026-01-01' });
    saveEssay('w5a', { texts: ['cũ sửa'], sec: 51 });
    expect(readEssay('w5a')!.at! > '2026-01-01').toBe(true);
  });
});

describe('nghỉ vài ngày và ngày bận', () => {
  it('đếm đúng số ngày nghỉ', () => {
    const log = { '2026-12-20': day({ clips: 1 }), '2026-12-22': day({}) };
    expect(daysOff(log, [], '2026-12-24')).toBe(3);
    expect(daysOff(log, ['2026-12-23'], '2026-12-24')).toBe(0);
    expect(daysOff({}, [], '2026-12-24')).toBe(0);
  });
  it('bấm bận rồi bấm học đủ: phần từ vựng mở lại, trừ khi đã học đủ từ trước', () => {
    const t = () => readLog()[getTodayISO()];
    const mark = (v: boolean) => localStorage.setItem(LOG_KEY, JSON.stringify({ [getTodayISO()]: { ...t(), tasks: { vocab: v } } }));
    setBusy(true); expect(t().busy).toBe('light'); mark(true); setBusy(false);
    expect([t().busy, t().tasks.vocab]).toEqual([undefined, false]);
    mark(true); setBusy(true); expect(t().busy).toBe('full'); setBusy(false);
    expect(t().tasks.vocab).toBe(true);
  });
});
