import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DUOLINGO_LESSONS, getResolvedTheoryCard } from '../src/data/duolingoPath';
import { getAllExamCatalog, loadExamPaperById } from '../src/data/examBank';
import { MONTHLY_HANDBOOK } from '../src/data/monthlyLibrary';
import outputs from '../src/data/outputBank.json';
import voa from '../src/data/voaListen.json';
import { STAGE_BOOKS } from '../src/data/studyResources';
import { en, enOptions, VI } from '../src/services/en';
import { cleanTitle } from '../src/services/lessonStore';

const left = (xs: (string | undefined)[]) => [...new Set(xs.filter((s): s is string => !!s && VI.test(en(s))).map((s) => `${s} => ${en(s)}`))];

describe('phần hiển thị là tiếng Anh', () => {
  const secs = DUOLINGO_LESSONS.flatMap((l) => l.sections);
  it('câu lệnh, đề viết, tên bài', () => {
    expect(left(secs.flatMap((s) => [...s.exercises.map((e) => e.prompt), s.writingPrompt]))).toEqual([]);
    expect(left(DUOLINGO_LESSONS.map(cleanTitle))).toEqual([]);
  });
  it('lựa chọn: chỉ câu hỏi nghĩa của từ mới để tiếng Việt', () => {
    const keeps = secs.flatMap((s) => s.exercises).filter((e) => e.options && enOptions(e.options).some((o) => VI.test(o)));
    const notMeaning = keeps.filter((e) => !/mean|" is:|" are:|Vietnamese|translat|commuter|pollution where|"(desalination|landfill|diabetes|engagement|examiner|insomnia|burnout)"/i.test(en(e.prompt)));
    expect([...new Set(notMeaning.map((e) => `${en(e.prompt)} ${JSON.stringify(e.options)}`))]).toEqual([]);
  });
  it('tiêu đề thẻ lý thuyết', () => {
    const cards = DUOLINGO_LESSONS.flatMap((l) => l.sections.map((s) => getResolvedTheoryCard(s, l)));
    expect(cards.length).toBeGreaterThan(200);
    expect(left(cards.flatMap((c) => [c.title, ...(c.formulas ?? []).map((f) => f.label)]))).toEqual([]);
  });
  it('đề luyện, bài viết, bài nói, nghe thêm, cẩm nang, sách', async () => {
    const catalog = getAllExamCatalog();
    expect(left(catalog.flatMap((e) => [e.title, e.topic]))).toEqual([]);
    const texts: string[] = [];
    for (const c of catalog) {
      const p = await loadExamPaperById(c.id);
      for (const x of p?.listening ?? []) texts.push(x.title, x.instruction, ...x.questions.flatMap((q) => [q.prompt, ...(q.options ?? [])]));
      for (const x of p?.reading ?? []) texts.push(x.title, x.subtitle ?? '', ...x.questions.flatMap((q) => [q.prompt, ...(q.options ?? [])]));
      for (const x of p?.writing ?? []) texts.push(x.title, x.prompt, x.chartSummary ?? '');
    }
    expect(left(texts)).toEqual([]);
    expect(left([...outputs.writing, ...outputs.speaking].map((t) => t.topic))).toEqual([]);
    expect(left(Object.values(voa.items as unknown as Record<string, { vi: string }>).map((i) => i.vi))).toEqual([]);
    expect(left(MONTHLY_HANDBOOK.flatMap((m) => [m.title, ...m.grammarRules.map((g) => g.title), ...m.skillTactics.map((t) => t.title)]))).toEqual([]);
    expect(VI.test(JSON.stringify(STAGE_BOOKS))).toBe(false);
  });
  it('màn học và lịch học không còn chữ tiếng Việt trong code', () => {
    // Các file còn lại có lời chỉ dẫn nhập liệu, cảnh báo mất dữ liệu hoặc nhãn lưu kiểu cũ nên không xét.
    const files = ['components/TodayView', 'components/WeekPlan', 'components/RoadmapView', 'components/ProgressView', 'components/BandChart', 'components/exam/ExamShell', 'components/lesson/ExercisePanel', 'components/lesson/SessionPlayer', 'components/lesson/TheoryPanel', 'components/listening/SoundSession', 'components/output/MarkPanels', 'components/output/OutputLauncher', 'components/output/TaskFigure', 'components/ui/index', 'components/vocab/RecallCard']
      .map((f) => `${f}.tsx`).concat(readdirSync('src/services').filter((f) => ['dayPlan.ts', 'extraListen.ts', 'examTypes.ts', 'outputTasks.ts', 'weekPlan.ts', 'placement.ts', 'srs.ts', 'soundLessons.ts', 'icsExport.ts'].includes(f)).map((f) => `services/${f}`), 'data/weekGuide.ts');
    const bad = files.flatMap((f) => readFileSync(join('src', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').split(/\r?\n/).filter((l) => VI.test(l.replace(/(^|\s)\/\/.*$/, ''))).map((l) => `${f}: ${l.trim().slice(0, 140)}`));
    expect(bad).toEqual([]);
  });
  it('không sót nhãn tiếng Việt viết không dấu', () => {
    const skip = /GuidedSession|DailyPractice|Workspace|GrammarVocab|IdeaError/;
    const files = (readdirSync('src/components', { recursive: true }) as string[]).filter((f) => f.endsWith('.tsx') && !skip.test(f));
    const bad = files.flatMap((f) => readFileSync(join('src/components', f), 'utf8').split(/\r?\n/).filter((l) => /(label="|>|[`'"])\s?(Nghe|Xem|Xong|Sang|Quên|Xóa|CN|T7)\b(?! nhầm)/.test(l.replace(/window\.confirm\([^)]*\)/g, ''))).map((l) => `${f}: ${l.trim().slice(0, 120)}`));
    expect(bad).toEqual([]);
  });
  it('tên lưu từ bản cũ vẫn hiện ra tiếng Anh', () => {
    expect([en('Viết: Thói quen buổi sáng'), en('Thi thử tuần 20, Viết'), en('Cụm tuần 5'), en('Trả lời "a", đúng là "b"'), en('Cambridge IELTS 11 Test 1 Nghe, phần 2')].filter((x) => VI.test(x) || /Nghe/.test(x))).toEqual([]);
  });
});
