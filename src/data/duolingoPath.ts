import { en } from '../services/en';
import { lessonName } from './weekGuide';
import { plusSections } from './plus';
import { IeltsSkill } from '../types';
import { WEEK_1_DAY_1 } from './week1Day1';
import { WEEK_1_DAY_2 } from './week1Day2';
import { WEEK_1_DAY_3 } from './week1Day3';
import { WEEK_1_DAY_4 } from './week1Day4';
import { WEEK_1_DAY_5 } from './week1Day5';
import { WEEK_1_DAY_6 } from './week1Day6';
import { WEEK_1_DAY_7 } from './week1Day7';
import { WEEK_2_DAY_1 } from './week2Day1';
import { WEEK_2_DAY_2 } from './week2Day2';
import { WEEK_2_DAY_3 } from './week2Day3';
import { WEEK_2_DAY_4 } from './week2Day4';
import { WEEK_2_DAY_5 } from './week2Day5';
import { WEEK_2_DAY_6 } from './week2Day6';
import { WEEK_2_DAY_7 } from './week2Day7';
import { WEEK_3_DAY_1 } from './week3Day1';
import { WEEK_3_DAY_2 } from './week3Day2';
import { WEEK_3_DAY_3 } from './week3Day3';
import { WEEK_3_DAY_4 } from './week3Day4';
import { WEEK_3_DAY_5 } from './week3Day5';
import { WEEK_3_DAY_6 } from './week3Day6';
import { WEEK_3_DAY_7 } from './week3Day7';
import { WEEK_4_DAY_1 } from './week4Day1';
import { WEEK_4_DAY_2 } from './week4Day2';
import { WEEK_4_DAY_3 } from './week4Day3';
import { WEEK_4_DAY_4 } from './week4Day4';
import { WEEK_4_DAY_5 } from './week4Day5';
import { WEEK_4_DAY_6 } from './week4Day6';
import { WEEK_4_DAY_7 } from './week4Day7';
import { WEEK_5_DAY_1 } from './week5Day1';
import { WEEK_5_DAY_2 } from './week5Day2';
import { WEEK_5_DAY_3 } from './week5Day3';
import { WEEK_5_DAY_4 } from './week5Day4';
import { WEEK_5_DAY_5 } from './week5Day5';
import { WEEK_5_DAY_6 } from './week5Day6';
import { WEEK_5_DAY_7 } from './week5Day7';
import { WEEK_6_DAY_1 } from './week6Day1';
import { WEEK_6_DAY_2 } from './week6Day2';
import { WEEK_6_DAY_3 } from './week6Day3';
import { WEEK_6_DAY_4 } from './week6Day4';
import { WEEK_6_DAY_5 } from './week6Day5';
import { WEEK_6_DAY_6 } from './week6Day6';
import { WEEK_6_DAY_7 } from './week6Day7';
import { WEEK_7_DAY_1 } from './week7Day1';
import { WEEK_7_DAY_2 } from './week7Day2';
import { WEEK_7_DAY_3 } from './week7Day3';
import { WEEK_7_DAY_4 } from './week7Day4';
import { WEEK_7_DAY_5 } from './week7Day5';
import { WEEK_7_DAY_6 } from './week7Day6';
import { WEEK_7_DAY_7 } from './week7Day7';
import { WEEK_8_DAY_1 } from './week8Day1';
import { WEEK_8_DAY_2 } from './week8Day2';
import { WEEK_8_DAY_3 } from './week8Day3';
import { WEEK_8_DAY_4 } from './week8Day4';
import { WEEK_8_DAY_5 } from './week8Day5';
import { WEEK_8_DAY_6 } from './week8Day6';
import { WEEK_8_DAY_7 } from './week8Day7';
import { WEEK_9_DAY_1 } from './week9Day1';
import { WEEK_9_DAY_2 } from './week9Day2';
import { WEEK_9_DAY_3 } from './week9Day3';
import { WEEK_9_DAY_4 } from './week9Day4';
import { WEEK_9_DAY_5 } from './week9Day5';
import { WEEK_9_DAY_6 } from './week9Day6';
import { WEEK_9_DAY_7 } from './week9Day7';
import { WEEK_10_DAY_1 } from './week10Day1';
import { WEEK_10_DAY_2 } from './week10Day2';
import { WEEK_10_DAY_3 } from './week10Day3';
import { WEEK_10_DAY_4 } from './week10Day4';
import { WEEK_10_DAY_5 } from './week10Day5';
import { WEEK_10_DAY_6 } from './week10Day6';
import { WEEK_10_DAY_7 } from './week10Day7';
import { WEEK_11_DAY_1 } from './week11Day1';
import { WEEK_11_DAY_2 } from './week11Day2';
import { WEEK_11_DAY_3 } from './week11Day3';
import { WEEK_11_DAY_4 } from './week11Day4';
import { WEEK_11_DAY_5 } from './week11Day5';
import { WEEK_11_DAY_6 } from './week11Day6';
import { WEEK_11_DAY_7 } from './week11Day7';
import { WEEK_12_DAY_1, WEEK_12_DAY_2, WEEK_12_DAY_3, WEEK_12_DAY_4 } from './week12Day1to4';
import { WEEK_12_DAY_5, WEEK_12_DAY_6, WEEK_12_DAY_7 } from './week12Day5to7';
import { WEEK_13_DAY_1, WEEK_13_DAY_2, WEEK_13_DAY_3, WEEK_13_DAY_4 } from './week13Day1to4';
import { WEEK_13_DAY_5, WEEK_13_DAY_6, WEEK_13_DAY_7 } from './week13Day5to7';
import { WEEK_14_DAY_1, WEEK_14_DAY_2, WEEK_14_DAY_3, WEEK_14_DAY_4 } from './week14Day1to4';
import { WEEK_14_DAY_5, WEEK_14_DAY_6, WEEK_14_DAY_7 } from './week14Day5to7';
import { WEEK_15_DAY_1, WEEK_15_DAY_2, WEEK_15_DAY_3, WEEK_15_DAY_4 } from './week15Day1to4';
import { WEEK_15_DAY_5, WEEK_15_DAY_6, WEEK_15_DAY_7 } from './week15Day5to7';
import { WEEK_16_DAY_1, WEEK_16_DAY_2, WEEK_16_DAY_3, WEEK_16_DAY_4 } from './week16Day1to4';
import { WEEK_16_DAY_5, WEEK_16_DAY_6, WEEK_16_DAY_7 } from './week16Day5to7';
import { WEEK_17_LESSONS } from './week17';
import { WEEK_18_LESSONS } from './week18';
import { WEEK_19_LESSONS } from './week19';
import { WEEK_20_LESSONS } from './week20';
import { WEEK_21_LESSONS } from './week21';
import { WEEK_22_LESSONS } from './week22';
import { WEEK_23_LESSONS } from './week23';
import { WEEK_24_LESSONS } from './week24';
import { WEEK_25_LESSONS } from './week25';
import { WEEK_26_LESSONS } from './week26';
import { WEEK_27_LESSONS } from './week27';
import { WEEK_28_LESSONS } from './week28';
import { WEEK_29_LESSONS, WEEK_30_LESSONS, WEEK_31_LESSONS, WEEK_32_LESSONS } from './week29to32';
import { WEEK_33_LESSONS, WEEK_34_LESSONS, WEEK_35_LESSONS, WEEK_36_LESSONS } from './week33to36';
import { MONTH_1_THEORY, WeekSkillTheoryMap } from './theoryPacks/month1Theory';
import { MONTH_2_THEORY } from './theoryPacks/month2Theory';
import { MONTH_3_TO_4_THEORY } from './theoryPacks/month3to4Theory';
import { MONTH_5_THEORY } from './theoryPacks/month5Theory';
import { MONTH_6_TO_7_THEORY } from './theoryPacks/month6to7Theory';
import { MONTH_8_TO_9_THEORY } from './theoryPacks/month8to9Theory';

