import { DuolingoLessonNode } from './duolingoPath';
import { fill, mcq, order, listenMcq, listenFill } from './week1Helpers';

export interface RichDaySpec {
  lessonNumber: number;
  stage?: 1 | 2 | 3 | 4;
  unitTitle: string;
  subtitle: string;
  sourceBook: string;
  idPrefix: string;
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
  readingTip: string;
  readingTitle: string;
  readingParagraphs: string[];
  readingMcqs: [string, string[], number, string][];
  readingFills: [string, string[], string][];
  readingOrders: [string, string][];
  swTip: string;
  writingPrompt: string;
  swOrders: [string, string][];
  swFills: [string, string[], string][];
  swMcqs: [string, string[], number, string][];
}

export function buildRichLesson(spec: RichDaySpec): DuolingoLessonNode {
  return {
    lessonNumber: spec.lessonNumber,
    stage: spec.stage ?? 2,
    unitTitle: spec.unitTitle,
    title: `LESSON ${spec.lessonNumber}: ${spec.subtitle} (~100 câu)`,
    sourceBook: spec.sourceBook,
    sections: [
      {
        id: `${spec.idPrefix}-g`,
        sectionLabel: 'SECTION 01: GRAMMAR (30 câu)',
        skill: 'Grammar',
        logicTips: [spec.grammarTip],
        exercises: [
          ...spec.grammarFills.map(([s, a, e]) => fill(s, a, e)),
          ...spec.grammarMcqs.map(([q, o, c, e]) => mcq(q, o, c, e)),
          ...spec.grammarOrders.map(([s, e]) => order(s, e)),
        ],
      },
      {
        id: `${spec.idPrefix}-v`,
        sectionLabel: 'SECTION 02: VOCABULARY (20 câu)',
        skill: 'Vocab',
        logicTips: [spec.vocabTip],
        exercises: [
          ...spec.vocabBank.slice(0, 10).map(([w, def, d1, d2]) =>
            mcq(`What does "${w}" mean?`, [d1, def, d2, 'None of these'], 1, `${w} = ${def}.`)
          ),
          ...spec.vocabBank.slice(0, 8).map(([w, def]) =>
            fill(`Write the academic word meaning "${def}": ___`, [w], `${w} = ${def}.`)
          ),
          ...spec.vocabOrders.map(([s, e]) => order(s, e)),
        ],
      },
      {
        id: `${spec.idPrefix}-l`,
        sectionLabel: 'SECTION 03: LISTENING (20 câu)',
        skill: 'Listening',
        logicTips: [spec.listenTip],
        exercises: [
          ...spec.listenMcqs.map(([q, audio, o, c, e]) => listenMcq(q, audio, o, c, e)),
          ...spec.listenFills.map(([audio, sentence, ans, e]) =>
            listenFill('Listen and fill in the blank:', audio, sentence, ans, e)
          ),
        ],
      },
      {
        id: `${spec.idPrefix}-r`,
        sectionLabel: 'SECTION 04: READING (20 câu)',
        skill: 'Reading',
        logicTips: [spec.readingTip],
        readingPassage: {
          title: spec.readingTitle,
          paragraphs: spec.readingParagraphs,
        },
        exercises: [
          ...spec.readingMcqs.map(([q, o, c, e]) => mcq(q, o, c, e)),
          ...spec.readingFills.map(([s, a, e]) => fill(s, a, e)),
          ...spec.readingOrders.map(([s, e]) => order(s, e)),
        ],
      },
      {
        id: `${spec.idPrefix}-sw`,
        sectionLabel: 'SECTION 05: SPEAKING & WRITING (10 câu)',
        skill: 'Speaking',
        logicTips: [spec.swTip],
        writingPrompt: spec.writingPrompt,
        exercises: [
          ...spec.swOrders.map(([s, e]) => order(s, e)),
          ...spec.swFills.map(([s, a, e]) => fill(s, a, e)),
          ...spec.swMcqs.map(([q, o, c, e]) => mcq(q, o, c, e)),
        ],
      },
    ],
  };
}
