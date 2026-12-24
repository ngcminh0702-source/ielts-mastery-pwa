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
  /** Câu audio thật nơi gặp từ này, nằm trong gói nghe trên máy. */
  audio?: { packId: string; file: string; start: number; end: number };
  pos?: string;
  /** Lần gần nhất chọn đúng nghĩa mất bao lâu, tính từ khi nghe xong. */
  lastMs?: number;
}

export interface TranslationEntry {
  normalizedKey: string;
  originalText: string;
  translation: string;
  structureAnalysis: string;
  vocabNotes: string;
  createdAt: string;
}

export type ErrorSkill = 'Reading' | 'Listening' | 'Writing' | 'Speaking';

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
  currentLessonDay: number; // 1..252 (36 tuần / 9 tháng, tự động giữ nguyên nếu chưa học xong)
  startDate: string; // YYYY-MM-DD
  completedDays: string[]; // YYYY-MM-DD[]
  completedDocs: string[]; // DriveResource.id[]
  pomodoroSessions: PomodoroSessionLog[];
  totalMinutes: number;
  updatedAt: string;
  /** Lần cuối người học chủ động đổi tuần, để đồng bộ không kéo về chỗ cũ. */
  resetAt?: string;
}

export interface UserSettings {
  geminiApiKey: string;
  geminiModel: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  syncCode: string;
  darkMode: boolean;
  studyReminderTime: string; // e.g., "20:00"
  /** Khi autoMinutes bật, AppContext tính con số này theo tuần đang học. */
  dailyMinutes: 30 | 60 | 90 | 120;
  autoMinutes?: boolean;
  /** Hiện sẵn nghĩa tiếng Việt của câu ví dụ. Mặc định tắt để tập hiểu thẳng tiếng Anh. */
  showVietnamese: boolean;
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

export type ExamTier = 1 | 2 | 3 | 4;
export type ExamSkill = 'Listening' | 'Reading' | 'Writing' | 'Speaking';

export interface ExamAttempt {
  id: string;
  date: string; // YYYY-MM-DD
  examId?: string;
  examTitle: string;
  tier: ExamTier;
  skill: ExamSkill;
  correctCount?: number;
  totalCount?: number;
  estimatedBand: number; // 0..9.0 (step 0.5)
  /** Số câu đúng và tổng số câu theo dạng câu hỏi. Bài làm từ bản cũ không có. */
  byType?: Record<string, [number, number]>;
  /** Bài luyện dạng yếu, không tính là đề của ngày làm đề. */
  focus?: boolean;
  /** Tuần thi thử mà bài này được tính vào. */
  mockWeek?: number;
  durationMinutes: number;
  note?: string;
  createdAt: string;
}

export interface ExamQuestion {
  id: string;
  number: number;
  questionType: string; // e.g., 'Form Completion', 'T/F/NG', 'Y/N/NG', 'Matching Headings', 'Multiple Choice', 'Map'
  prompt: string;
  options?: string[];
  correctAnswer: string | string[]; // accept multiple normalized variants
  evidenceQuote?: string; // sentence in transcript/passage justifying the answer
  explanation: string;
}

export interface ExamListeningLine {
  speaker: string;
  voice: 'male' | 'female';
  text: string;
}

export interface ExamListeningPart {
  partNumber: number; // 1..4
  title: string;
  instruction: string;
  audioUrl?: string; // optional real MP3/WAV URL
  lines: ExamListeningLine[];
  questions: ExamQuestion[];
}

export interface ExamReadingPassage {
  passageNumber: number; // 1..3
  title: string;
  subtitle?: string;
  paragraphs: string[];
  recommendedMinutes: number;
  questions: ExamQuestion[];
}

export interface ExamWritingTask {
  taskNumber: 1 | 2;
  title: string;
  prompt: string;
  minWords: number;
  recommendedMinutes: number;
  chartSummary?: string; // structured data summary for Task 1 if no image
}

export interface ExamSpeakingSection {
  part1: { topic: string; questions: string[] };
  part2: { cueCard: string; bullets: string[]; prepSeconds: number; speakSeconds: number };
  part3: { topic: string; questions: string[] };
}

export interface ExamPaper {
  id: string;
  title: string;
  tier: ExamTier;
  bandRange: string; // e.g. 'B1 → 5.0'
  sourceBook: string; // real book name from tai-lieu-drive.csv
  description: string;
  listening?: ExamListeningPart[];
  reading?: ExamReadingPassage[];
  writing?: ExamWritingTask[];
  speaking?: ExamSpeakingSection;
}
