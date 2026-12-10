export type SrsType = 'vocab' | 'phrasal' | 'grammar';

export interface SrsItem {
  id: string;
  type: SrsType;
  front: string;
  back: string;
  example?: string;
  structureNote?: string;
  stepIndex: number; // 0->1d, 1->3d, 2->7d, 3->14d, 4->30d, 5->Mastered
  nextReviewDate: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface TranslationEntry {
  normalizedKey: string;
  originalText: string;
  translation: string;
  structureAnalysis: string;
  vocabNotes: string;
  createdAt: string;
}

export type ErrorSkill = 'Reading' | 'Listening';

export interface ErrorLogItem {
  id: string;
  skill: ErrorSkill;
  errorType: string;
  source: string;
  note: string;
  fixStrategy: string;
  createdAt: string;
}

export type PomodoroMode = '25-5-25-5-25' | '45-5-40';

export interface PomodoroSessionLog {
  id: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  mode: PomodoroMode;
  stage: number;
}

export interface StudyProgress {
  currentStage: number; // 1 | 2 | 3 | 4
  currentLessonDay: number; // 1..280 (tự động giữ nguyên nếu chưa học xong)
  startDate: string; // YYYY-MM-DD
  completedDays: string[]; // YYYY-MM-DD[]
  completedDocs: string[]; // DriveResource.id[]
  pomodoroSessions: PomodoroSessionLog[];
  totalMinutes: number;
  updatedAt: string;
}

export interface UserSettings {
  geminiApiKey: string;
  geminiModel: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  syncCode: string;
  darkMode: boolean;
  studyReminderTime: string; // e.g., "20:00"
}

export type IeltsSkill = 'Grammar' | 'Vocab' | 'Listening' | 'Reading' | 'Writing' | 'Speaking';

export interface DriveResource {
  id: string;
  folder: string;
  name: string;
  mimeType: string;
  viewUrl: string;
  previewUrl: string;
  stage: 1 | 2 | 3 | 4;
  skill: IeltsSkill;
  category: 'Input' | 'Output';
}

export interface GrammarFormula {
  id: string;
  title: string;
  category: string;
  formula: string;
  logicExplanation: string;
  example: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface VocabEntry {
  id: string;
  word: string;
  type: 'vocab' | 'phrasal';
  group: string; // Topic or Root Verb (take, put, get...)
  meaning: string;
  example: string;
  ipa?: string;
}

export interface SimonIdea {
  id: number;
  topic: string;
  causes: string[];
  effects: string[];
  solutions: string[];
  keyVocab: string[];
}
