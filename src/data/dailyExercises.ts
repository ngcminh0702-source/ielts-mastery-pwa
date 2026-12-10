import { IeltsSkill } from '../types';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DailyPracticeSet {
  id: string;
  stage: 1 | 2 | 3 | 4;
  skill: IeltsSkill;
  unitTitle: string;
  summaryNotes: string[];
  questions: QuizQuestion[];
}

export const BUILTIN_PRACTICE_SETS: DailyPracticeSet[] = [
  {
    id: 'prac-gd1-grammar-1',
    stage: 1,
    skill: 'Grammar',
    unitTitle: 'English Grammar in Use — Unit 1–4: Thì Hiện tại & Quá khứ (Logic trục thời gian)',
    summaryNotes: [
      'Present Simple: [S + V(s/es)] → Sự thật hiển nhiên, thói quen, biểu đồ không đổi thời gian.',
      'Present Continuous: [S + am/is/are + V-ing] → Hành động đang diễn ra hoặc xu hướng tạm thời.',
      'Present Perfect: [S + have/has + V3/ed] → Hành động bắt đầu ở quá khứ, kéo dài đến hiện tại (since/for).',
    ],
    questions: [
      {
        question: 'The proportion of people using public transport _____ steadily since 2020.',
        options: ['increased', 'has increased', 'increases', 'is increasing'],
        correctIndex: 1,
        explanation: 'Có dấu hiệu "since 2020" (kéo dài từ quá khứ đến hiện tại) → dùng Present Perfect ("has increased").',
      },
      {
        question: 'Water _____ at 100 degrees Celsius under standard atmospheric pressure.',
        options: ['is boiling', 'boiled', 'boils', 'has boiled'],
        correctIndex: 2,
        explanation: 'Quy luật khoa học / sự thật hiển nhiên → dùng Present Simple ("boils").',
      },
      {
        question: 'Currently, more young graduates _____ remote jobs instead of traditional office roles.',
        options: ['seek', 'are seeking', 'sought', 'have sought'],
        correctIndex: 1,
        explanation: 'Có "Currently" chỉ xu hướng đang diễn ra ở hiện tại → dùng Present Continuous ("are seeking").',
      },
    ],
  },
  {
    id: 'prac-gd1-vocab-1',
    stage: 1,
    skill: 'Vocab',
    unitTitle: 'English Phrasal Verbs in Use — Cụm động từ cốt lõi (TAKE, PUT, GET, TURN)',
    summaryNotes: [
      'put off = postpone (trì hoãn) | put forward = propose (đề xuất)',
      'take into account = consider (cân nhắc) | take up = start a hobby/habit',
      'turn out = prove to be (hóa ra là) | get rid of = eliminate (loại bỏ)',
    ],
    questions: [
      {
        question: 'Many couples decide to _____ having children until they achieve financial stability.',
        options: ['put forward', 'put off', 'turn out', 'take up'],
        correctIndex: 1,
        explanation: '"put off" = trì hoãn (= postpone). Phù hợp ngữ cảnh trì hoãn sinh con.',
      },
      {
        question: 'Policymakers should _____ environmental costs _____ when approving new factories.',
        options: ['take ... into account', 'get ... rid of', 'put ... off', 'make ... up for'],
        correctIndex: 0,
        explanation: '"take X into account" = cân nhắc, tính đến yếu tố X.',
      },
      {
        question: 'The new traffic policy _____ to be far more effective than citizens had expected.',
        options: ['put off', 'got rid of', 'turned out', 'took up'],
        correctIndex: 2,
        explanation: '"turn out to be" = hóa ra là, kết quả là.',
      },
    ],
  },
  {
    id: 'prac-gd1-listening-1',
    stage: 1,
    skill: 'Listening',
    unitTitle: 'Basic IELTS Listening — Bẫy Số đếm, Ngày tháng & Spelling',
    summaryNotes: [
      'Phân biệt trọng âm -teen (13-19, nhấn âm cuối) và -ty (30-90, nhấn âm đầu).',
      'Cẩn thận bẫy tự sửa (Self-correction): "It’s on Tuesday... oh sorry, Wednesday the 14th."',
      'Luôn kiểm tra số ít/số nhiều (s/es) và đơn vị tiền tệ/đo lường.',
    ],
    questions: [
      {
        question: 'Trong IELTS Listening Section 1, khi người nói nói: "The fee is £45... oh wait, that was last year, now it is £55", đáp án đúng là:',
        options: ['£45', '£55', '£40', '£50'],
        correctIndex: 1,
        explanation: 'Đây là bẫy Self-correction kinh điển: thông tin sau từ chuyển ý ("oh wait, now it is...") mới là đáp án đúng.',
      },
      {
        question: 'Khi nghe đánh vần tên đường "Double L", bạn phải viết:',
        options: ['L', 'LL', 'W', '2L'],
        correctIndex: 1,
        explanation: '"Double + chữ cái" nghĩa là 2 chữ cái đó đứng cạnh nhau (LL).',
      },
    ],
  },
  {
    id: 'prac-gd2-reading-1',
    stage: 2,
    skill: 'Reading',
    unitTitle: 'Complete IELTS 5.0–6.5 & Collins Reading — Bẫy True / False / Not Given',
    summaryNotes: [
      'TRUE: Thông tin trong bài PARAPHRASE lại hoàn toàn câu hỏi.',
      'FALSE: Thông tin trong bài TRÁI NGƯỢC trực tiếp với câu hỏi (chú ý các từ phủ định, so sánh, lượng từ: all, only, never).',
      'NOT GIVEN: Không có thông tin xác nhận đúng hay sai (đừng tự suy diễn bằng kiến thức ngoài!).',
    ],
    questions: [
      {
        question: 'Bài đọc ghi: "Some researchers believe the new vaccine may reduce symptoms." Câu hỏi: "All scientists agree the vaccine completely cures the disease." → Đáp án là:',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 1,
        explanation: '"All scientists agree" trái ngược với "Some researchers believe", và "completely cures" trái với "may reduce symptoms" → FALSE.',
      },
      {
        question: 'Bài đọc ghi: "The museum opened in 1995 and attracts 2 million visitors annually." Câu hỏi: "The museum is the most popular tourist attraction in the city." → Đáp án là:',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 2,
        explanation: 'Bài chỉ nêu số lượng khách (2 triệu) chứ không hề so sánh nhất ("the most popular") với các điểm khác → NOT GIVEN.',
      },
    ],
  },
  {
    id: 'prac-gd3-writing-1',
    stage: 3,
    skill: 'Writing',
    unitTitle: 'IELTS Advantage Writing & Simon 24 Ideas — Tư duy cấu trúc đoạn PEEL',
    summaryNotes: [
      'P (Point): Câu chủ đề nêu trực tiếp luận điểm (không vòng vo).',
      'E (Explain): Giải thích cơ chế Nguyên nhân → Hệ quả theo logic nhân quả.',
      'E (Example): Ví dụ cụ thể (thực tế hoặc giả định hợp lý).',
      'L (Link): Chốt lại liên hệ với câu hỏi đề bài.',
    ],
    questions: [
      {
        question: 'Câu nào sau đây đạt tiêu chuẩn Academic Writing Task 2 (tránh văn nói & tuyệt đối hóa)?',
        options: [
          'Nowadays, everybody knows that cars are super bad for the earth.',
          'Private vehicles are widely recognized as a major contributor to urban air pollution.',
          'In my opinion, I think cars destroy 100% of our environment.',
          'Cars make the air dirty and people get sick easily.',
        ],
        correctIndex: 1,
        explanation: 'Dùng ngôn ngữ khách quan ("widely recognized as"), từ vựng học thuật ("a major contributor to urban air pollution") và tránh tuyệt đối hóa 100%.',
      },
      {
        question: 'Trong Writing Task 1 (Biểu đồ), khi mô tả 2 số liệu đối lập nhau ở cùng một năm, từ nối nào chuẩn nhất?',
        options: ['Therefore', 'In addition', 'Whereas / By contrast', 'For instance'],
        correctIndex: 2,
        explanation: '"Whereas" hoặc "By contrast" dùng để đối chiếu hai xu hướng/số liệu trái ngược.',
      },
    ],
  },
  {
    id: 'prac-gd4-cam-1',
    stage: 4,
    skill: 'Reading',
    unitTitle: 'Cambridge IELTS 15–20 — Chiến thuật Paraphrase & Quản lý 60 phút',
    summaryNotes: [
      'Phân bổ thời gian chuẩn: Passage 1 (15 phút) → Passage 2 (20 phút) → Passage 3 (25 phút).',
      'Luôn gạch chân từ khóa khó thay thế (Tên riêng, Năm, Số liệu, Thuật ngữ) để định vị đoạn văn trong 10 giây.',
      'Mọi câu trả lời đúng đều đi qua 1 lớp Paraphrase (đồng nghĩa / đổi từ loại / chủ động ↔ bị động).',
    ],
    questions: [
      {
        question: 'Cụm từ "a dramatic surge in urban dwellers" trong bài đọc đồng nghĩa với cụm nào ở câu hỏi?',
        options: [
          'a slight drop in rural populations',
          'a sharp increase in the number of city residents',
          'a gradual decline in city infrastructure',
          'a stable trend in suburban housing',
        ],
        correctIndex: 1,
        explanation: '"dramatic surge" = "sharp increase"; "urban dwellers" = "city residents".',
      },
    ],
  },
];

export function getPracticeSetForDoc(stage: 1 | 2 | 3 | 4, skill: IeltsSkill): DailyPracticeSet {
  const exact = BUILTIN_PRACTICE_SETS.find((p) => p.stage === stage && p.skill === skill);
  if (exact) return exact;
  const bySkill = BUILTIN_PRACTICE_SETS.find((p) => p.skill === skill);
  if (bySkill) return bySkill;
  const byStage = BUILTIN_PRACTICE_SETS.find((p) => p.stage === stage);
  return byStage || BUILTIN_PRACTICE_SETS[0];
}
