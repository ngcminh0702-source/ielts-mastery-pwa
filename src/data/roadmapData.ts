import { GrammarFormula, SrsItem, VocabEntry } from '../types';
import { getTodayISO } from '../services/srs';

export interface RoadmapStage {
  stage: 1 | 2 | 3 | 4;
  title: string;
  weeks: string;
  targetBand: string;
  books: string[];
  monToSat70: string;
  sunday30: string;
  dailyPlan: string[];
}

export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    stage: 1,
    title: 'GĐ 1: Khởi động, Vá gốc & Mở tai',
    weeks: 'Tuần 1 – 8 (Tháng 1–2)',
    targetBand: 'B1 → 5.0',
    books: [
      'English Grammar in Use (Intermediate)',
      'Basic IELTS Listening (+ Audio)',
      'Cambridge Vocabulary for IELTS',
      'English Phrasal Verbs in Use',
    ],
    monToSat70: 'Công thức 5-1-1 / 4-2-1: Học lý thuyết song ngữ trước khi làm bài — 12 khung ngữ pháp cốt lõi + nghe bắt số/tên/từ chuyển ý + nạp 15 cụm từ/ngày + nói nhại (Shadowing) 5p.',
    sunday30: '30% Tổng kết lỗi nghe/đọc sai vào Error Log, ôn 100% thẻ SRS đến hạn & làm 1 Mini-Exam 15–20 câu.',
    dailyPlan: [
      '20p: Đọc Thẻ Lý Thuyết song ngữ (Công thức + Bẫy IELTS) & làm bài phản xạ',
      '25p: Nghe Basic IELTS Listening (0.85x → 1.0x) + Shadowing thành tiếng',
      '20p: Nạp 10–15 Collocations / Paraphrase vào kho SRS 1-3-7-14-30',
    ],
  },
  {
    stage: 2,
    title: 'GĐ 2: Giải mã từng dạng đề IELTS',
    weeks: 'Tuần 9 – 20 (Tháng 3–5)',
    targetBand: '5.0 → 5.5 - 6.0',
    books: [
      'Complete IELTS Band 5.0–6.5',
      'Bộ sách Collins for IELTS (Listening, Reading, Writing, Speaking, Vocab)',
    ],
    monToSat70: 'Công thức 4-2-1 → 3-3-1: Luyện chiến thuật từng dạng đề thật (T/F/NG, Matching Headings, Map/Process, Writing Task 1/2, Speaking Part 1–2) & bảng Paraphrase.',
    sunday30: '30% Phân tích Error Log Reading/Listening + ôn SRS + thu âm Speaking Part 1–2 theo khung 3 bước.',
    dailyPlan: [
      '35p: Lý thuyết dạng bài + Giải đề kỹ năng (Collins / Complete IELTS) + ghi Error Log',
      '25p: Nâng cấp từ vựng học thuật & Paraphrase (Collins Vocab)',
      '15p: Thu âm Speaking Part 1–2 (công việc, thực phẩm, du học) & ôn thẻ SRS',
    ],
  },
  {
    stage: 3,
    title: 'GĐ 3: Bứt phá Writing & Speaking + Đề chuẩn',
    weeks: 'Tuần 21 – 28 (Tháng 6–7)',
    targetBand: '6.0 → 6.5',
    books: [
      'IELTS Advantage Writing Skills',
      'Idea for Writing Task 2 (Simon - 24 chủ đề)',
      'The Official Cambridge Guide to IELTS',
    ],
    monToSat70: 'Công thức 2-4-1: Phá vỡ bệnh bí ý tưởng bằng Ma trận 5 góc nhìn (Kinh tế – Sức khỏe – Môi trường – Xã hội – Công nghệ), viết Task 1/2 nhờ AI chấm & luyện đề Official Guide.',
    sunday30: '30% Viết lại câu bị AI chấm lỗi lên band 7.0+, ôn SRS cấu trúc ăn điểm & rà lỗi hay lặp.',
    dailyPlan: [
      '40p: Lập dàn ý + Viết Task 1/2 nhờ AI Giám khảo chấm chữa từng câu',
      '25p: Luyện Speaking Part 2–3 (Cue Card 1p chuẩn bị + 2p nói) + nghe lại tự sửa',
      '15p: Ôn tập SRS + Đọc bài mẫu bôi đen cấu trúc câu & Paraphrase',
    ],
  },
  {
    stage: 4,
    title: 'GĐ 4: Thực chiến Cambridge & Về đích',
    weeks: 'Tuần 29 – 36 (Tháng 8–9)',
    targetBand: '6.5+ (Không kỹ năng < 6.0)',
    books: [
      'Cambridge IELTS Academic 20 (+ Audio)',
      'Collins Practice Tests for IELTS 1',
      'The Official Cambridge Guide to IELTS (8 Tests)',
    ],
    monToSat70: 'Công thức 1-5-1: Bấm giờ thi thật trên Cambridge 20 & Ngân hàng 100 Đề, soi kỹ 100% bẫy trong Error Log để kéo đều cả 4 kỹ năng vượt ngưỡng an toàn 6.0+.',
    sunday30: '30% Thi thử Full Test (hoặc 2 kỹ năng liên tiếp), tổng kết điểm yếu và ôn SRS trọng tâm.',
    dailyPlan: [
      '60p: Giải 1 đề Reading / Listening / Writing bấm giờ chuẩn thi thật',
      '25p: Phân tích 100% câu sai vào Error Log + lưu Paraphrase/cấu trúc khó vào SRS',
    ],
  },
];