const ALL_WEEK_THEORY: WeekSkillTheoryMap = {
  ...MONTH_1_THEORY,
  ...MONTH_2_THEORY,
  ...MONTH_3_TO_4_THEORY,
  ...MONTH_5_THEORY,
  ...MONTH_6_TO_7_THEORY,
  ...MONTH_8_TO_9_THEORY,
};

export type ExerciseKind = 'mcq' | 'order' | 'fill' | 'listen';

export interface DuolingoExercise {
  kind: ExerciseKind;
  prompt: string;
  formulaHint?: string;
  options?: string[];
  correctIndex?: number;
  targetSentence?: string;
  sentenceWithBlank?: string;
  acceptedAnswers?: string[];
  audioText?: string;
  explanation: string;
}

export interface SectionTheoryCard {
  title: string;
  bilingualSummary: {
    en: string;
    vi: string;
  };
  formulas?: {
    label: string;
    pattern: string;
    exampleEn: string;
    exampleVi: string;
  }[];
  keyVocab?: {
    term: string;
    ipa?: string;
    meaningVi: string;
    paraphrase?: string;
    exampleEn: string;
  }[];
  /** Số ghi chú của riêng hôm nay ở đầu danh sách, luôn hiện hết. */
  lead?: number;
  examTraps?: string[];
  ideaFramework?: {
    angle: string;
    hintVi: string;
    sampleEn: string;
  }[];
}

