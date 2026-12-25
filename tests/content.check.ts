import { describe, expect, it } from 'vitest';
import { DUOLINGO_LESSONS } from '../src/data/duolingoPath';
import { exerciseSignature, isFillerExercise, leakedAnswer, optionOrder } from '../src/services/exercise';
import { getSession } from '../src/services/lessonStore';
import { coreSize } from '../src/services/today';
import { FINAL_WEEKS_FROM, getDayKind, STUDY_MINUTES, weekOf } from '../src/services/weekPlan';
import { INTENTIONAL_BASE_FORMS } from './content.allowlist';

const weeks = Array.from({ length: 36 }, (_, i) => DUOLINGO_LESSONS.filter((l) => weekOf(l.lessonNumber) === i + 1));
const all = DUOLINGO_LESSONS.flatMap((l) =>
  l.sections.flatMap((s) => s.exercises.map((ex) => ({ ex, at: `Bài ${l.lessonNumber} ${s.id}` })))
);

describe('nội dung 252 bài', () => {
  it('câu soạn thêm tuần 17 đến 36 có đủ và không trùng câu nào', () => {
    const plus = DUOLINGO_LESSONS.filter((l) => weekOf(l.lessonNumber) >= 17).flatMap((l) => l.sections.filter((s) => s.id.startsWith('plus-')).flatMap((s) => s.exercises));
    expect(plus.length).toBe(60 * 22);
    const sigs = plus.map(exerciseSignature);
    expect(sigs.filter((s, i) => sigs.indexOf(s) !== i)).toEqual([]);
  });

  it('đáp án đúng luôn nằm trong danh sách lựa chọn', () => {
    const bad = all.filter(({ ex }) => ex.options && !(ex.correctIndex! >= 0 && ex.correctIndex! < ex.options.length));
    expect(bad.map((b) => b.at)).toEqual([]);
  });

  it('không có hai lựa chọn giống hệt nhau', () => {
    const bad = all.filter(({ ex }) => ex.options && !isFillerExercise(ex) && new Set(ex.options.map((o) => o.trim())).size < ex.options.length);
    expect([...new Set(bad.map((b) => `${b.at}: ${b.ex.prompt} ${JSON.stringify(b.ex.options)}`))]).toEqual([]);
  });

  it('không in sẵn đáp án trong ngoặc', () => {
    const bad = all
      .filter(({ ex }) => leakedAnswer(ex) && !INTENTIONAL_BASE_FORMS.has(ex.sentenceWithBlank ?? ''))
      .map(({ ex }) => ex.sentenceWithBlank ?? ex.prompt);
    const unique = [...new Set(bad)];
    console.log(`Câu lộ đáp án: ${unique.length}`);
    expect(unique).toEqual([]);
  });

  for (const minutes of STUDY_MINUTES) {
    it(`buổi ${minutes} phút: phần chính không lặp câu trong tuần và đủ câu`, () => {
      const problems: string[] = [];
      weeks.forEach((lessons, i) => {
        const sigs: string[] = [];
        for (const l of lessons) {
          const core = getSession(l.lessonNumber, minutes).core;
          if (getDayKind(l.lessonNumber) !== 'drill') continue;
          if (core.length < Math.min(12, coreSize(l.lessonNumber, minutes))) problems.push(`Bài ${l.lessonNumber} chỉ có ${core.length} câu`);
          core.forEach((c) => sigs.push(exerciseSignature(l.sections[c.secIdx].exercises[c.exIdx])));
        }
        if (new Set(sigs).size !== sigs.length) problems.push(`Tuần ${i + 1} lặp ${sigs.length - new Set(sigs).size} câu`);
      });
      expect(problems).toEqual([]);
    });
  }

  it('tuần 33 đến 36 không lặp câu giữa các tuần', () => {
    for (const minutes of STUDY_MINUTES) {
      const sigs = weeks.slice(FINAL_WEEKS_FROM - 1).flat().flatMap((l) => getSession(l.lessonNumber, minutes).core.map((c) => exerciseSignature(l.sections[c.secIdx].exercises[c.exIdx])));
      expect(sigs.length - new Set(sigs).size, `${minutes} phút`).toBe(0);
    }
  });

  it('đáp án đúng rải đều các ô sau khi đảo', () => {
    const pos: Record<number, number> = {};
    let n = 0;
    weeks.forEach((lessons) => {
      for (const l of lessons)
        for (const c of getSession(l.lessonNumber, 60).core) {
          const ex = l.sections[c.secIdx].exercises[c.exIdx];
          if (!ex.options || ex.options.length < 3) continue;
          const shown = optionOrder(ex, String(l.lessonNumber)).indexOf(ex.correctIndex!);
          pos[shown] = (pos[shown] ?? 0) + 1;
          n++;
        }
    });
    console.log('Vị trí đáp án đúng:', Object.entries(pos).map(([k, v]) => `ô ${+k + 1}: ${Math.round((v / n) * 100)}%`).join(', '));
    expect(Math.max(...Object.values(pos)) / n).toBeLessThan(0.42);
  });
});
