export interface MonthlyGrammarRule {
  title: string;
  formula: string;
  explanationVi: string;
  exampleEn: string;
  exampleVi: string;
}

export interface MonthlyVocabItem {
  term: string;
  ipa?: string;
  meaningVi: string;
  paraphrase?: string;
  exampleEn: string;
  topic: string;
}

export interface MonthlySkillTactic {
  skill: 'Listening' | 'Reading' | 'Writing' | 'Speaking';
  title: string;
  stepsVi: string[];
  trapVi: string;
}

export interface MonthlyHandbookEntry {
  month: number; // 1..9
  stage: 1 | 2 | 3 | 4;
  weeksLabel: string;
  targetBand: string;
  title: string;
  summaryVi: string;
  driveKeywords: string[]; // used to auto-match books in tai-lieu-drive.csv
  grammarRules: MonthlyGrammarRule[];
  vocabBank: MonthlyVocabItem[];
  skillTactics: MonthlySkillTactic[];
}

import { MONTHS_1_TO_3_HANDBOOK } from './months1to3';
import { MONTHS_4_TO_6_HANDBOOK } from './months4to6';
import { MONTHS_7_TO_9_HANDBOOK } from './months7to9';

export const MONTHLY_HANDBOOK: MonthlyHandbookEntry[] = [
  ...MONTHS_1_TO_3_HANDBOOK,
  ...MONTHS_4_TO_6_HANDBOOK,
  ...MONTHS_7_TO_9_HANDBOOK,
];