export interface LessonSection {
  id: string;
  sectionLabel: string; // e.g. 'SECTION 01: GRAMMAR'
  skill: IeltsSkill;
  logicTips: string[];
  theoryCard?: SectionTheoryCard;
  audioUrl?: string; // optional real MP3/WAV URL for Listening/Speaking section
  readingPassage?: {
    title: string;
    paragraphs: string[];
    glossary?: { term: string; meaning: string }[];
  };
  speakingModels?: {
    question: string;
    sampleAnswer: string;
  }[];
  writingPrompt?: string;
  exercises: DuolingoExercise[];
}

/** Đến tuần này mỗi ngày có bộ câu riêng, sau đó cả tuần chung một bộ nên ghi chú của tuần mới là cái cần đọc trước. */
export const DAILY_NOTES_UNTIL = 11;
const PLUS_TITLE: Partial<Record<IeltsSkill, string>> = { Grammar: 'A grammar point to review', Reading: 'Read this passage', Listening: 'Listen for the trap' };

/**
 * Ghi chú của một phần. Không lấy câu hỏi làm ví dụ: câu đó lát nữa sẽ hỏi, in ra trước là lộ đáp án.
 */
export function getResolvedTheoryCard(
  section: LessonSection,
  lesson: DuolingoLessonNode
): SectionTheoryCard {
  if (section.theoryCard) return section.theoryCard;

  const plus = section.id.startsWith('plus-') && section.logicTips.length > 0 ? PLUS_TITLE[section.skill] : undefined;
  if (plus) return { title: plus, bilingualSummary: { en: '', vi: section.logicTips.join(' ') } };
  const weekNum = Math.floor(Math.max(0, lesson.lessonNumber - 1) / 7) + 1;
  const packCard = ALL_WEEK_THEORY[weekNum]?.[section.skill];
  if (packCard) {
    const own = section.logicTips.map((tip, i, all) => ({ label: all.length > 1 ? `For this lesson, ${i + 1}` : 'For this lesson', pattern: tip, exampleEn: '', exampleVi: '' }));
    if (own.length === 0) return packCard;
    if (weekNum > DAILY_NOTES_UNTIL) return { ...packCard, formulas: [...(packCard.formulas ?? []), ...own] };
    const name = section.skill === 'Grammar' ? lessonName(lesson.lessonNumber) : '';
    // Bài ngữ pháp mang tên của hôm nay, phần chung của tuần lùi xuống dưới.
    const week = { label: `This week: ${en(packCard.title)}`, pattern: packCard.bilingualSummary.vi, exampleEn: '', exampleVi: '' };
    return { ...packCard, ...(name && { title: name, bilingualSummary: { en: '', vi: '' } }), lead: own.length, formulas: [...own, ...(name ? [week] : []), ...(packCard.formulas ?? [])] };
  }

  const skillMeta: Record<IeltsSkill, { en: string; vi: string; traps: string[] }> = {
    Grammar: {
      en: 'Master the core sentence pattern first, then apply it accurately under time pressure without translating word-by-word.',
      vi: 'Nắm chắc công thức câu kiểu logic (S + V + O / thì / liên từ) trước khi làm bài để tránh dịch từng chữ từ tiếng Việt sang tiếng Anh.',
      traps: [
        'Bẫy hòa hợp Chủ ngữ – Động từ (Subject–Verb Agreement) khi chủ ngữ là cụm danh từ dài.',
        'Nhầm thì hiện tại đơn (sự thật/thói quen) với hiện tại tiếp diễn hoặc quá khứ đơn.',
      ],
    },
    Vocab: {
      en: 'Learn collocations and IELTS paraphrases in context rather than isolated single words.',
      vi: 'Học theo cụm từ đi kèm (Collocation) và từ đồng nghĩa (Paraphrase) xuất hiện trong đề IELTS thật thay vì học thuộc từng từ rời rạc.',
      traps: [
        'Biết nghĩa tiếng Việt nhưng dùng sai từ loại (Danh từ / Động từ / Tính từ / Trạng từ).',
        'Trong đề Reading/Listening IELTS, đáp án gần như luôn được paraphrase chứ không lặp nguyên từ gốc.',
      ],
    },
    Listening: {
      en: 'Predict the part of speech before listening, catch distractors (self-corrections), and practice shadowing at 0.85x → 1.0x.',
      vi: 'Dự đoán loại từ cần điền trước khi nghe, cảnh giác bẫy tự sửa ý ("actually", "oh sorry", "instead") và tập nói nhại (Shadowing) để mở tai.',
      traps: [
        'Bẫy Distractor: người nói đưa ra thông tin đầu tiên rồi ngay sau đó đổi ý ("Wait, actually...").',
        'Mất điểm oan vì thiếu "-s/-es" số nhiều, nhầm số "-teen" (15) với "-ty" (50), hoặc sai chính tả.',
      ],
    },
    Reading: {
      en: 'Skim for main structure, scan for keywords, and verify exact meaning via paraphrases rather than word-matching.',
      vi: 'Đọc lướt lấy cấu trúc đoạn văn, định vị từ khóa rồi đối chiếu nghĩa bằng Paraphrase thay vì tìm từ giống hệt.',
      traps: [
        'Nhầm FALSE (trái ngược thông tin trong bài) với NOT GIVEN (bài không hề nhắc đến).',
        'Bẫy từ tuyệt đối (all, never, only, always) làm câu phát biểu bị sai lệch so với đoạn gốc.',
      ],
    },
    Writing: {
      en: 'Follow a logical structure (Point → Explanation → Example) and keep sentences clear and accurate to secure Band 6.5+.',
      vi: 'Viết theo khung logic khối A (Luận điểm → Giải thích nguyên nhân/hệ quả → Ví dụ thực tế), ưu tiên câu rõ ràng, đúng ngữ pháp thay vì nhồi từ phức tạp sai ngữ cảnh.',
      traps: [
        'Lạc đề hoặc trả lời thiếu 1 vế của câu hỏi (ví dụ đề hỏi cả Advantages & Disadvantages nhưng chỉ viết 1 vế).',
        'Task 1 quên viết đoạn Overview tổng quan xu hướng chính → bị giới hạn điểm Task Achievement dưới 6.0.',
      ],
    },
    Speaking: {
      en: 'Answer directly in 1 sentence, then expand using Reason + Concrete Example (work, food industry, daily life, or study plans).',
      vi: 'Trả lời thẳng vào câu hỏi ngay câu đầu, sau đó mở rộng bằng Lý do + Ví dụ thực tế (công việc ngành thực phẩm, đời sống, kế hoạch du học) để không bao giờ bị bí ý.',
      traps: [
        'Trả lời quá ngắn ("Yes, I do.") khiến giám khảo không có đủ dữ liệu để chấm Fluency & Lexical Resource ≥ 6.0.',
        'Im lặng quá lâu khi suy nghĩ — hãy dùng câu đệm tự nhiên ("That’s an interesting question, actually...").',
      ],
    },
  };

  const meta = skillMeta[section.skill];
  const vocabFromGlossary =
    section.readingPassage?.glossary?.map((g) => ({
      term: g.term,
      meaningVi: g.meaning,
      exampleEn: `Appears in "${section.readingPassage?.title}".`,
    })) ?? [];

  return {
    title: `${section.sectionLabel} — Lý thuyết cốt lõi`,
    bilingualSummary: {
      en: `${meta.en} (Source: ${lesson.sourceBook})`,
      vi: meta.vi,
    },
    formulas: section.logicTips.map((tip, idx) => ({
      label: `Quy tắc #${idx + 1}`,
      pattern: tip,
      exampleEn: '',
      exampleVi: '',
    })),
    keyVocab: vocabFromGlossary.length > 0 ? vocabFromGlossary : undefined,
    examTraps: meta.traps,
  };
}

