import { ExamPaper, ExamTier } from '../types';
import { TIER1_MINI_EXAM_1, TIER1_MINI_EXAM_2 } from './tier1Exams';
import { TIER2_SKILL_EXAM_1, TIER2_SKILL_EXAM_2 } from './tier2Exams';
import { SIMON_TIER2_WS_EXAM, SIMON_TIER3_WS_EXAM } from './simonExamPapers';
import { FULL_LISTENING_TEST_1, FULL_LISTENING_TEST_2 } from './fullListeningTests';

export const EXAM_TIER_META: Record<
  ExamTier,
  { label: string; bandRange: string; months: string; books: string; badgeClass: string }
> = {
  1: {
    label: 'Tầng 1',
    bandRange: 'B1 → 5.0',
    months: 'Tháng 1–2',
    books: 'Basic IELTS Listening · Grammar in Use · Cambridge Vocab',
    badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
  },
  2: {
    label: 'Tầng 2',
    bandRange: '5.0 → 6.0',
    months: 'Tháng 3–5',
    books: 'Complete IELTS 5.0–6.5 · Bộ Collins 4 kỹ năng',
    badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30',
  },
  3: {
    label: 'Tầng 3',
    bandRange: '6.0 → 6.5',
    months: 'Tháng 6–7.5',
    books: 'Official Cambridge Guide · IELTS Advantage · Simon 24',
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  },
  4: {
    label: 'Tầng 4',
    bandRange: '6.5+',
    months: 'Tháng 7.5–9',
    books: 'Cambridge IELTS 11, 17, 20',
    badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30',
  },
};

/**
 * Kho đề thi thật lấy từ Google Drive (tai-lieu-drive.csv).
 * - Bước 6: Nạp Mini-Exam Tầng 1 (từ Basic IELTS Listening & tài liệu nền tảng)
 * - Bước 8: Nạp Skill Exam Tầng 2 (từ Collins & Complete IELTS 5.0–6.5)
 * - Bước 9: Nạp Full Test Tầng 3–4 (từ Official Guide & Cambridge IELTS 20)
 */
export const EXAM_PAPERS: ExamPaper[] = [
  TIER1_MINI_EXAM_1,
  TIER1_MINI_EXAM_2,
  TIER2_SKILL_EXAM_1,
  TIER2_SKILL_EXAM_2,
  SIMON_TIER2_WS_EXAM,
  FULL_LISTENING_TEST_1,
  SIMON_TIER3_WS_EXAM,
  FULL_LISTENING_TEST_2,
];