export const GRAMMAR_FORMULAS: GrammarFormula[] = [
  {
    id: 'g-cond-2',
    title: 'Câu điều kiện loại 2 (Giả định hiện tại)',
    category: 'Conditionals',
    formula: 'If + [S + V2/ed (were)], [S + would/could + V0]',
    logicExplanation: 'Lùi 1 thì so với thực tế ở hiện tại. Dùng "were" cho mọi ngôi trong văn viết IELTS trang trọng.',
    example: 'If governments invested more in public transport, urban air pollution would decline significantly.',
    quiz: {
      question: 'If the city _____ stricter emission laws, air quality would improve.',
      options: ['enforces', 'enforced', 'had enforced', 'will enforce'],
      correctIndex: 1,
      explanation: 'Mệnh đề chính dùng "would improve" → Điều kiện loại 2 → Mệnh đề If chia V2/ed ("enforced").',
    },
  },
  {
    id: 'g-cond-3',
    title: 'Câu điều kiện loại 3 (Giả định quá khứ)',
    category: 'Conditionals',
    formula: 'If + [S + had + V3/ed], [S + would/could + have + V3/ed]',
    logicExplanation: 'Diễn tả điều không có thật trong quá khứ (tiếc nuối/phân tích nguyên nhân lịch sử).',
    example: 'If authorities had acted earlier, the economic crisis could have been mitigated.',
    quiz: {
      question: 'Had the company adopted automation earlier, it _____ millions of dollars.',
      options: ['would save', 'saved', 'would have saved', 'had saved'],
      correctIndex: 2,
      explanation: 'Đảo ngữ điều kiện loại 3 ("Had + S + V3") → Mệnh đề chính dùng "would have + V3".',
    },
  },
  {
    id: 'g-inv-neg',
    title: 'Đảo ngữ với trạng từ phủ định (Band 7.0+)',
    category: 'Inversion',
    formula: '[Not only / Never / Seldom / Rarely] + [Aux/Modal] + [S] + [V]',
    logicExplanation: 'Đưa trạng từ phủ định lên đầu câu để nhấn mạnh, bắt buộc đảo trợ động từ lên trước chủ ngữ (giống câu hỏi).',
    example: 'Not only does renewable energy reduce carbon emissions, but it also creates sustainable jobs.',
    quiz: {
      question: 'Not only _____ traffic congestion, but cycling also improves public health.',
      options: ['it reduces', 'does it reduce', 'reduces it', 'is it reduce'],
      correctIndex: 1,
      explanation: 'Sau "Not only" ở đầu câu phải đảo trợ động từ "does" lên trước chủ ngữ "it" + V0.',
    },
  },
  {
    id: 'g-participle',
    title: 'Rút gọn mệnh đề quan hệ / trạng ngữ (Participle)',
    category: 'Clauses',
    formula: '[V-ing (Chủ động) / V3-ed (Bị động)] + ..., [S + V]',
    logicExplanation: 'Hai mệnh đề phải CÙNG CHỦ NGỮ S. Chủ ngữ tự làm hành động → V-ing; chịu tác động → V3/ed.',
    example: 'Faced with rising living costs, many young graduates delay purchasing their first home.',
    quiz: {
      question: '_____ by rapid urbanization, many rural areas are losing their young workforce.',
      options: ['Affecting', 'Affected', 'To affect', 'Having affect'],
      correctIndex: 1,
      explanation: '"many rural areas" chịu tác động (bị ảnh hưởng) → dùng quá khứ phân từ V3/ed ("Affected").',
    },
  },
  {
    id: 'g-contrast',
    title: 'Cấu trúc nhượng bộ (Although vs Despite)',
    category: 'Complex Contrast',
    formula: '[Although / Even though] + [S + V]  ≠  [Despite / In spite of] + [N / V-ing / the fact that S+V]',
    logicExplanation: 'Phân biệt rạch ròi theo vế sau: có động từ chia thì (Clause) dùng Although; chỉ có Danh từ/Cụm danh từ dùng Despite.',
    example: 'Despite the substantial investment in online education, traditional classrooms remain indispensable.',
    quiz: {
      question: '_____ technological advancements, face-to-face communication is still irreplaceable.',
      options: ['Although', 'Even though', 'Despite', 'Whereas'],
      correctIndex: 2,
      explanation: '"technological advancements" là cụm danh từ (không có động từ chia thì) → dùng "Despite".',
    },
  },
  {
    id: 'g-cleft',
    title: 'Câu chẻ nhấn mạnh (Cleft Sentence)',
    category: 'Emphasis',
    formula: 'It is/was + [Thành phần nhấn mạnh] + that/who + [Phần còn lại]',
    logicExplanation: 'Tách 1 biến số quan trọng ra để nhấn mạnh trong Writing Task 2 hoặc Speaking Part 3.',
    example: 'It is parental guidance rather than school regulations that shapes a child’s digital habits.',
    quiz: {
      question: 'It is consistent daily practice _____ leads to fluency in a second language.',
      options: ['what', 'which', 'that', 'whom'],
      correctIndex: 2,
      explanation: 'Công thức chuẩn câu chẻ nhấn mạnh sự vật: "It is + N + that + V".',
    },
  },
];

