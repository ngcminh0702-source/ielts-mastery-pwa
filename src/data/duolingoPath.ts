import { IeltsSkill } from '../types';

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

export interface LessonSection {
  id: string;
  sectionLabel: string; // e.g. 'SECTION 01: GRAMMAR'
  skill: IeltsSkill;
  logicTips: string[];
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

export interface DuolingoLessonNode {
  lessonNumber: number;
  stage: 1 | 2 | 3 | 4;
  unitTitle: string;
  title: string;
  sourceBook: string;
  sections: LessonSection[];
}

export const DUOLINGO_LESSONS: DuolingoLessonNode[] = [
  {
    lessonNumber: 1,
    stage: 1,
    unitTitle: 'Tháng 1 — GĐ 1: Nền tảng (9 tháng → IELTS 6.5)',
    title: 'LESSON 01: Simple Present, Contractions, Vocab Learning & Ice Hotel',
    sourceBook: 'Grammar in Use + Phrasal/Vocab + Basic Listening',
    sections: [
      {
        id: 'l1-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR',
        skill: 'Grammar',
        logicTips: [
          'Động từ BE hiện tại đơn: I + am | He/She/It/Số ít + is | We/You/They/Số nhiều + are.',
          'Viết tắt (Contractions): Không viết tắt với "is" nếu từ đứng trước kết thúc bằng -s, -se, -ce, -ge, -ze, -sh, -ch, -x (VD: "This is", không dùng "This\'s").',
          'Câu hỏi Yes/No & Wh-: Đảo am/is/are lên trước chủ ngữ. Short Yes answer KHÔNG viết tắt ("Yes, she is", không dùng "Yes, she\'s").',
        ],
        exercises: [
          {
            kind: 'fill',
            prompt: 'Điền dạng đúng của động từ BE:',
            sentenceWithBlank: 'A vet _____ an animal doctor.',
            acceptedAnswers: ['is', "'s"],
            explanation: '"A vet" là danh từ số ít → dùng "is".',
          },
          {
            kind: 'mcq',
            prompt: 'Câu nào KHÔNG được phép viết tắt với "\'s"?',
            options: ['The cat is hungry.', 'Your dog is cute.', 'This is a cute cat.', 'There is a pet store.'],
            correctIndex: 2,
            explanation: '"This" kết thúc bằng "-s" → không viết tắt thành "This\'s".',
          },
          {
            kind: 'fill',
            prompt: 'Điền dạng phủ định rút gọn của BE:',
            sentenceWithBlank: 'Today is my daughter\'s birthday. It _____ a holiday.',
            acceptedAnswers: ["isn't", 'is not', "'s not"],
            explanation: 'Phủ định với chủ ngữ "It" → "isn\'t" hoặc "is not".',
          },
          {
            kind: 'order',
            prompt: 'Sắp xếp câu hỏi Wh- với động từ BE:',
            targetSentence: 'Why is it important to choose the right pet',
            explanation: 'Cấu trúc: [Wh-word] + [is/are] + [S] + [Adj] + [to V].',
          },
          {
            kind: 'mcq',
            prompt: 'Chọn câu trả lời ngắn (Short Answer) đúng ngữ pháp cho "Is your daughter responsible?":',
            options: ["Yes, she's.", 'Yes, she is.', 'Yes, is she.', "No, she isn't not."],
            correctIndex: 1,
            explanation: 'Short Yes answer bắt buộc viết đầy đủ: "Yes, she is." (không viết tắt).',
          },
          {
            kind: 'fill',
            prompt: 'Chia động từ Simple Present (chú ý chủ ngữ số ít/nhiều):',
            sentenceWithBlank: 'Usually, a bee colony _____ (have) one queen.',
            acceptedAnswers: ['has'],
            explanation: '"a bee colony" là danh từ tập hợp số ít → "has".',
          },
          {
            kind: 'fill',
            prompt: 'Điền dạng phủ định Simple Present ("A spider makes a web. An insect _____ a web."):',
            sentenceWithBlank: 'An insect _____ (not make) a web.',
            acceptedAnswers: ["doesn't make", 'does not make'],
            explanation: 'Chủ ngữ số ít "An insect" → mượn trợ động từ "doesn\'t" + V0 ("make").',
          },
          {
            kind: 'order',
            prompt: 'Ghép câu dùng danh động từ (Gerund làm chủ ngữ):',
            targetSentence: 'Eating food waste on the ground cleans the environment',
            explanation: 'Chủ ngữ là V-ing ("Eating...") luôn chia động từ số ít ("cleans").',
          },
        ],
      },
      {
        id: 'l1-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY',
        skill: 'Vocab',
        logicTips: [
          'gist = ý chính tổng quát (general meaning) | go through = đọc kỹ từ đầu đến cuối.',
          'put off = trì hoãn | take into account = cân nhắc | enthusiastic (adj) → enthusiasm (n).',
        ],
        exercises: [
          {
            kind: 'fill',
            prompt: 'Thay thế cụm in nghiêng bằng 1 từ đồng nghĩa (gợi ý: g___): "I understood the general meaning of the text."',
            sentenceWithBlank: 'I understood the _____ of the text.',
            acceptedAnswers: ['gist'],
            explanation: '"the gist" = ý chính tổng quát.',
          },
          {
            kind: 'fill',
            prompt: 'Điền dạng danh từ của "ENCOURAGE":',
            sentenceWithBlank: 'He gave me a lot of _____ (ENCOURAGE).',
            acceptedAnswers: ['encouragement'],
            explanation: 'Sau "a lot of" cần danh từ: encourage (v) → encouragement (n).',
          },
          {
            kind: 'fill',
            prompt: 'Điền trạng từ của "ACCURATE":',
            sentenceWithBlank: 'My mother speaks English very _____ (ACCURATE).',
            acceptedAnswers: ['accurately'],
            explanation: 'Bổ nghĩa cho động từ "speaks" dùng trạng từ: accurately.',
          },
          {
            kind: 'mcq',
            prompt: 'Từ nào đồng nghĩa với "making you annoyed because you cannot do something you want"?',
            options: ['encouraging', 'obvious', 'frustrating', 'enthusiastic'],
            correctIndex: 2,
            explanation: '"frustrating" = gây bực bội, nản lòng.',
          },
          {
            kind: 'order',
            prompt: 'Ghép câu dùng Phrasal Verb "go through" (xem kỹ lại):',
            targetSentence: 'Can we go through the text again together',
            explanation: 'go through sth = đọc/kiểm tra kỹ lại từ đầu đến cuối.',
          },
        ],
      },
      {
        id: 'l1-listening',
        sectionLabel: 'SECTION 03: LISTENING',
        skill: 'Listening',
        logicTips: [
          'Nghe kỹ từ chuyển ý (but, actually, oh sorry) để tránh bẫy Self-correction.',
          'Chú ý giới hạn từ và thông tin cụ thể (giờ giấc, tên tổ chức, số tuần).',
        ],
        exercises: [
          {
            kind: 'listen',
            prompt: 'Nghe hội thoại và chọn giờ tàu rời bến đến Manchester:',
            audioText: 'The train to Manchester usually leaves at eleven thirty, oh sorry, today there is a delay so it leaves at eleven forty five.',
            options: ['11:30', '11:45', '11:50', '11:15'],
            correctIndex: 1,
            explanation: '11:30 là lịch thường ngày; hôm nay bị trễ nên tàu chạy lúc 11:45.',
          },
          {
            kind: 'listen',
            prompt: 'Nghe thông báo khóa học thứ Bảy và điền số tuần (chỉ gõ số):',
            audioText: 'The Saturday youth course normally runs for eight weeks, and the closest location is the central park.',
            sentenceWithBlank: 'Length of course: _____ weeks',
            acceptedAnswers: ['8', 'eight'],
            explanation: 'Khóa học kéo dài 8 tuần (eight weeks).',
          },
          {
            kind: 'listen',
            prompt: 'Nghe câu nói về ban nhạc Krispy và chọn đáp án đúng:',
            audioText: 'When Nick and Mel started writing music together, they were influenced by different kinds of music.',
            options: [
              'They disagreed about the style they should have.',
              'They did not want to be the same as other bands.',
              'They were influenced by different kinds of music.',
            ],
            correctIndex: 2,
            explanation: 'Nghe khớp trực tiếp: "influenced by different kinds of music".',
          },
          {
            kind: 'listen',
            prompt: 'Nghe và điền chính xác giá vé sinh viên (chỉ gõ số):',
            audioText: 'Tickets cost twelve pounds for adults, but only eight pounds for students.',
            sentenceWithBlank: 'Student ticket: £_____',
            acceptedAnswers: ['8', 'eight'],
            explanation: '12 pounds là vé người lớn, 8 pounds là vé sinh viên.',
          },
        ],
      },
      {
        id: 'l1-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: [
          'Đọc bài ngắn "The Ice Hotel" ngay bên dưới rồi trả lời Comprehension & Idioms.',
          'Chú ý 3 cụm Idioms trong bài: be into (= enjoy), check in, made (out) of.',
        ],
        readingPassage: {
          title: 'The Ice Hotel (Quebec, Canada)',
          paragraphs: [
            'If you like snow and ice, maybe you should stay at the Ice Hotel in Quebec, Canada. But, you can only check in to this hotel during the winter. Why? Because this hotel is made entirely of ice and snow!',
            'This amazing hotel is built every December. It has 32 rooms, and 80 people can stay there each night. The hotel has a movie theater, an art gallery, and a church. In fact, all the furniture, art, lights, and even plates and drinking glasses are made of ice.',
            'However, all the guests keep their winter coats on! Because of all the ice, the temperature inside the hotel is always between -2 and -5°C. Surprisingly, sleeping is not a problem in the freezing cold hotel rooms. Every guest gets a special cold-weather sleeping bag and some fur blankets. These keep them cozy and warm until morning.',
          ],
          glossary: [
            { term: 'during', meaning: 'trong suốt khoảng thời gian' },
            { term: 'be into', meaning: 'yêu thích, hứng thú với (= enjoy)' },
            { term: 'check in', meaning: 'làm thủ tục nhận phòng' },
            { term: 'cozy', meaning: 'ấm áp và dễ chịu' },
          ],
        },
        exercises: [
          {
            kind: 'mcq',
            prompt: 'What is the main idea of this reading?',
            options: [
              'How the Ice Hotel is built',
              'What makes the Ice Hotel special',
              'Why the Ice Hotel is made of ice',
              'The price of staying at the Ice Hotel',
            ],
            correctIndex: 1,
            explanation: 'Bài đọc giới thiệu tổng quan những điểm đặc biệt khiến Ice Hotel nổi tiếng.',
          },
          {
            kind: 'mcq',
            prompt: 'Why is sleeping NOT a problem at the Ice Hotel?',
            options: [
              'The rooms are heated to 20°C.',
              'The temperature is -2°C.',
              'The sleeping bags and fur blankets keep guests warm.',
              'The furniture is made of wood.',
            ],
            correctIndex: 2,
            explanation: 'Đoạn 3: "Every guest gets a special cold-weather sleeping bag and some fur blankets. These keep them cozy and warm."',
          },
          {
            kind: 'mcq',
            prompt: 'What do you think happens to this hotel in the spring?',
            options: ['It freezes.', 'It melts.', 'It stays open all year.', 'It moves to another city.'],
            correctIndex: 1,
            explanation: 'Khách sạn làm hoàn toàn bằng băng tuyết nên mùa xuân ấm lên sẽ tan chảy (melts).',
          },
          {
            kind: 'fill',
            prompt: 'Điền Idiom phù hợp: "He _____ J.K. Rowling. He has every book she has written."',
            sentenceWithBlank: 'He _____ J.K. Rowling.',
            acceptedAnswers: ['is into', "'s into"],
            explanation: '"be into" = rất thích, đam mê ai/cái gì.',
          },
          {
            kind: 'fill',
            prompt: 'Điền Idiom phù hợp: "Look at that house! What is it _____?"',
            sentenceWithBlank: 'What is it _____?',
            acceptedAnswers: ['made of', 'made out of'],
            explanation: '"be made (out) of" = được làm từ chất liệu gì.',
          },
        ],
      },
      {
        id: 'l1-speaking',
        sectionLabel: 'SECTION 05: SPEAKING (PART 1)',
        skill: 'Speaking',
        logicTips: [
          'Công thức 3 câu Speaking Part 1: 1. Trả lời thẳng → 2. Giải thích/Tần suất → 3. Ví dụ cụ thể.',
          'Luyện đọc to các câu trả lời mẫu bên dưới rồi thu âm lại để kiểm tra âm cuối.',
        ],
        speakingModels: [
          {
            question: 'Do you have many friends? [Why/Why not?]',
            sampleAnswer:
              'I have more than 10 close friends, though I used to have over 30 in my school days. With the passage of time, the number plummeted, but I prefer keeping a small circle of supportive friends.',
          },
          {
            question: 'How often do you go out with friends?',
            sampleAnswer:
              'I meet my friends almost twice a week. I love to spend my weekends with them, watch movies, and discuss different topics.',
          },
          {
            question: 'Which is more important to you, friends or family?',
            sampleAnswer:
              'To be honest, family comes first. The bond between family members is stronger, though good friends also make life worth living.',
          },
        ],
        exercises: [
          {
            kind: 'order',
            prompt: 'Ghép câu trả lời Speaking Part 1 tự nhiên (từ mẫu trên):',
            targetSentence: 'I mostly hang out with two or three close buddies',
            explanation: 'Cụm ăn điểm Speaking: "hang out with close buddies".',
          },
          {
            kind: 'listen',
            prompt: 'Nghe câu mẫu Speaking và chọn đúng câu bạn nghe được:',
            audioText: 'To be honest, family comes first because the bond is stronger.',
            options: [
              'To be honest, friends come first because the bond is stronger.',
              'To be honest, family comes first because the bond is stronger.',
              'To be honest, family comes last because we are busy.',
            ],
            correctIndex: 1,
            explanation: 'Cụm mở đầu tự nhiên: "To be honest, family comes first...".',
          },
        ],
      },
    ],
  },
  {
    lessonNumber: 2,
    stage: 1,
    unitTitle: 'Tháng 1 — GĐ 1: Nền tảng (9 tháng → IELTS 6.5)',
    title: 'LESSON 02: Past Simple vs Present Perfect, Phrasal Verbs & Reading T/F/NG',
    sourceBook: 'Grammar in Use + Phrasal Verbs in Use + Basic Listening',
    sections: [
      {
        id: 'l2-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR',
        skill: 'Grammar',
        logicTips: [
          'Past Simple [V2/ed]: Mốc thời gian đã đóng hoàn toàn (in 2010, between 2010 and 2015).',
          'Present Perfect [have/has + V3]: Nối quá khứ với hiện tại (since, for, over the past 5 years).',
        ],
        exercises: [
          {
            kind: 'fill',
            prompt: 'Chia động từ "rise" ở Quá khứ đơn:',
            sentenceWithBlank: 'Between 2010 and 2015, unemployment _____ (rise) by 12%.',
            acceptedAnswers: ['rose'],
            explanation: 'Quá khứ đơn của "rise" là "rose".',
          },
          {
            kind: 'order',
            prompt: 'Ghép câu Hiện tại hoàn thành chuẩn Task 1:',
            targetSentence: 'Public transport usage has increased steadily since 2020',
            explanation: 'Có "since 2020" → has increased.',
          },
          {
            kind: 'fill',
            prompt: 'Chia bị động quá khứ đơn:',
            sentenceWithBlank: 'The bridge _____ (build) in 1998 to connect two districts.',
            acceptedAnswers: ['was built'],
            explanation: '"in 1998" + bị động → "was built".',
          },
        ],
      },
      {
        id: 'l2-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY',
        skill: 'Vocab',
        logicTips: [
          'put off = trì hoãn | put forward = đề xuất | get rid of = loại bỏ | turn out = hóa ra là.',
        ],
        exercises: [
          {
            kind: 'fill',
            prompt: 'Điền từ hoàn thành "loại bỏ":',
            sentenceWithBlank: 'Cities should get _____ of single-use plastics.',
            acceptedAnswers: ['rid'],
            explanation: 'get rid of = loại bỏ.',
          },
          {
            kind: 'order',
            prompt: 'Ghép câu dùng "take into account":',
            targetSentence: 'Policymakers must take environmental costs into account',
            explanation: 'take [something] into account = cân nhắc.',
          },
        ],
      },
      {
        id: 'l2-listening',
        sectionLabel: 'SECTION 03: LISTENING',
        skill: 'Listening',
        logicTips: ['Nghe đánh vần Double letters & số điện thoại ("oh" = 0).'],
        exercises: [
          {
            kind: 'listen',
            prompt: 'Nghe số điện thoại và gõ lại dãy số:',
            audioText: 'My number is oh seven seven double four eight two.',
            sentenceWithBlank: 'Phone: _____',
            acceptedAnswers: ['0774482'],
            explanation: 'oh (0) - 77 - double 4 (44) - 82.',
          },
        ],
      },
      {
        id: 'l2-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: ['Đọc đoạn ngắn về Urbanization và trả lời T/F/NG.'],
        readingPassage: {
          title: 'Urbanization & Public Transit',
          paragraphs: [
            'Over the past two decades, rapid urbanization has forced many major cities to rethink their transport systems. In Oslo, electric buses have replaced 40 percent of diesel buses, reducing urban noise and air pollution.',
            'However, some experts argue that electric vehicles alone cannot solve traffic congestion unless cities also invest in metro lines and cycling lanes.',
          ],
        },
        exercises: [
          {
            kind: 'mcq',
            prompt: 'Nearly half of Oslo’s diesel buses have been replaced by electric ones.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctIndex: 0,
            explanation: '40 percent = nearly half → TRUE.',
          },
          {
            kind: 'mcq',
            prompt: 'All experts agree electric vehicles alone can completely solve traffic congestion.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            correctIndex: 1,
            explanation: 'Bài ghi "some experts argue that electric vehicles alone cannot solve traffic congestion" → FALSE.',
          },
        ],
      },
      {
        id: 'l2-speaking',
        sectionLabel: 'SECTION 05: SPEAKING & WRITING',
        skill: 'Writing',
        logicTips: ['Viết 2-3 câu về giao thông ở thành phố bạn, dùng 1 thì Quá khứ đơn và 1 thì Hiện tại hoàn thành.'],
        writingPrompt: 'Describe how public transport in your city has changed over the last 5 years (30–50 words).',
        exercises: [
          {
            kind: 'order',
            prompt: 'Ghép câu Academic Writing Task 2:',
            targetSentence: 'Investing in public transit significantly reduces urban air pollution',
            explanation: 'Câu chủ đề rõ ràng theo quan hệ Nhân - Quả.',
          },
        ],
      },
    ],
  },
  {
    lessonNumber: 3,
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

export function getDuolingoLesson(lessonNumber: number): DuolingoLessonNode {
  const idx = (Math.max(1, lessonNumber) - 1) % DUOLINGO_LESSONS.length;
  return DUOLINGO_LESSONS[idx];
}
