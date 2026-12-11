import { IeltsSkill } from '../types';

export type ExerciseKind = 'mcq' | 'order' | 'fill' | 'listen';

export interface DuolingoExercise {
  kind: ExerciseKind;
  prompt: string;
  formulaHint?: string;
  // For 'mcq' and 'listen' (when options provided)
  options?: string[];
  correctIndex?: number;
  // For 'order' (word tiles)
  targetSentence?: string;
  // For 'fill' (typed blank)
  sentenceWithBlank?: string;
  acceptedAnswers?: string[];
  // For 'listen'
  audioText?: string;
  explanation: string;
}

export interface DuolingoLessonNode {
  lessonNumber: number; // 1..12+
  stage: 1 | 2 | 3 | 4;
  unitTitle: string;
  title: string;
  sourceBook: string;
  skill: IeltsSkill;
  logicTips: string[];
  exercises: DuolingoExercise[];
}

export const DUOLINGO_LESSONS: DuolingoLessonNode[] = [
  {
    lessonNumber: 1,
    stage: 1,
    unitTitle: 'Unit 1: Ngữ pháp Công thức (Grammar in Use)',
    title: 'Bài 1: Trục thời gian & Chia thì chuẩn xác',
    sourceBook: 'English Grammar in Use (Intermediate)',
    skill: 'Grammar',
    logicTips: [
      'Tư duy trục số: Present Simple = chân lý/biểu đồ tĩnh; Past Simple = mốc đã đóng trong quá khứ (in 2010, between X and Y).',
      'Present Perfect [have/has + V3] = sợi dây nối quá khứ với hiện tại (since, for, over the past decade).',
    ],
    exercises: [
      {
        kind: 'fill',
        prompt: 'Điền dạng đúng của động từ "rise" vào chỗ trống:',
        formulaHint: 'Mốc "Between 2010 and 2015" đã kết thúc hoàn toàn → V2/ed',
        sentenceWithBlank: 'Between 2010 and 2015, the unemployment rate _____ (rise) sharply by 12%.',
        acceptedAnswers: ['rose'],
        explanation: 'Quá khứ đơn của "rise" là "rose" (chú ý: rise - rose - risen).',
      },
      {
        kind: 'order',
        prompt: 'Ghép các mảnh từ thành câu hoàn chỉnh (Present Perfect):',
        formulaHint: '[S] + [has/have + V3] + [since + mốc thời gian]',
        targetSentence: 'Public transport usage has increased steadily since 2020',
        explanation: 'Cấu trúc chuẩn: Chủ ngữ (Public transport usage) + has increased + trạng từ (steadily) + since 2020.',
      },
      {
        kind: 'mcq',
        prompt: 'Chọn đáp án đúng cho câu mô tả quy luật tự nhiên:',
        options: [
          'Water is boiling at 100 degrees Celsius.',
          'Water boils at 100 degrees Celsius.',
          'Water has boiled at 100 degrees Celsius.',
          'Water boiled at 100 degrees Celsius.',
        ],
        correctIndex: 1,
        explanation: 'Quy luật khoa học luôn chia Hiện tại đơn (boils).',
      },
      {
        kind: 'listen',
        prompt: 'Nghe câu tiếng Anh và chọn đúng câu bạn nghe được:',
        audioText: 'Currently, more young graduates are seeking remote jobs.',
        options: [
          'Currently, more young graduates seek remote jobs.',
          'Currently, more young graduates are seeking remote jobs.',
          'Currently, more young graduates sought remote jobs.',
          'Currently, more young graduates have sought remote jobs.',
        ],
        correctIndex: 1,
        explanation: '"Currently" (hiện tại đang) đi với Present Continuous ("are seeking").',
      },
      {
        kind: 'fill',
        prompt: 'Điền trợ động từ phù hợp cho thì Hiện tại hoàn thành:',
        sentenceWithBlank: 'The government _____ invested heavily in solar energy over the past five years.',
        acceptedAnswers: ['has'],
        explanation: '"The government" là danh từ số ít + "over the past five years" → dùng "has".',
      },
      {
        kind: 'order',
        prompt: 'Sắp xếp câu bị động (rất hay dùng trong Writing Task 1 Process):',
        formulaHint: '[S (vật)] + [am/is/are + V3/ed] + [trạng ngữ]',
        targetSentence: 'Once collected, the plastic bottles are transported to a factory',
        explanation: 'Chủ ngữ "plastic bottles" bị tác động → "are transported".',
      },
    ],
  },
  {
    lessonNumber: 2,
    stage: 1,
    unitTitle: 'Unit 1: Ngữ pháp Công thức (Grammar in Use)',
    title: 'Bài 2: Câu điều kiện & Mệnh đề quan hệ',
    sourceBook: 'English Grammar in Use (Intermediate)',
    skill: 'Grammar',
    logicTips: [
      'Điều kiện loại 2 (Giả định hiện tại): If + [S + V2/ed (were)], [S + would/could + V0].',
      'Mệnh đề quan hệ: "where" thay cho nơi chốn (= in which), "whose" chỉ sở hữu (whose + N).',
    ],
    exercises: [
      {
        kind: 'fill',
        prompt: 'Chia động từ "invest" theo câu điều kiện loại 2:',
        formulaHint: 'Mệnh đề chính dùng "would decline" → vế If chia V2/ed',
        sentenceWithBlank: 'If the city _____ (invest) more in metro lines, traffic jams would decline.',
        acceptedAnswers: ['invested'],
        explanation: 'Điều kiện loại 2: If + S + V2/ed ("invested"), S + would + V0.',
      },
      {
        kind: 'order',
        prompt: 'Ghép thành câu phức dùng mệnh đề quan hệ "whose":',
        targetSentence: 'Students whose parents encourage reading tend to score higher',
        explanation: '"Students whose parents..." = Học sinh mà cha mẹ của họ khuyến khích đọc sách.',
      },
      {
        kind: 'mcq',
        prompt: 'Chọn đại từ quan hệ đúng: "The town _____ I was born has changed dramatically."',
        options: ['which', 'where', 'who', 'whose'],
        correctIndex: 1,
        explanation: 'Thay cho "in that town" (nơi chốn, phía sau có đủ S+V "I was born") → dùng "where".',
      },
      {
        kind: 'listen',
        prompt: 'Nghe câu điều kiện loại 3 (giả định quá khứ) và chọn đáp án khớp:',
        audioText: 'If authorities had acted earlier, the crisis could have been avoided.',
        options: [
          'If authorities acted earlier, the crisis could be avoided.',
          'If authorities had acted earlier, the crisis could have been avoided.',
          'If authorities act earlier, the crisis will be avoided.',
          'Had authorities acted earlier, the crisis would avoid.',
        ],
        correctIndex: 1,
        explanation: 'Điều kiện loại 3: If + had + V3, could have + V3.',
      },
      {
        kind: 'fill',
        prompt: 'Điền từ còn thiếu vào câu đảo ngữ điều kiện loại 3:',
        sentenceWithBlank: '_____ the company adopted AI earlier, it would have saved millions.',
        acceptedAnswers: ['had', 'Had'],
        explanation: 'Đảo ngữ loại 3 bỏ "If" và đảo "Had" lên đầu câu: Had + S + V3.',
      },
    ],
  },
  {
    lessonNumber: 3,
    stage: 1,
    unitTitle: 'Unit 2: Cây Phrasal Verbs Gốc',
    title: 'Bài 3: Động từ gốc PUT & TAKE',
    sourceBook: 'English Phrasal Verbs in Use',
    skill: 'Vocab',
    logicTips: [
      'PUT: put off = trì hoãn | put forward = đề xuất | put up with = chịu đựng.',
      'TAKE: take into account = cân nhắc | take up = bắt đầu 1 sở thích | take over = tiếp quản.',
    ],
    exercises: [
      {
        kind: 'mcq',
        prompt: 'Thay thế "postpone" bằng Phrasal Verb đồng nghĩa:',
        options: ['put forward', 'put off', 'put on', 'put out'],
        correctIndex: 1,
        explanation: '"put off" = trì hoãn (= postpone).',
      },
      {
        kind: 'order',
        prompt: 'Ghép thành câu dùng "take into account" (cân nhắc):',
        targetSentence: 'Policymakers must take environmental costs into account',
        explanation: 'Cụm chuẩn: take [something] into account.',
      },
      {
        kind: 'fill',
        prompt: 'Điền giới từ đúng: "Several viable solutions were put _____ by scientists." (đề xuất)',
        acceptedAnswers: ['forward'],
        sentenceWithBlank: 'Several viable solutions were put _____ by scientists.',
        explanation: '"put forward" = đề xuất ý tưởng / giải pháp.',
      },
      {
        kind: 'listen',
        prompt: 'Nghe và chọn câu đúng:',
        audioText: 'Many residents can no longer put up with the noise.',
        options: [
          'Many residents can no longer put off the noise.',
          'Many residents can no longer put up with the noise.',
          'Many residents can no longer take up the noise.',
          'Many residents can no longer put forward the noise.',
        ],
        correctIndex: 1,
        explanation: '"put up with" = chịu đựng (= tolerate).',
      },
      {
        kind: 'fill',
        prompt: 'Điền giới từ: "She decided to take _____ yoga to reduce work stress."',
        sentenceWithBlank: 'She decided to take _____ yoga to reduce work stress.',
        acceptedAnswers: ['up'],
        explanation: '"take up" = bắt đầu một thói quen/sở thích mới.',
      },
    ],
  },
  {
    lessonNumber: 4,
    stage: 1,
    unitTitle: 'Unit 3: Nghe Bắt Bẫy (Basic Listening)',
    title: 'Bài 4: Nghe Số, Đánh vần & Bẫy tự sửa',
    sourceBook: 'Basic IELTS Listening',
    skill: 'Listening',
    logicTips: [
      'Luôn nghe hết câu vì người nói hay tự sửa ở vế sau ("oh wait, sorry, actually...").',
      'Chú ý trọng âm số: thirTEEN (nhấn cuối) vs THIRty (nhấn đầu).',
    ],
    exercises: [
      {
        kind: 'listen',
        prompt: 'Bấm nghe và gõ lại chính xác số tiền bạn nghe được (chỉ gõ số, ví dụ: 55):',
        audioText: 'The registration fee was forty five pounds last year, oh sorry, now it is fifty five pounds.',
        sentenceWithBlank: 'Current fee: £_____',
        acceptedAnswers: ['55'],
        explanation: 'Bẫy tự sửa: 45 là năm ngoái ("last year"), hiện tại là 55 ("now it is fifty five").',
      },
      {
        kind: 'listen',
        prompt: 'Nghe ngày hẹn mới và chọn đáp án đúng:',
        audioText: 'We booked the room for May 14th, but we had to postpone it by one week.',
        options: ['May 7th', 'May 14th', 'May 21st', 'May 28th'],
        correctIndex: 2,
        explanation: 'May 14th + 1 tuần (7 ngày) = May 21st.',
      },
      {
        kind: 'mcq',
        prompt: 'Nếu đề ghi "NO MORE THAN TWO WORDS", đáp án nào hợp lệ?',
        options: ['the central library', 'at the station', 'library card', 'a big blue book'],
        correctIndex: 2,
        explanation: '"library card" có đúng 2 từ.',
      },
      {
        kind: 'order',
        prompt: 'Ghép lại câu chứa bẫy đối chiếu hay gặp trong Listening Section 2:',
        targetSentence: 'Unlike the morning session, the afternoon workshop still has places',
        explanation: '"Unlike X, Y..." giúp phân biệt đáp án đúng thuộc về Y.',
      },
    ],
  },
  {
    lessonNumber: 5,
    stage: 2,
    unitTitle: 'Unit 4: Reading Logic (Complete IELTS & Collins)',
    title: 'Bài 5: Giải mã True / False / Not Given',
    sourceBook: 'Complete IELTS Band 5.0–6.5 & Collins Reading',
    skill: 'Reading',
    logicTips: [
      'Quy tắc tập hợp: TRUE (khớp 100% qua Paraphrase) | FALSE (phủ định trực tiếp / sai lượng từ) | NOT GIVEN (không có dữ liệu).',
      'Cẩn thận các từ khóa tuyệt đối: all, only, never, always, the most.',
    ],
    exercises: [
      {
        kind: 'mcq',
        prompt: 'Đoạn văn: "Some scientists argue that electric cars may lower urban emissions." | Câu hỏi: "All scientists agree electric cars completely eliminate pollution."',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 1,
        explanation: '"Some" trái với "All", và "lower" trái với "completely eliminate" → FALSE.',
      },
      {
        kind: 'mcq',
        prompt: 'Đoạn văn: "The museum opened in 1995 and receives 2 million visitors per year." | Câu hỏi: "The museum is the most visited site in the country."',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 2,
        explanation: 'Không hề có phép so sánh nhất với các địa điểm khác trong bài → NOT GIVEN.',
      },
      {
        kind: 'mcq',
        prompt: 'Đoạn văn: "Solar panels were too expensive for ordinary families before 1990." | Câu hỏi: "Prior to 1990, households could not afford solar panels."',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 0,
        explanation: '"before 1990" = "prior to 1990"; "too expensive" = "could not afford" → TRUE.',
      },
      {
        kind: 'order',
        prompt: 'Ghép câu Paraphrase chuẩn IELTS Reading:',
        targetSentence: 'A sharp increase in city residents has strained infrastructure',
        explanation: '"sharp increase in city residents" thường paraphrase cho "dramatic surge in urban dwellers".',
      },
      {
        kind: 'fill',
        prompt: 'Điền từ đồng nghĩa với "solve / deal with" trong văn phong học thuật (bắt đầu bằng "a..." hoặc "t..."):',
        sentenceWithBlank: 'Governments must _____ the issue of affordable housing urgently.',
        acceptedAnswers: ['address', 'tackle'],
        explanation: '"address the issue" hoặc "tackle the issue" = giải quyết vấn đề.',
      },
    ],
  },
  {
    lessonNumber: 6,
    stage: 3,
    unitTitle: 'Unit 5: Writing Logic (IELTS Advantage & Simon 24 Ideas)',
    title: 'Bài 6: Lập trình đoạn PEEL & Nâng cấp Band 6.5+',
    sourceBook: 'IELTS Advantage Writing Skills & Idea for Writing Task 2',
    skill: 'Writing',
    logicTips: [
      'Cấu trúc đoạn PEEL: Point (Luận điểm) → Explain (Nguyên nhân - Hệ quả) → Example (Ví dụ) → Link.',
      'Tránh tuyệt đối văn nói ("kids", "super bad", "everybody knows") và lỗi Comma Splice (nối 2 mệnh đề chỉ bằng dấu phẩy).',
    ],
    exercises: [
      {
        kind: 'order',
        prompt: 'Sắp xếp câu Topic Sentence (Point) chuẩn Task 2:',
        targetSentence: 'Investing in public transit significantly reduces urban air pollution',
        explanation: 'Câu chủ đề ngắn gọn, đi thẳng vào quan hệ Nhân - Quả.',
      },
      {
        kind: 'mcq',
        prompt: 'Câu nào bị lỗi Comma Splice (sai ngữ pháp nối câu)?',
        options: [
          'Cities are expanding rapidly, and housing is becoming unaffordable.',
          'Cities are expanding rapidly, housing is becoming unaffordable.',
          'Because cities are expanding rapidly, housing is becoming unaffordable.',
          'Cities are expanding rapidly; therefore, housing is becoming unaffordable.',
        ],
        correctIndex: 1,
        explanation: 'Hai mệnh đề độc lập không được nối chỉ bằng dấu phẩy.',
      },
      {
        kind: 'fill',
        prompt: 'Điền từ nối đối lập phù hợp (bắt đầu bằng "w..."):',
        sentenceWithBlank: 'In 2020, car sales fell by 10%, _____ bicycle sales rose by 25%.',
        acceptedAnswers: ['whereas', 'while'],
        explanation: '"whereas" hoặc "while" nối 2 số liệu tương phản trong Writing Task 1.',
      },
      {
        kind: 'listen',
        prompt: 'Nghe câu nâng Band 7.0+ và chọn đáp án đúng:',
        audioText: 'Not only does remote work cut commuting time, but it also boosts productivity.',
        options: [
          'Not only remote work cuts commuting time, but it also boosts productivity.',
          'Not only does remote work cut commuting time, but it also boosts productivity.',
          'Not only did remote work cut commuting time, but it boosts productivity.',
          'Not only is remote work cut commuting time, it boosts productivity.',
        ],
        correctIndex: 1,
        explanation: 'Đảo ngữ "Not only + does + S + V0, but S + also + V".',
      },
    ],
  },
];

export function getDuolingoLesson(lessonNumber: number): DuolingoLessonNode {
  const idx = (Math.max(1, lessonNumber) - 1) % DUOLINGO_LESSONS.length;
  return DUOLINGO_LESSONS[idx];
}