export const INITIAL_VOCAB_LIST: VocabEntry[] = [
  {
    id: 'v-1',
    word: 'mitigate',
    type: 'vocab',
    group: 'Environment',
    ipa: '/ˈmɪt.ɪ.ɡeɪt/',
    meaning: 'giảm nhẹ, làm dịu bớt (tác hại/rủi ro)',
    example: 'Strict regulations are needed to mitigate the effects of climate change.',
  },
  {
    id: 'v-2',
    word: 'exacerbate',
    type: 'vocab',
    group: 'Environment',
    ipa: '/ɪɡˈzæs.ə.beɪt/',
    meaning: 'làm trầm trọng thêm (vấn đề)',
    example: 'Unplanned urbanization will exacerbate traffic congestion.',
  },
  {
    id: 'v-3',
    word: 'indispensable',
    type: 'vocab',
    group: 'Technology',
    ipa: '/ˌɪn.dɪˈspen.sə.bəl/',
    meaning: 'không thể thiếu được',
    example: 'Digital literacy has become an indispensable skill in the modern workplace.',
  },
  {
    id: 'v-4',
    word: 'curriculum',
    type: 'vocab',
    group: 'Education',
    ipa: '/kəˈrɪk.jə.ləm/',
    meaning: 'chương trình giảng dạy',
    example: 'Practical financial management should be integrated into the school curriculum.',
  },
  {
    id: 'v-5',
    word: 'sedentary lifestyle',
    type: 'vocab',
    group: 'Health',
    ipa: '/ˈsed.ən.tər.i/',
    meaning: 'lối sống ít vận động, ngồi nhiều',
    example: 'A sedentary lifestyle increases the risk of cardiovascular diseases.',
  },
  {
    id: 'pv-1',
    word: 'take into account',
    type: 'phrasal',
    group: 'Root: TAKE',
    meaning: 'cân nhắc, tính đến yếu tố nào đó',
    example: 'Policymakers must take economic feasibility into account.',
  },
  {
    id: 'pv-2',
    word: 'put off',
    type: 'phrasal',
    group: 'Root: PUT',
    meaning: 'trì hoãn (= postpone)',
    example: 'Many young couples put off having children due to financial pressure.',
  },
  {
    id: 'pv-3',
    word: 'put forward',
    type: 'phrasal',
    group: 'Root: PUT',
    meaning: 'đề xuất (ý kiến, giải pháp)',
    example: 'Several viable solutions have been put forward by environmental scientists.',
  },
  {
    id: 'pv-4',
    word: 'get rid of',
    type: 'phrasal',
    group: 'Root: GET',
    meaning: 'loại bỏ (= eliminate)',
    example: 'Governments should take steps to get rid of single-use plastics.',
  },
  {
    id: 'pv-5',
    word: 'turn out',
    type: 'phrasal',
    group: 'Root: TURN',
    meaning: 'hóa ra là, kết quả là',
    example: 'Remote work turned out to be more productive than many employers expected.',
  },
  {
    id: 'pv-6',
    word: 'make up for',
    type: 'phrasal',
    group: 'Root: MAKE',
    meaning: 'bù đắp cho',
    example: 'Extra evening classes cannot always make up for a lack of sleep.',
  },
];

export const STARTER_SRS_ITEMS: SrsItem[] = [
  {
    id: 'srs-init-1',
    type: 'vocab',
    front: 'mitigate (v)',
    back: 'giảm nhẹ, làm dịu bớt (tác hại/rủi ro)',
    example: 'Governments must mitigate climate risks.',
    structureNote: 'mitigate + [N: damage / impact / risk]',
    stepIndex: 0,
    nextReviewDate: getTodayISO(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srs-init-2',
    type: 'phrasal',
    front: 'put forward',
    back: 'đề xuất (ý tưởng, kế hoạch)',
    example: 'Experts put forward a new transport plan.',
    structureNote: 'put forward + [a proposal / an argument]',
    stepIndex: 0,
    nextReviewDate: getTodayISO(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srs-init-3',
    type: 'grammar',
    front: 'Đảo ngữ Not only ... but also',
    back: 'Not only + [Aux] + [S] + [V], but [S] also [V]',
    example: 'Not only does reading expand vocabulary, but it also sharpens critical thinking.',
    structureNote: 'Đảo trợ động từ lên trước chủ ngữ ở vế 1',
    stepIndex: 0,
    nextReviewDate: getTodayISO(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
