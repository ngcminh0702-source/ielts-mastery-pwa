// Duyệt đủ 252 ngày: việc nào cũng phải có tên cụ thể, cách làm, số phút, và chỗ để mở.
// Có gói thật trong local-packs/out thì thử với gói thật, không có thì chỉ thử trường hợp chưa nhập gói.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import bank from '../src/data/outputBank.json';
import extra from '../src/data/voaListen.json';
import { bookOfWeek, lessonName, WEEK_GOALS } from '../src/data/weekGuide';
import { planDays, type DayPlan, type PlanContext } from '../src/services/dayPlan';
import { isReserved } from '../src/services/examTypes';
import { clipTest, trackName } from '../src/services/listening';
import { getSession } from '../src/services/lessonStore';
import { readZipBlob, readZipEntries } from '../src/services/zipReader';
import { getDayKind } from '../src/services/weekPlan';

vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined });
const DIR = 'local-packs/out';
const manifests: any[] = [];
const ctx = (packs: any[]): PlanContext => ({
  currentLesson: 1, minutes: 60, autoMinutes: true, srsItems: [], history: [], clipProgress: {}, bank: bank as any, extra: extra as any, extraState: { done: {}, days: {} }, deckLeft: 2594,
  packs: packs.filter((m) => m.format === 'ielts-listening-pack'), exams: packs.filter((m) => m.format === 'ielts-exam-pack'),
});
beforeAll(async () => {
  if (!fs.existsSync(DIR)) return;
  for (const f of fs.readdirSync(DIR).filter((x) => /^(basic|cam|de-cam).*\.ieltspack$/.test(x))) {
    const b = new Blob([fs.readFileSync(`${DIR}/${f}`)]);
    const e = (await readZipEntries(b)).find((x) => x.name === 'manifest.json')!;
    manifests.push(JSON.parse(await (await readZipBlob(b, e, 'application/json')).text()));
  }
}, 60000);

const GENERIC = /^(Từ vựng|Luyện nghe|Làm một đề|Viết|Nói|Bài học|Luyện dạng yếu|Thi thử (Nghe|Đọc|Nói))$/;
function common(days: DayPlan[]) {
  expect(days).toHaveLength(252);
  for (const d of days) {
    if (d.kind === 'rest') { expect(d.tasks).toHaveLength(0); continue; }
    expect(d.tasks.length).toBeGreaterThan(0);
    expect(d.extra, `ngày ${d.lesson}`).toBeTruthy();
    for (const t of d.tasks) {
      expect(t.title.trim(), `ngày ${d.lesson} ${t.id}`).not.toMatch(GENERIC);
      expect(t.title).not.toMatch(/undefined|null|NaN|~|câu\)/);
      expect(t.how, `ngày ${d.lesson} ${t.id}`).toBeTruthy();
      expect(t.minutes).toBeGreaterThan(0);
    }
    if (d.kind === 'drill') { expect(lessonName(d.lesson), `ngày ${d.lesson}`).toBeTruthy(); expect(getSession(d.lesson, d.minutes).core.length).toBeGreaterThan(7); }
  }
}
describe('kế hoạch 252 ngày', () => {
  it('cụm từ: học hết 600 cụm và từ ghép trong tuần 1 đến 32, tuần 1 đến 4 mỗi ngày tối đa 2, sau đó tối đa 4', () => {
    const n = planDays(ctx([]), 1, 252).map((d) => [Math.ceil(d.lesson / 7), Number(/(\d+) phrases?/.exec(d.tasks[0]?.title ?? '')?.[1] ?? 0)]);
    expect(n.reduce((a, [, x]) => a + x, 0)).toBe(600);
    for (const [w, x] of n) { expect(x).toBeLessThanOrEqual(w < 5 ? 2 : 4); if (x) expect(w).toBeLessThan(33); }
  });
  it('chưa nhập gói nào: vẫn đủ tên, việc cần gói thì chỉ chỗ nhập', () => {
    const days = planDays(ctx([]), 1, 252);
    for (const d of days) for (const t of d.tasks) if (t.id === 'listen' || t.id === 'focus') expect(t.blocked).toBe(true);
    expect(days.filter((d) => d.kind !== 'rest')).toHaveLength(216);
  });
  it('có đủ gói thật: không việc nào chung chung hay mở vào chỗ trống', ({ skip }) => {
    if (manifests.length < 20) return skip();
    const days = planDays(ctx(manifests), 1, 252);
    common(days);
    const heard = new Set<string>();
    const clipsSeen = new Set<string>();
    const tests = new Set<string>();
    for (const d of days) {
      for (const t of d.tasks) {
        if (t.id === 'listen') expect(d.clips.length, `ngày ${d.lesson} hết đoạn nghe`).toBeGreaterThan(0);
        if (t.id === 'focus') expect(d.focus, `ngày ${d.lesson} hết đề luyện`).toBeTruthy();
      }
      if (d.kind === 'exam' && !d.tasks.some((t) => /Mock Writing test/.test(t.title))) expect(d.target, `ngày ${d.lesson} hết đề`).toBeTruthy();
      for (const c of d.clips) { expect(clipsSeen.has(c.key)).toBe(false); clipsSeen.add(c.key); const x = clipTest(c); const p = /part (\d)/.exec(trackName(c.track.title))?.[1]; if (x) expect(heard.has(x) || heard.has(`${x}-p${p}`), `${d.lesson}: ${c.key} lộ đề`).toBe(true); }
      for (const t of [d.target, d.focus]) if (t) {
        const id = `${t.testId}-${t.skill}-${t.scope}`; expect(tests.has(id), `${d.lesson} lặp ${id}`).toBe(false); tests.add(id);
        if (isReserved(t.packId)) expect(t.purpose).toBe('mock');
        if (t.skill === 'Listening') heard.add(t.scope ? `${t.testId}-p${t.scope}` : t.testId);
      }
    }
    for (const n of [1, 57, 113, 114, 162, 225, 227]) console.log(n, days[n - 1].tasks.map((t) => `${t.minutes}' ${t.title} | ${t.detail} | ${t.how}`).join('\n    '));
  });
  it('36 tuần đều có mục tiêu, sách tuần 9 đến 34', () => {
    expect(WEEK_GOALS).toHaveLength(36);
    expect(Array.from({ length: 26 }, (_, i) => bookOfWeek(i + 9)).every(Boolean)).toBe(true);
    for (let n = 1; n <= 252; n++) if (getDayKind(n) === 'drill') expect(lessonName(n)).toBeTruthy();
  });
});