export interface DuolingoLessonNode {
  lessonNumber: number;
  stage: 1 | 2 | 3 | 4;
  unitTitle: string;
  title: string;
  sourceBook: string;
  sections: LessonSection[];
}

const STAGE_2_TO_4_PREVIEW: DuolingoLessonNode[] = [
  {
    lessonNumber: 8,
    stage: 2,
    unitTitle: 'Tháng 3–5 — GĐ 2: Tăng tốc (Complete IELTS & Collins)',
    title: 'LESSON 03: Conditionals, Academic Vocab, Reading T/F/NG & Writing PEEL',
    sourceBook: 'Complete IELTS 5.0–6.5 + Bộ sách Collins',
    sections: [
      {
        id: 'l3-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR',
        skill: 'Grammar',
        logicTips: ['Điều kiện loại 2: If + S + V2/ed (were), S + would + V0. Loại 3: If + S + had V3, S + would have V3.'],
        exercises: [
          {
            kind: 'fill',
            prompt: 'Chia động từ "invest" theo điều kiện loại 2:',
            sentenceWithBlank: 'If the city _____ (invest) more in metro lines, traffic jams would decline.',
            acceptedAnswers: ['invested'],
            explanation: 'Vế chính "would decline" → vế If chia V2/ed.',
          },
          {
            kind: 'fill',
            prompt: 'Đảo ngữ điều kiện loại 3:',
            sentenceWithBlank: '_____ the company adopted AI earlier, it would have saved millions.',
            acceptedAnswers: ['had', 'Had'],
            explanation: 'Đảo "Had" lên đầu câu thay "If ... had".',
          },
        ],
      },
      {
        id: 'l3-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY',
        skill: 'Vocab',
        logicTips: ['mitigate (giảm nhẹ) ≠ exacerbate (làm trầm trọng thêm) | indispensable (không thể thiếu).'],
        exercises: [
          {
            kind: 'fill',
            prompt: 'Điền tính từ nghĩa là "không thể thiếu":',
            sentenceWithBlank: 'Digital literacy is an _____ skill in the modern workplace.',
            acceptedAnswers: ['indispensable'],
            explanation: 'indispensable = không thể thiếu.',
          },
          {
            kind: 'order',
            prompt: 'Ghép câu dùng "mitigate":',
            targetSentence: 'Strict laws are needed to mitigate the effects of climate change',
            explanation: 'mitigate the effects of... = giảm nhẹ tác động của...',
          },
        ],
      },
      {
        id: 'l3-listening',
        sectionLabel: 'SECTION 03: LISTENING',
        skill: 'Listening',
        logicTips: ['Nghe bẫy đối chiếu và giới hạn từ (NO MORE THAN TWO WORDS).'],
        exercises: [
          {
            kind: 'listen',
            prompt: 'Nghe và chọn ngày khởi hành mới:',
            audioText: 'We planned to leave on May 14th, but we postponed it by one week.',
            options: ['May 7th', 'May 14th', 'May 21st'],
            correctIndex: 2,
            explanation: 'May 14th + 1 tuần = May 21st.',
          },
        ],
      },
      {
        id: 'l3-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: ['Phân biệt FALSE (trái ngược) và NOT GIVEN (không đề cập).'],
        readingPassage: {
          title: 'Solar Energy Before 1990',
          paragraphs: [
            'Before 1990, solar panels were far too costly for ordinary household use. Only space agencies and large research labs could afford them.',
            'Since 2010, manufacturing breakthroughs have cut solar panel prices by more than 80 percent, making clean energy viable for millions of homes.',
          ],
        },
        exercises: [
          {
            kind: 'mcq',
            prompt: 'Solar panels became affordable for families prior to 1990.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctIndex: 1,
            explanation: '"too costly" (quá đắt) trái ngược với "affordable" → FALSE.',
          },
          {
            kind: 'mcq',
            prompt: 'Solar panels are currently cheaper than wind turbines.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctIndex: 2,
            explanation: 'Bài không hề so sánh giá giữa solar panels và wind turbines → NOT GIVEN.',
          },
        ],
      },
      {
        id: 'l3-writing',
        sectionLabel: 'SECTION 05: WRITING (PEEL)',
        skill: 'Writing',
        logicTips: ['Viết đoạn Body Task 2 theo cấu trúc PEEL (90–110 từ).'],
        writingPrompt: 'Write one PEEL body paragraph (80–110 words) on why governments should subsidize public transport.',
        exercises: [
          {
            kind: 'fill',
            prompt: 'Điền từ nối đối lập trong Task 1:',
            sentenceWithBlank: 'In 2020, car sales fell by 10%, _____ bicycle sales rose by 25%.',
            acceptedAnswers: ['whereas', 'while'],
            explanation: '"whereas / while" dùng để đối chiếu 2 số liệu ngược chiều.',
          },
        ],
      },
    ],
  },
  {
    lessonNumber: 4,
    stage: 3,
    unitTitle: 'Tháng 6–7.5 — GĐ 3: Chuyên sâu Writing & Speaking',
    title: 'LESSON 04: Inversion, Simon 24 Ideas & IELTS Advantage Writing',
    sourceBook: 'IELTS Advantage Writing + Idea for Writing Task 2 + Official Guide',
    sections: [
      {
        id: 'l4-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR (BAND 7.0+)',
        skill: 'Grammar',
        logicTips: ['Đảo ngữ: Not only + [Aux] + [S] + [V], but [S] also [V]. Câu chẻ: It is + [N] + that + [V].'],
        exercises: [
          {
            kind: 'mcq',
            prompt: '"Not only _____ traffic jams, but cycling also improves public health."',
            options: ['it reduces', 'does it reduce', 'reduces it', 'is it reduce'],
            correctIndex: 1,
            explanation: 'Đảo trợ động từ "does" lên trước chủ ngữ "it".',
          },
          {
            kind: 'order',
            prompt: 'Ghép câu chẻ nhấn mạnh (Cleft Sentence):',
            targetSentence: 'It is consistent daily practice that leads to fluency',
            explanation: 'It is + [N] + that + [V].',
          },
        ],
      },
      {
        id: 'l4-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY (SIMON IDEAS)',
        skill: 'Vocab',
        logicTips: ['carbon footprint = dấu chân carbon | renewable energy = năng lượng tái tạo | address the issue = giải quyết vấn đề.'],
        exercises: [
          {
            kind: 'fill',
            prompt: 'Điền động từ học thuật nghĩa là "giải quyết" (bắt đầu bằng a/t):',
            sentenceWithBlank: 'Governments must _____ the issue of affordable housing urgently.',
            acceptedAnswers: ['address', 'tackle'],
            explanation: 'address / tackle the issue.',
          },
        ],
      },
      {
        id: 'l4-listening',
        sectionLabel: 'SECTION 03: LISTENING',
        skill: 'Listening',
        logicTips: ['Nghe câu phức chứa đảo ngữ và từ vựng học thuật.'],
        exercises: [
          {
            kind: 'listen',
            prompt: 'Nghe và chọn câu đúng:',
            audioText: 'Not only does remote work cut commuting time, but it also boosts productivity.',
            options: [
              'Not only remote work cuts commuting time, but it also boosts productivity.',
              'Not only does remote work cut commuting time, but it also boosts productivity.',
              'Not only did remote work cut commuting time, but it boosts productivity.',
            ],
            correctIndex: 1,
            explanation: 'Not only + does + S + V0.',
          },
        ],
      },
      {
        id: 'l4-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: ['Đọc lướt tìm câu chủ đề (Matching Headings).'],
        readingPassage: {
          title: 'Automation & The Future of Work',
          paragraphs: [
            'Advances in artificial intelligence have automated many repetitive administrative tasks, raising concerns about job displacement in traditional sectors.',
            'To counter this trend, economists recommend lifelong reskilling programs so workers can transition into high-value creative and technical roles.',
          ],
        },
        exercises: [
          {
            kind: 'mcq',
            prompt: 'What solution do economists recommend to counter job displacement?',
            options: ['Banning AI', 'Lifelong reskilling programs', 'Reducing salaries', 'Working longer hours'],
            correctIndex: 1,
            explanation: 'Đoạn 2: "economists recommend lifelong reskilling programs".',
          },
        ],
      },
      {
        id: 'l4-writing',
        sectionLabel: 'SECTION 05: WRITING TASK 2',
        skill: 'Writing',
        logicTips: ['Áp dụng khung Simon Nguyên nhân - Hệ quả - Giải pháp.'],
        writingPrompt: 'Some people think AI will replace most human jobs. Discuss both views and give your opinion (120+ words).',
        exercises: [
          {
            kind: 'mcq',
            prompt: 'Câu nào bị lỗi Comma Splice?',
            options: [
              'Automation increases efficiency, and it reduces errors.',
              'Automation increases efficiency, it reduces errors.',
              'Because automation increases efficiency, it reduces errors.',
            ],
            correctIndex: 1,
            explanation: 'Không nối 2 mệnh đề độc lập chỉ bằng dấu phẩy.',
          },
        ],
      },
    ],
  },
  {
    lessonNumber: 5,
    stage: 4,
    unitTitle: 'Tháng 7.5–9 — GĐ 4: Về đích (Cambridge IELTS 15–20)',
    title: 'LESSON 05: Thực chiến Cambridge 15–20 (Full 4 Kỹ năng Band 6.5+)',
    sourceBook: 'Cambridge IELTS Academic 15–20',
    sections: [
      {
        id: 'l5-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR REVIEW',
        skill: 'Grammar',
        logicTips: ['Rút gọn mệnh đề Participle: V-ing (chủ động) / V3-ed (bị động).'],
        exercises: [
          {
            kind: 'fill',
            prompt: 'Rút gọn mệnh đề bị động:',
            sentenceWithBlank: '_____ (face) with rising costs, many graduates delay buying a house.',
            acceptedAnswers: ['faced', 'Faced'],
            explanation: 'Chủ ngữ bị tác động → Faced.',
          },
        ],
      },
      {
        id: 'l5-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY PARAPHRASE',
        skill: 'Vocab',
        logicTips: ['dramatic surge = sharp increase | urban dwellers = city residents.'],
        exercises: [
          {
            kind: 'order',
            prompt: 'Ghép câu Paraphrase chuẩn Cambridge:',
            targetSentence: 'A sharp increase in city residents has strained infrastructure',
            explanation: 'Paraphrase chuẩn cho Reading & Writing Task 2.',
          },
        ],
      },
      {
        id: 'l5-listening',
        sectionLabel: 'SECTION 03: LISTENING',
        skill: 'Listening',
        logicTips: ['Chú ý bẫy đối chiếu và đơn vị trong Section 3–4.'],
        exercises: [
          {
            kind: 'listen',
            prompt: 'Nghe và chọn đáp án đúng:',
            audioText: 'Unlike the initial survey which focused on teenagers, the new study targets retired citizens.',
            options: ['Teenagers', 'Retired citizens', 'University students'],
            correctIndex: 1,
            explanation: 'Nghiên cứu mới nhắm vào "retired citizens".',
          },
        ],
      },
      {
        id: 'l5-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: ['Phân bổ thời gian chuẩn 60 phút: 15p - 20p - 25p.'],
        readingPassage: {
          title: 'The Economics of Urban Green Spaces',
          paragraphs: [
            'Urban parks are often viewed merely as recreational spaces, yet recent studies show they lower surrounding summer temperatures by up to 3 degrees Celsius.',
            'Moreover, neighborhoods with accessible green spaces report lower healthcare costs related to stress and cardiovascular illness.',
          ],
        },
        exercises: [
          {
            kind: 'mcq',
            prompt: 'Urban parks only provide recreational benefits.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctIndex: 1,
            explanation: 'Bài chỉ ra chúng còn giảm nhiệt độ 3°C và giảm chi phí y tế → FALSE.',
          },
        ],
      },
      {
        id: 'l5-speaking',
        sectionLabel: 'SECTION 05: SPEAKING PART 2 & 3',
        skill: 'Speaking',
        logicTips: ['Dùng đồng hồ 2 phút Speaking Part 2 với Recorder ngay trong app.'],
        speakingModels: [
          {
            question: 'Describe a park or green space in your city that you enjoy visiting.',
            sampleAnswer:
              'I would like to talk about a central park near my home. Not only does it provide fresh air, but it also gives local residents a peaceful place to exercise and unwind after work.',
          },
        ],
        exercises: [
          {
            kind: 'order',
            prompt: 'Ghép câu mở đầu Speaking Part 2 tự nhiên:',
            targetSentence: 'I would like to talk about a peaceful park near my home',
            explanation: 'Mở đầu trực tiếp, rõ ràng.',
          },
        ],
      },
    ],
  },
];

