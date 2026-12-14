import { ExamPaper } from '../types';

export const SIMON_TIER2_WS_EXAM: ExamPaper = {
  id: 'simon-tier2-ws',
  title: 'Tầng 2 Skill Exam — Writing & Speaking (Education & Environment)',
  tier: 2,
  bandRange: '5.0 → 6.0',
  sourceBook: 'Idea for writing task 2.pdf (Simon 24 — Google Drive)',
  description:
    'Đề luyện Writing Task 2 (40p, ≥250 từ) & Speaking Part 1–2–3 bám trực tiếp các luận điểm thật trong cuốn Idea for writing task 2.pdf của Simon (Chủ đề 5: Education & Chủ đề 6: Environment).',
  writing: [
    {
      taskNumber: 2,
      title: 'Writing Task 2 — Education (Simon Topic 5)',
      prompt:
        'Some people believe that university education should focus on preparing students for a specific job, while others think it should give them a wider range of academic knowledge. Discuss both views and give your own opinion.',
      minWords: 250,
      recommendedMinutes: 40,
      chartSummary:
        'Gợi ý luận điểm thật từ Simon Topic 5 (Education):\n• Job-focused: vocational training, practical skills, higher employability, economic growth.\n• Academic knowledge: critical thinking, well-rounded citizens, adaptability in changing job markets.\n• Cấu trúc Logic: Intro (2 câu) → Body 1 (View A) → Body 2 (View B + Opinion) → Conclusion (1-2 câu).',
    },
    {
      taskNumber: 2,
      title: 'Writing Task 2 — Environment (Simon Topic 6)',
      prompt:
        'Environmental problems such as pollution and climate change are getting worse. What are the main causes of these problems, and what solutions can governments and individuals take?',
      minWords: 250,
      recommendedMinutes: 40,
      chartSummary:
        'Gợi ý luận điểm thật từ Simon Topic 6 (Environment):\n• Causes: fossil fuels, industrial emissions, deforestation, single-use plastics.\n• Solutions: renewable energy, carbon taxes, stricter laws, public transport, recycling habits.',
    },
  ],
  speaking: {
    part1: {
      topic: 'Education & Study Habits',
      questions: [
        'Are you currently working or studying?',
        'What subject did you enjoy most at school? Why?',
        'Do you prefer studying alone or in a group?',
        'How do you usually prepare for an important exam?',
      ],
    },
    part2: {
      cueCard: 'Describe a useful skill you learned from a teacher or mentor.',
      bullets: [
        'What the skill was',
        'Who taught you this skill',
        'How you learned and practised it',
        'And explain why this skill is useful to you today',
      ],
      prepSeconds: 60,
      speakSeconds: 120,
    },
    part3: {
      topic: 'Education & Environment in Society',
      questions: [
        'Should universities focus more on practical skills or academic theory?',
        'How can schools teach children to care more about the environment?',
        'Whose responsibility is it to protect the environment: governments or individuals?',
      ],
    },
  },
};

export const SIMON_TIER3_WS_EXAM: ExamPaper = {
  id: 'simon-tier3-ws',
  title: 'Tầng 3 Skill Exam — Writing & Speaking (Advertising & Technology)',
  tier: 3,
  bandRange: '6.0 → 6.5',
  sourceBook: 'Idea for writing task 2.pdf (Simon 24 — Google Drive)',
  description:
    'Đề luyện Writing Task 2 (40p, ≥250 từ) & Speaking Part 1–2–3 bám trực tiếp Simon Topic 1 (Advertising) và Topic 19 (Television, Internet, Phones) từ Google Drive.',
  writing: [
    {
      taskNumber: 2,
      title: 'Writing Task 2 — Advertising (Simon Topic 1)',
      prompt:
        'Advertising encourages people to buy things they do not really need. To what extent do you agree or disagree with this statement?',
      minWords: 250,
      recommendedMinutes: 40,
      chartSummary:
        'Gợi ý luận điểm thật từ Simon Topic 1 (Advertising — trích nguyên văn PDF):\n• Positives: key part of modern business; informs customers about choices; creative industry that employs many people.\n• Negatives: manipulates people into buying unnecessary items; targets children; increases materialism and consumer waste.',
    },
    {
      taskNumber: 2,
      title: 'Writing Task 2 — Technology & Internet (Simon Topic 19)',
      prompt:
        'Many people believe that the Internet has made communication better, while others argue that it has reduced real-life social interaction. Discuss both views and give your own opinion.',
      minWords: 250,
      recommendedMinutes: 40,
      chartSummary:
        'Gợi ý luận điểm thật từ Simon Topic 19 (Television, Internet, Phones):\n• Positives: instant global communication, remote work & education, access to information.\n• Negatives: social isolation, screen addiction, cyberbullying, spread of misinformation.',
    },
  ],
  speaking: {
    part1: {
      topic: 'Technology & Online Media',
      questions: [
        'How much time do you spend on your phone each day?',
        'What kinds of advertisements do you notice most often?',
        'Do you prefer reading news online or in newspapers?',
        'Has technology changed the way you keep in touch with friends?',
      ],
    },
    part2: {
      cueCard: 'Describe an advertisement that you remember well.',
      bullets: [
        'Where and when you saw it',
        'What product or service it advertised',
        'What happened in the advertisement',
        'And explain why you still remember it',
      ],
      prepSeconds: 60,
      speakSeconds: 120,
    },
    part3: {
      topic: 'Advertising & Social Impact',
      questions: [
        'Why do some people feel irritated by online advertisements?',
        'Should governments ban advertisements aimed at young children?',
        'How has social media changed the way companies advertise their products?',
      ],
    },
  },
};
