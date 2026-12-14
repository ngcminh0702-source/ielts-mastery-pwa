import { DuolingoLessonNode } from './duolingoPath';
import { buildRichLesson } from './month4Builder';

export interface WeekDayContent {
  subtitle: string;
  readingTitle: string;
  readingParagraphs: string[];
  readingMcqs: [string, string[], number, string][];
  readingFills: [string, string[], string][];
  writingPrompt: string;
  swOrders: [string, string][];
}

export interface WeekConfig {
  weekNumber: number;
  startLesson: number;
  stage: 1 | 2 | 3 | 4;
  unitTitle: string;
  sourceBook: string;
  grammarTip: string;
  grammarFills: [string, string[], string][];
  grammarMcqs: [string, string[], number, string][];
  grammarOrders: [string, string][];
  vocabTip: string;
  vocabBank: [string, string, string, string][];
  vocabOrders: [string, string][];
  listenTip: string;
  listenMcqs: [string, string, string[], number, string][];
  listenFills: [string, string, string[], string][];
  swTip: string;
  swFills: [string, string[], string][];
  swMcqs: [string, string[], number, string][];
  days: [
    WeekDayContent,
    WeekDayContent,
    WeekDayContent,
    WeekDayContent,
    WeekDayContent,
    WeekDayContent,
    WeekDayContent
  ];
}

export function buildWeekLessons(cfg: WeekConfig): DuolingoLessonNode[] {
  return cfg.days.map((day, idx) => {
    const lessonNumber = cfg.startLesson + idx;
    const idPrefix = `w${cfg.weekNumber}-d${idx + 1}`;
    const rot = <T,>(arr: T[], shift: number): T[] => {
      if (arr.length === 0) return arr;
      const k = shift % arr.length;
      return [...arr.slice(k), ...arr.slice(0, k)];
    };

    return buildRichLesson({
      lessonNumber,
      stage: cfg.stage,
      unitTitle: cfg.unitTitle,
      subtitle: day.subtitle,
      sourceBook: cfg.sourceBook,
      idPrefix,
      grammarTip: cfg.grammarTip,
      grammarFills: rot(cfg.grammarFills, idx * 2),
      grammarMcqs: rot(cfg.grammarMcqs, idx),
      grammarOrders: rot(cfg.grammarOrders, idx),
      vocabTip: cfg.vocabTip,
      vocabBank: rot(cfg.vocabBank, idx),
      vocabOrders: cfg.vocabOrders,
      listenTip: cfg.listenTip,
      listenMcqs: rot(cfg.listenMcqs, idx),
      listenFills: rot(cfg.listenFills, idx),
      readingTip: `IELTS Reading — ${day.readingTitle}: Áp dụng Skimming, Scanning, Paraphrase 2 lớp & T/F/NG.`,
      readingTitle: day.readingTitle,
      readingParagraphs: day.readingParagraphs,
      readingMcqs: day.readingMcqs,
      readingFills: day.readingFills,
      readingOrders: day.swOrders,
      swTip: cfg.swTip,
      writingPrompt: day.writingPrompt,
      swOrders: day.swOrders,
      swFills: cfg.swFills,
      swMcqs: cfg.swMcqs,
    });
  });
}