export const DUOLINGO_LESSONS: DuolingoLessonNode[] = [
  WEEK_1_DAY_1,
  WEEK_1_DAY_2,
  WEEK_1_DAY_3,
  WEEK_1_DAY_4,
  WEEK_1_DAY_5,
  WEEK_1_DAY_6,
  WEEK_1_DAY_7,
  WEEK_2_DAY_1,
  WEEK_2_DAY_2,
  WEEK_2_DAY_3,
  WEEK_2_DAY_4,
  WEEK_2_DAY_5,
  WEEK_2_DAY_6,
  WEEK_2_DAY_7,
  WEEK_3_DAY_1,
  WEEK_3_DAY_2,
  WEEK_3_DAY_3,
  WEEK_3_DAY_4,
  WEEK_3_DAY_5,
  WEEK_3_DAY_6,
  WEEK_3_DAY_7,
  WEEK_4_DAY_1,
  WEEK_4_DAY_2,
  WEEK_4_DAY_3,
  WEEK_4_DAY_4,
  WEEK_4_DAY_5,
  WEEK_4_DAY_6,
  WEEK_4_DAY_7,
  WEEK_5_DAY_1,
  WEEK_5_DAY_2,
  WEEK_5_DAY_3,
  WEEK_5_DAY_4,
  WEEK_5_DAY_5,
  WEEK_5_DAY_6,
  WEEK_5_DAY_7,
  WEEK_6_DAY_1,
  WEEK_6_DAY_2,
  WEEK_6_DAY_3,
  WEEK_6_DAY_4,
  WEEK_6_DAY_5,
  WEEK_6_DAY_6,
  WEEK_6_DAY_7,
  WEEK_7_DAY_1,
  WEEK_7_DAY_2,
  WEEK_7_DAY_3,
  WEEK_7_DAY_4,
  WEEK_7_DAY_5,
  WEEK_7_DAY_6,
  WEEK_7_DAY_7,
  WEEK_8_DAY_1,
  WEEK_8_DAY_2,
  WEEK_8_DAY_3,
  WEEK_8_DAY_4,
  WEEK_8_DAY_5,
  WEEK_8_DAY_6,
  WEEK_8_DAY_7,
  WEEK_9_DAY_1,
  WEEK_9_DAY_2,
  WEEK_9_DAY_3,
  WEEK_9_DAY_4,
  WEEK_9_DAY_5,
  WEEK_9_DAY_6,
  WEEK_9_DAY_7,
  WEEK_10_DAY_1,
  WEEK_10_DAY_2,
  WEEK_10_DAY_3,
  WEEK_10_DAY_4,
  WEEK_10_DAY_5,
  WEEK_10_DAY_6,
  WEEK_10_DAY_7,
  WEEK_11_DAY_1,
  WEEK_11_DAY_2,
  WEEK_11_DAY_3,
  WEEK_11_DAY_4,
  WEEK_11_DAY_5,
  WEEK_11_DAY_6,
  WEEK_11_DAY_7,
  WEEK_12_DAY_1,
  WEEK_12_DAY_2,
  WEEK_12_DAY_3,
  WEEK_12_DAY_4,
  WEEK_12_DAY_5,
  WEEK_12_DAY_6,
  WEEK_12_DAY_7,
  WEEK_13_DAY_1,
  WEEK_13_DAY_2,
  WEEK_13_DAY_3,
  WEEK_13_DAY_4,
  WEEK_13_DAY_5,
  WEEK_13_DAY_6,
  WEEK_13_DAY_7,
  WEEK_14_DAY_1,
  WEEK_14_DAY_2,
  WEEK_14_DAY_3,
  WEEK_14_DAY_4,
  WEEK_14_DAY_5,
  WEEK_14_DAY_6,
  WEEK_14_DAY_7,
  WEEK_15_DAY_1,
  WEEK_15_DAY_2,
  WEEK_15_DAY_3,
  WEEK_15_DAY_4,
  WEEK_15_DAY_5,
  WEEK_15_DAY_6,
  WEEK_15_DAY_7,
  WEEK_16_DAY_1,
  WEEK_16_DAY_2,
  WEEK_16_DAY_3,
  WEEK_16_DAY_4,
  WEEK_16_DAY_5,
  WEEK_16_DAY_6,
  WEEK_16_DAY_7,
  ...WEEK_17_LESSONS,
  ...WEEK_18_LESSONS,
  ...WEEK_19_LESSONS,
  ...WEEK_20_LESSONS,
  ...WEEK_21_LESSONS,
  ...WEEK_22_LESSONS,
  ...WEEK_23_LESSONS,
  ...WEEK_24_LESSONS,
  ...WEEK_25_LESSONS,
  ...WEEK_26_LESSONS,
  ...WEEK_27_LESSONS,
  ...WEEK_28_LESSONS,
  ...WEEK_29_LESSONS,
  ...WEEK_30_LESSONS,
  ...WEEK_31_LESSONS,
  ...WEEK_32_LESSONS,
  ...WEEK_33_LESSONS,
  ...WEEK_34_LESSONS,
  ...WEEK_35_LESSONS,
  ...WEEK_36_LESSONS,
].map((item, idx) => ({
  ...item,
  // Phần soạn thêm luôn nằm cuối để khóa tiến độ "phần-câu" của bản cũ không bị lệch.
  sections: [...item.sections, ...plusSections(idx + 1)],
  lessonNumber: idx + 1,
}));

export function getDuolingoLesson(lessonNumber: number): DuolingoLessonNode {
  const idx = (Math.max(1, lessonNumber) - 1) % DUOLINGO_LESSONS.length;
  return DUOLINGO_LESSONS[idx];
}
