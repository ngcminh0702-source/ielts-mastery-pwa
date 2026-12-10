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
  estimatedMinutes: number;
  summaryNotes: string[];
  readingPassage?: string;
  questions: QuizQuestion[];
  outputTask: {
    type: 'writing' | 'speaking';
    prompt: string;
    checklist: string[];
  };
}

export const BUILTIN_PRACTICE_SETS: DailyPracticeSet[] = [
  {
    id: 'prac-gd1-grammar-1',
    stage: 1,
    skill: 'Grammar',
    unitTitle: 'English Grammar in Use — Tổng hợp Thì, Câu bị động & Mệnh đề quan hệ (10 câu)',
    estimatedMinutes: 30,
    summaryNotes: [
      'Present Simple: [S + V(s/es)] → Sự thật hiển nhiên, quy luật, biểu đồ tĩnh.',
      'Present Perfect: [S + have/has + V3/ed] → Kéo dài từ quá khứ đến hiện tại (since / for / recently).',
      'Passive Voice: [S + be + V3/ed] → Dùng khi nhấn mạnh đối tượng chịu tác động (rất hay gặp trong Task 1 Process).',
      'Relative Clause: [which / that / where / whose] → Nối 2 câu đơn thành câu phức ăn điểm Grammatical Range.',
    ],
    questions: [
      {
        question: 'The proportion of people using public transport _____ steadily since 2020.',
        options: ['increased', 'has increased', 'increases', 'is increasing'],
        correctIndex: 1,
        explanation: 'Có "since 2020" (kéo dài từ quá khứ đến hiện tại) → Present Perfect ("has increased").',
      },
      {
        question: 'Water _____ at 100 degrees Celsius under standard atmospheric pressure.',
        options: ['is boiling', 'boiled', 'boils', 'has boiled'],
        correctIndex: 2,
        explanation: 'Quy luật khoa học hiển nhiên → Present Simple ("boils").',
      },
      {
        question: 'Currently, more young graduates _____ remote jobs instead of traditional office roles.',
        options: ['seek', 'are seeking', 'sought', 'have sought'],
        correctIndex: 1,
        explanation: 'Có "Currently" chỉ xu hướng đang diễn ra → Present Continuous ("are seeking").',
      },
      {
        question: 'Between 2010 and 2015, carbon emissions _____ by nearly 15%.',
        options: ['have risen', 'rise', 'rose', 'had risen'],
        correctIndex: 2,
        explanation: 'Mốc thời gian kết thúc hoàn toàn trong quá khứ ("Between 2010 and 2015") → Past Simple ("rose").',
      },
      {
        question: 'Once the raw materials are collected, they _____ to the recycling plant.',
        options: ['transport', 'are transported', 'transporting', 'have transported'],
        correctIndex: 1,
        explanation: 'Chủ ngữ "they" (vật liệu) bị tác động → Câu bị động hiện tại đơn ("are transported").',
      },
      {
        question: 'The city _____ I grew up has undergone rapid urbanization.',
        options: ['which', 'where', 'who', 'whose'],
        correctIndex: 1,
        explanation: 'Thay thế cho trạng ngữ chỉ nơi chốn ("in that city") → dùng "where".',
      },
      {
        question: 'Students _____ parents encourage reading tend to perform better academically.',
        options: ['who', 'whom', 'whose', 'which'],
        correctIndex: 2,
        explanation: 'Chỉ sở hữu ("parents of those students") → dùng "whose".',
      },
      {
        question: 'If governments _____ more in renewable energy, air quality would improve.',
        options: ['invest', 'invested', 'had invested', 'will invest'],
        correctIndex: 1,
        explanation: 'Mệnh đề chính dùng "would improve" → Điều kiện loại 2 → Mệnh đề If chia V2/ed ("invested").',
      },
      {
        question: 'Not only _____ traffic congestion, but cycling also improves public health.',
        options: ['it reduces', 'does it reduce', 'reduces it', 'is it reduce'],
        correctIndex: 1,
        explanation: 'Đảo ngữ với "Not only" ở đầu câu → mượn trợ động từ "does" đảo lên trước chủ ngữ "it".',
      },
      {
        question: '_____ by rising housing costs, many young adults choose to live with their parents.',
        options: ['Facing', 'Faced', 'To face', 'Have faced'],
        correctIndex: 1,
        explanation: 'Rút gọn mệnh đề bị động ("Because they are faced with...") → dùng V3/ed ("Faced").',
      },
    ],
    outputTask: {
      type: 'writing',
      prompt: 'Viết 3–5 câu mô tả thói quen học tập hoặc xu hướng sử dụng phương tiện công cộng ở thành phố bạn, bắt buộc dùng ít nhất 1 câu Hiện tại hoàn thành và 1 câu Điều kiện loại 2 hoặc Đảo ngữ.',
      checklist: ['Dùng đúng thì Present Perfect (since/for)', 'Có ít nhất 1 câu phức / điều kiện', 'Kiểm tra chia động từ số ít/nhiều'],
    },
  },
  {
    id: 'prac-gd1-vocab-1',
    stage: 1,
    skill: 'Vocab',
    unitTitle: 'Phrasal Verbs & Academic Vocab Lab — 10 câu thực chiến IELTS',
    estimatedMinutes: 30,
    summaryNotes: [
      'put off = postpone (trì hoãn) | put forward = propose (đề xuất)',
      'take into account = consider (cân nhắc) | turn out = prove to be (hóa ra là)',
      'mitigate = giảm nhẹ tác hại | exacerbate = làm trầm trọng thêm',
      'indispensable = không thể thiếu | sedentary lifestyle = lối sống ít vận động',
    ],
    questions: [
      {
        question: 'Many couples decide to _____ having children until they achieve financial stability.',
        options: ['put forward', 'put off', 'turn out', 'take up'],
        correctIndex: 1,
        explanation: '"put off" = trì hoãn (= postpone).',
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
      {
        question: 'Strict emission laws are needed to _____ the impacts of global warming.',
        options: ['exacerbate', 'mitigate', 'prohibit', 'neglect'],
        correctIndex: 1,
        explanation: '"mitigate" = giảm nhẹ (tác hại/rủi ro).',
      },
      {
        question: 'Unplanned urbanization will _____ traffic congestion and housing shortages.',
        options: ['alleviate', 'mitigate', 'exacerbate', 'compensate'],
        correctIndex: 2,
        explanation: '"exacerbate" = làm trầm trọng thêm một vấn đề.',
      },
      {
        question: 'Several practical solutions have been _____ by urban planners.',
        options: ['put forward', 'put off', 'turned down', 'made up'],
        correctIndex: 0,
        explanation: '"put forward" = đề xuất (giải pháp, kế hoạch).',
      },
      {
        question: 'Governments must take decisive steps to _____ single-use plastics.',
        options: ['put up with', 'get rid of', 'look forward to', 'run out of'],
        correctIndex: 1,
        explanation: '"get rid of" = loại bỏ (= eliminate).',
      },
      {
        question: 'Digital literacy has become an _____ skill in the modern labor market.',
        options: ['obsolete', 'indispensable', 'arbitrary', 'redundant'],
        correctIndex: 1,
        explanation: '"indispensable" = không thể thiếu được.',
      },
      {
        question: 'Extra evening classes cannot always _____ a lack of quality sleep.',
        options: ['make up for', 'put up with', 'come down with', 'cut down on'],
        correctIndex: 0,
        explanation: '"make up for" = bù đắp cho.',
      },
      {
        question: 'A _____ lifestyle combined with fast food increases obesity rates.',
        options: ['vigorous', 'sedentary', 'strenuous', 'sustainable'],
        correctIndex: 1,
        explanation: '"sedentary lifestyle" = lối sống ngồi nhiều, ít vận động.',
      },
    ],
    outputTask: {
      type: 'speaking',
      prompt: 'Nói trong 1–2 phút về chủ đề: "What environmental problems exist in your city and how can we mitigate them?" (Cố gắng dùng: mitigate, exacerbate, get rid of, put forward).',
      checklist: ['Dùng ít nhất 2 từ/cụm từ vừa học', 'Nêu rõ Nguyên nhân → Giải pháp', 'Thu âm và nghe lại phát âm âm cuối'],
    },
  },
  {
    id: 'prac-gd1-listening-1',
    stage: 1,
    skill: 'Listening',
    unitTitle: 'Basic IELTS Listening & Bẫy Section 1–4 (10 câu)',
    estimatedMinutes: 30,
    summaryNotes: [
      'Cẩn thận bẫy tự sửa (Self-correction): "Actually, let’s make it..." / "Oh sorry, I meant...".',
      'Bẫy loại trừ (Distractor): Người nói nhắc cả 3 phương án A, B, C nhưng chỉ 1 phương án thỏa điều kiện hiện tại.',
      'Chú ý giới hạn từ (NO MORE THAN TWO WORDS AND/OR A NUMBER) và chính tả số ít/nhiều.',
    ],
    questions: [
      {
        question: '"The fee is £45... oh wait, that was last year, now it is £55." Đáp án đúng là:',
        options: ['£45', '£55', '£40', '£50'],
        correctIndex: 1,
        explanation: 'Thông tin sau từ chuyển ý ("oh wait, now it is...") mới là đáp án đúng.',
      },
      {
        question: 'Khi nghe đánh vần tên đường "Double L", bạn phải viết:',
        options: ['L', 'LL', 'W', '2L'],
        correctIndex: 1,
        explanation: '"Double + chữ cái" nghĩa là 2 chữ cái giống nhau đứng cạnh nhau.',
      },
      {
        question: '"I used to live in Manchester, then moved to Leeds, and I’m currently based in York." Hiện tại người nói sống ở đâu?',
        options: ['Manchester', 'Leeds', 'York', 'London'],
        correctIndex: 2,
        explanation: '"used to" (quá khứ), "then" (sau đó), "currently" (hiện tại) → York.',
      },
      {
        question: 'Nếu đề yêu cầu "NO MORE THAN TWO WORDS", đáp án nào bị tính là SAI dù đúng nghĩa?',
        options: ['library card', 'public transport', 'the central library', 'student discount'],
        correctIndex: 2,
        explanation: '"the central library" có 3 từ, vi phạm giới hạn tối đa 2 từ.',
      },
      {
        question: 'Trong âm đọc số: "thirteen" (13) và "thirty" (30) khác nhau rõ nhất ở:',
        options: ['Trọng âm (thirTEEN vs THIRty)', 'Âm đầu /θ/', 'Không có điểm khác', 'Âm /r/'],
        correctIndex: 0,
        explanation: '-teen nhấn âm tiết cuối và kéo dài /iː/, còn -ty nhấn âm đầu.',
      },
      {
        question: '"We originally planned the trip for 14th May, but due to rain we postponed it by one week." Ngày đi mới là:',
        options: ['7th May', '14th May', '21st May', '28th May'],
        correctIndex: 2,
        explanation: '14th May + 1 tuần (7 ngày) = 21st May.',
      },
      {
        question: '"The museum is free for children, £8 for students, and £12 for adults." Giá vé cho sinh viên là:',
        options: ['Free', '£8', '£12', '£20'],
        correctIndex: 1,
        explanation: 'Đọc đúng đối tượng được hỏi (students → £8).',
      },
      {
        question: 'Khi nghe số điện thoại "oh-seven-seven-double-four", dãy số là:',
        options: ['07744', '0744', '0774', '070744'],
        correctIndex: 0,
        explanation: '"oh" = 0, "seven-seven" = 77, "double-four" = 44 → 07744.',
      },
      {
        question: '"Unlike the morning session which is full, the afternoon workshop still has 5 places." Buổi nào còn chỗ?',
        options: ['Morning', 'Afternoon', 'Evening', 'Cả hai'],
        correctIndex: 1,
        explanation: 'Morning đã full, Afternoon còn 5 chỗ.',
      },
      {
        question: 'Trước khi băng chạy Section 1, việc quan trọng nhất trong 30 giây đọc đề là:',
        options: [
          'Dịch toàn bộ trang giấy sang tiếng Việt',
          'Gạch chân từ khóa & dự đoán loại từ cần điền (Danh từ/Số/Tên riêng)',
          'Nhắm mắt thư giãn',
          'Đoán bừa đáp án trước',
        ],
        correctIndex: 1,
        explanation: 'Dự đoán loại từ (N, Adj, Number) giúp tai bắt đúng từ khóa khi audio chạy.',
      },
    ],
    outputTask: {
      type: 'speaking',
      prompt: 'Đọc to 5 câu chứa số liệu và ngày tháng bằng tiếng Anh (ví dụ: £55, 21st May, 07744-82910, 14th vs 40th) và ghi âm để tự kiểm tra trọng âm -teen / -ty.',
      checklist: ['Phát âm rõ trọng âm thirTEEN vs THIRty', 'Đọc rõ đuôi -th ở ngày tháng'],
    },
  },
  {
    id: 'prac-gd2-reading-1',
    stage: 2,
    skill: 'Reading',
    unitTitle: 'Complete IELTS & Collins Reading — Luyện T/F/NG & Paraphrase (10 câu)',
    estimatedMinutes: 35,
    summaryNotes: [
      'TRUE: Khớp nghĩa hoàn toàn thông qua Paraphrase.',
      'FALSE: Trái ngược trực tiếp (để ý lượng từ: all, only, never, always, more than).',
      'NOT GIVEN: Không có cơ sở khẳng định đúng hay sai trong bài (tuyệt đối không suy diễn).',
    ],
    questions: [
      {
        question: 'Bài: "Some researchers believe the vaccine may reduce symptoms." | Đề: "All scientists agree the vaccine completely cures the disease."',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 1,
        explanation: '"Some" ≠ "All" và "reduce symptoms" ≠ "completely cures" → FALSE.',
      },
      {
        question: 'Bài: "The museum opened in 1995 and attracts 2 million visitors annually." | Đề: "The museum is the most popular attraction in the city."',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 2,
        explanation: 'Không có thông tin so sánh nhất với các điểm khác → NOT GIVEN.',
      },
      {
        question: 'Bài: "Electric buses have replaced 40% of diesel buses in Oslo." | Đề: "Nearly half of Oslo’s diesel buses are no longer in use, replaced by electric ones."',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 0,
        explanation: '40% = nearly half; replaced = no longer in use → TRUE.',
      },
      {
        question: 'Cụm "a dramatic surge in urban dwellers" trong bài đọc đồng nghĩa với:',
        options: [
          'a slight drop in rural populations',
          'a sharp increase in the number of city residents',
          'a gradual decline in city infrastructure',
          'a stable trend in suburban housing',
        ],
        correctIndex: 1,
        explanation: '"dramatic surge" = "sharp increase"; "urban dwellers" = "city residents".',
      },
      {
        question: 'Cụm "financially viable" trong bài đọc gần nghĩa nhất với:',
        options: ['Quá đắt đỏ', 'Khả thi về mặt tài chính', 'Bị phá sản', 'Miễn phí hoàn toàn'],
        correctIndex: 1,
        explanation: '"viable" = khả thi, có thể thực hiện thành công.',
      },
      {
        question: 'Bài: "Before 1990, solar panels were too costly for household use." | Đề: "Solar panels became affordable for families prior to 1990."',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 1,
        explanation: '"too costly" (quá đắt) trái ngược với "affordable" (phải chăng) → FALSE.',
      },
      {
        question: 'Bài: "Dr. Smith spent ten years studying Arctic penguins." | Đề: "Dr. Smith enjoyed his time in the Arctic."',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 2,
        explanation: 'Bài chỉ nói thời gian nghiên cứu (10 năm), không đề cập cảm xúc ("enjoyed") → NOT GIVEN.',
      },
      {
        question: 'Từ nối "Conversely" ở đầu đoạn văn báo hiệu điều gì?',
        options: ['Ví dụ minh họa', 'Kết quả tiếp theo', 'Ý kiến trái ngược / đối lập', 'Tóm tắt lại'],
        correctIndex: 2,
        explanation: '"Conversely" = Ngược lại, báo hiệu sự tương phản.',
      },
      {
        question: 'Trong dạng Matching Headings, chiến thuật tối ưu nhất là:',
        options: [
          'Đọc từng từ từ đầu đến cuối rồi mới xem Headings',
          'Đọc câu chủ đề (1-2 câu đầu) + câu kết đoạn để nắm ý chính, loại trừ dần',
          'Chỉ tìm 1 từ trùng khớp giữa Heading và đoạn văn',
          'Làm Passage 3 trước',
        ],
        correctIndex: 1,
        explanation: 'Tránh bẫy trùng từ khóa; nắm ý chính toàn đoạn qua câu chủ đề và mạch logic.',
      },
      {
        question: 'Phân bổ thời gian chuẩn cho 3 Passage Reading (tổng 60 phút) là:',
        options: ['20 - 20 - 20', '15 - 20 - 25', '25 - 20 - 15', '10 - 15 - 35'],
        correctIndex: 1,
        explanation: 'Passage 1 dễ nhất (15p), Passage 2 trung bình (20p), Passage 3 khó và dài nhất (25p).',
      },
    ],
    outputTask: {
      type: 'writing',
      prompt: 'Chọn 2 câu bị sai ở trên, viết lại bằng ngôn ngữ của bạn (Paraphrase) để ghi nhớ cặp từ đồng nghĩa (ví dụ: surge = sharp increase, costly = unaffordable).',
      checklist: ['Ghi lại các bẫy đã mắc vào Error Log', 'Paraphrase ít nhất 2 cụm từ học thuật'],
    },
  },
  {
    id: 'prac-gd3-writing-1',
    stage: 3,
    skill: 'Writing',
    unitTitle: 'IELTS Advantage Writing & Simon Ideas — Tư duy Academic & PEEL (8 câu)',
    estimatedMinutes: 40,
    summaryNotes: [
      'Cấu trúc đoạn thân bài PEEL: Point → Explain (Logic nhân quả) → Example → Link.',
      'Tránh văn nói (kids, a lot of, super bad, 100%) và tránh dùng đại từ "I/we/you" quá nhiều ở thân bài.',
      'Task 1 bắt buộc phải có Overview nêu 2-3 đặc điểm nổi bật nhất (không chứa số liệu chi tiết).',
    ],
    questions: [
      {
        question: 'Câu nào đạt chuẩn Academic Writing Task 2?',
        options: [
          'Nowadays, everybody knows that cars are super bad for the earth.',
          'Private vehicles are widely recognized as a major contributor to urban air pollution.',
          'In my opinion, I think cars destroy 100% of our environment.',
          'Cars make the air dirty and people get sick easily.',
        ],
        correctIndex: 1,
        explanation: 'Dùng ngôn ngữ khách quan, từ vựng học thuật và tránh tuyệt đối hóa.',
      },
      {
        question: 'Trong Writing Task 1, phần Overview KHÔNG nên chứa yếu tố nào?',
        options: ['Xu hướng chung (tăng/giảm)', 'Điểm cao nhất / thấp nhất', 'Số liệu phần trăm chi tiết từng năm', 'Sự tương phản lớn nhất'],
        correctIndex: 2,
        explanation: 'Số liệu chi tiết để ở 2 đoạn Body; Overview chỉ nêu bức tranh tổng quan.',
      },
      {
        question: 'Từ nối nào dùng để đối chiếu 2 số liệu trái ngược nhau?',
        options: ['Therefore', 'In addition', 'Whereas / By contrast', 'For instance'],
        correctIndex: 2,
        explanation: '"Whereas / By contrast" diễn tả sự đối lập.',
      },
      {
        question: 'Để nâng cấp cụm "solve the problem" lên Band 7.0+, bạn có thể viết:',
        options: ['fix the bad thing', 'address / tackle the issue', 'make the problem go away', 'do something about it'],
        correctIndex: 1,
        explanation: '"address/tackle the issue" là collocation chuẩn học thuật.',
      },
      {
        question: 'Với đề "To what extent do you agree or disagree?", bố cục an toàn và logic nhất là:',
        options: [
          'Chỉ viết 1 đoạn Body duy nhất',
          'Nêu lập trường rõ ở Mở bài + 2 đoạn Body triển khai 2 luận điểm ủng hộ lập trường đó (hoặc Balanced 40/60)',
          'Không cần Kết bài',
          'Viết 4 đoạn Body mỗi đoạn 2 dòng',
        ],
        correctIndex: 1,
        explanation: 'Lập trường nhất quán từ Intro → Body → Conclusion giúp tối đa điểm Task Response & Coherence.',
      },
      {
        question: 'Từ nào diễn tả "tăng vọt" (dùng cho biểu đồ Task 1)?',
        options: ['plummeted', 'fluctuated', 'soared / surged', 'remained stagnant'],
        correctIndex: 2,
        explanation: '"soar / surge" = tăng vọt; "plummet" = giảm mạnh; "stagnant" = đi ngang.',
      },
      {
        question: 'Câu nào bị lỗi Comma Splice (nối 2 mệnh đề độc lập chỉ bằng dấu phẩy)?',
        options: [
          'Cities are growing rapidly, and infrastructure is under pressure.',
          'Cities are growing rapidly, infrastructure is under pressure.',
          'Because cities are growing rapidly, infrastructure is under pressure.',
          'Cities are growing rapidly; consequently, infrastructure is under pressure.',
        ],
        correctIndex: 1,
        explanation: 'Hai mệnh đề độc lập không thể nối chỉ bằng dấu phẩy; phải dùng ", and", ";", hoặc tách câu.',
      },
      {
        question: 'Đoạn văn Task 2 chuẩn PEEL nên dài khoảng bao nhiêu từ?',
        options: ['30-40 từ', '90-110 từ', '250 từ', '15 từ'],
        correctIndex: 1,
        explanation: 'Mỗi Body ~90–110 từ đủ sâu để đạt Task Response 6.5–7.5 mà vẫn kịp thời gian 40 phút.',
      },
    ],
    outputTask: {
      type: 'writing',
      prompt: 'Viết 1 đoạn thân bài PEEL hoàn chỉnh (90–110 từ) cho đề: "Some people believe that governments should invest more in public transport than in building new roads. To what extent do you agree?"',
      checklist: ['Câu 1 (Point): Nêu trực tiếp luận điểm', 'Câu 2–3 (Explain): Giải thích Nguyên nhân → Hệ quả', 'Câu 4 (Example): Ví dụ cụ thể', 'Bấm chấm bài bằng Gemini AI'],
    },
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
