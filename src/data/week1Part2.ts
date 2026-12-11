import { DuolingoLessonNode } from './duolingoPath';

export const WEEK_1_PART_2: DuolingoLessonNode[] = [
  // =========================================================================
  // NGÀY 4 (LESSON 04): Past Simple, Phrasal Verb GET & History of Bicycles
  // =========================================================================
  {
    lessonNumber: 4,
    stage: 1,
    unitTitle: 'Tuần 1 — Nền tảng Thì Hiện tại & Nghe Số/Tên',
    title: 'LESSON 04: Past Simple (Irregular Verbs), GET & History of Bicycles',
    sourceBook: 'Grammar in Use + Phrasal Verbs in Use + Basic Listening',
    sections: [
      {
        id: 'w1-d4-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR (PAST SIMPLE)',
        skill: 'Grammar',
        logicTips: [
          'Past Simple [S + V2/ed]: Mốc thời gian đã kết thúc hoàn toàn (yesterday, in 2010, between 2010 and 2015, ten years ago).',
          'Động từ bất quy tắc IELTS Task 1: rise → rose | fall → fell | grow → grew | build → built | spend → spent | become → became.',
          'Phủ định & Nghi vấn: didn\'t + V0 | Did + S + V0? (Động từ quay về nguyên mẫu).',
        ],
        exercises: [
          { kind: 'fill', prompt: 'Chia quá khứ đơn của "rise":', sentenceWithBlank: 'Between 2010 and 2015, sales _____ (rise) sharply by 20%.', acceptedAnswers: ['rose'], explanation: 'rise → rose.' },
          { kind: 'fill', prompt: 'Chia quá khứ đơn của "fall":', sentenceWithBlank: 'In 2018, car imports _____ (fall) from 50,000 to 35,000.', acceptedAnswers: ['fell'], explanation: 'fall → fell.' },
          { kind: 'fill', prompt: 'Chia quá khứ đơn của "grow":', sentenceWithBlank: 'The city’s population _____ (grow) rapidly in the 1990s.', acceptedAnswers: ['grew'], explanation: 'grow → grew.' },
          { kind: 'fill', prompt: 'Chia phủ định quá khứ đơn của "use":', sentenceWithBlank: 'People _____ (not use) smartphones fifty years ago.', acceptedAnswers: ["didn't use", 'did not use'], explanation: 'didn\'t + V0 ("use").' },
          { kind: 'order', prompt: 'Ghép câu hỏi Past Simple:', targetSentence: 'When did the city build the first metro line', explanation: 'Wh- + did + S + V0.' },
          { kind: 'mcq', prompt: 'Chọn câu đúng ngữ pháp:', options: ['Did she went to London last year?', 'Did she go to London last year?', 'Did she goes to London last year?', 'Was she go to London last year?'], correctIndex: 1, explanation: 'Sau "Did" dùng động từ nguyên mẫu "go".' },
          { kind: 'fill', prompt: 'Chia quá khứ đơn của "spend":', sentenceWithBlank: 'Last year, the government _____ (spend) $2 billion on education.', acceptedAnswers: ['spent'], explanation: 'spend → spent.' },
          { kind: 'fill', prompt: 'Chia quá khứ đơn của BE (số nhiều):', sentenceWithBlank: 'Solar panels _____ (be) too expensive in 1985.', acceptedAnswers: ['were'], explanation: 'Chủ ngữ số nhiều "Solar panels" → "were".' },
        ],
      },
      {
        id: 'w1-d4-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY (GET)',
        skill: 'Vocab',
        logicTips: [
          'get rid of = loại bỏ (= eliminate) | get over = vượt qua (khó khăn/bệnh tật).',
          'get along with = hòa thuận với | get used to + V-ing = quen với việc gì.',
        ],
        exercises: [
          { kind: 'fill', prompt: 'Điền từ hoàn thành "loại bỏ":', sentenceWithBlank: 'Cities must get _____ of single-use plastics.', acceptedAnswers: ['rid'], explanation: 'get rid of = loại bỏ.' },
          { kind: 'mcq', prompt: '"It took him months to get over the injury." Nghĩa của "get over" là:', options: ['loại bỏ', 'vượt qua, hồi phục', 'quen với', 'bắt đầu'], correctIndex: 1, explanation: 'get over = vượt qua / bình phục.' },
          { kind: 'order', prompt: 'Ghép câu dùng "get used to":', targetSentence: 'New students quickly get used to living independently', explanation: 'get used to + V-ing = dần quen với việc gì.' },
          { kind: 'fill', prompt: 'Điền giới từ ("hòa thuận"): ', sentenceWithBlank: 'She gets _____ well with all her colleagues.', acceptedAnswers: ['along', 'on'], explanation: 'get along/on well with = hòa thuận với.' },
          { kind: 'mcq', prompt: 'Từ nào nghĩa là "ổn định, không thay đổi" (dùng cho biểu đồ)?', options: ['plummeted', 'stable', 'soared', 'volatile'], correctIndex: 1, explanation: 'remain stable = giữ nguyên ổn định.' },
        ],
      },
      {
        id: 'w1-d4-listening',
        sectionLabel: 'SECTION 03: LISTENING (DATES & TIME)',
        skill: 'Listening',
        logicTips: [
          'a quarter past = +15 phút | half past = +30 phút | a quarter to = -15 phút.',
          'postpone by one week = lùi 7 ngày | bring forward by 2 days = đẩy sớm 2 ngày.',
        ],
        exercises: [
          { kind: 'listen', prompt: 'Nghe giờ khởi hành chính xác:', audioText: 'The train leaves at a quarter past seven, not half past seven.', options: ['7:15', '7:30', '6:45'], correctIndex: 0, explanation: 'a quarter past seven = 7:15.' },
          { kind: 'listen', prompt: 'Nghe ngày thi mới:', audioText: 'The exam was scheduled for June 10th, but it has been postponed by one week.', options: ['June 3rd', 'June 10th', 'June 17th'], correctIndex: 2, explanation: 'June 10th + 7 ngày = June 17th.' },
          { kind: 'listen', prompt: 'Nghe năm xây dựng bảo tàng (chỉ gõ số):', audioText: 'The old museum was built in nineteen eighty four.', sentenceWithBlank: 'Built in: _____', acceptedAnswers: ['1984'], explanation: 'nineteen eighty four = 1984.' },
          { kind: 'listen', prompt: 'Nghe giờ đóng cửa thư viện cuối tuần:', audioText: 'On weekdays we close at nine p.m., but on Sundays we close at a quarter to six.', options: ['5:45 p.m.', '6:15 p.m.', '9:00 p.m.'], correctIndex: 0, explanation: 'a quarter to six = 5:45.' },
        ],
      },
      {
        id: 'w1-d4-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: ['Đọc bài "History of Bicycles" và chú ý các mốc năm quá khứ.'],
        readingPassage: {
          title: 'A Brief History of Bicycles',
          paragraphs: [
            'The first bicycle-like machine appeared in Germany in 1817. Created by Baron Karl von Drais, it had two wooden wheels and no pedals. Riders pushed it forward with their feet on the ground.',
            'In the 1860s, French inventors added pedals to the front wheel, making cycling much faster. Later, in 1885, John Kemp Starley designed the "safety bicycle" with two equal-sized wheels and a chain drive. This design became the foundation of all modern bicycles.',
          ],
          glossary: [
            { term: 'pedals', meaning: 'bàn đạp' },
            { term: 'foundation', meaning: 'nền tảng' },
          ],
        },
        exercises: [
          { kind: 'mcq', prompt: 'The 1817 machine had pedals on the front wheel.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex: 1, explanation: 'Máy năm 1817 không có bàn đạp ("no pedals") → FALSE.' },
          { kind: 'fill', prompt: 'Điền năm thiết kế "safety bicycle" (chỉ gõ số):', sentenceWithBlank: 'John Kemp Starley designed the safety bicycle in _____ .', acceptedAnswers: ['1885'], explanation: 'Đoạn 2: "in 1885, John Kemp Starley designed..."' },
          { kind: 'mcq', prompt: 'Who added pedals to the front wheel in the 1860s?', options: ['German engineers', 'French inventors', 'British riders'], correctIndex: 1, explanation: 'Đoạn 2: "French inventors added pedals...".' },
          { kind: 'order', prompt: 'Ghép câu tóm tắt bài đọc:', targetSentence: 'The safety bicycle became the foundation of modern bicycles', explanation: 'Chú ý động từ quá khứ "became".' },
        ],
      },
      {
        id: 'w1-d4-writing',
        sectionLabel: 'SECTION 05: WRITING (TASK 1 PAST DATA)',
        skill: 'Writing',
        logicTips: ['Mô tả số liệu quá khứ dùng: rose from X to Y, fell by Z%, remained stable.'],
        writingPrompt: 'Write 3–4 sentences describing this past trend: In 2010, bicycle sales were 10,000. In 2015, they rose to 18,000. In 2020, they fell slightly to 16,000.',
        exercises: [
          { kind: 'order', prompt: 'Ghép câu mô tả số liệu Task 1:', targetSentence: 'Bicycle sales rose sharply from ten thousand to eighteen thousand', explanation: 'rose from X to Y.' },
        ],
      },
    ],
  },

  // =========================================================================
  // NGÀY 5 (LESSON 05): Present Perfect vs Past Simple, TURN/MAKE & Form Listening
  // =========================================================================
  {
    lessonNumber: 5,
    stage: 1,
    unitTitle: 'Tuần 1 — Nền tảng Thì Hiện tại & Nghe Số/Tên',
    title: 'LESSON 05: Present Perfect vs Past Simple, TURN/MAKE & Form Listening',
    sourceBook: 'Grammar in Use + Phrasal Verbs in Use + Basic Listening',
    sections: [
      {
        id: 'w1-d5-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR (PRESENT PERFECT)',
        skill: 'Grammar',
        logicTips: [
          'Present Perfect [have/has + V3/ed]: Hành động bắt đầu ở quá khứ kéo dài đến hiện tại (since, for, recently, over the last 10 years).',
          'Phân biệt: "In 2015" (đã đóng) → Past Simple | "Since 2015" (nối tới nay) → Present Perfect.',
        ],
        exercises: [
          { kind: 'fill', prompt: 'Chia động từ "increase" với "since 2015":', sentenceWithBlank: 'Online shopping _____ (increase) dramatically since 2015.', acceptedAnswers: ['has increased'], explanation: '"since 2015" + số ít → "has increased".' },
          { kind: 'mcq', prompt: 'Chọn câu ĐÚNG:', options: ['In 2019, the city has built a new park.', 'In 2019, the city built a new park.', 'Since 2019, the city built a new park.', 'Since 2019, the city builds a new park.'], correctIndex: 1, explanation: '"In 2019" là mốc đóng → Past Simple ("built").' },
          { kind: 'fill', prompt: 'Điền "since" hoặc "for":', sentenceWithBlank: 'They have lived in Hanoi _____ ten years.', acceptedAnswers: ['for'], explanation: 'for + khoảng thời gian (ten years); since + mốc thời gian.' },
          { kind: 'fill', prompt: 'Điền "since" hoặc "for":', sentenceWithBlank: 'Air quality has improved _____ 2021.', acceptedAnswers: ['since'], explanation: 'since + mốc năm (2021).' },
          { kind: 'order', prompt: 'Ghép câu Present Perfect chuẩn IELTS:', targetSentence: 'Technology has transformed how people communicate over the past decade', explanation: 'over the past decade → Present Perfect.' },
          { kind: 'fill', prompt: 'Chia V3 của "grow":', sentenceWithBlank: 'The number of remote workers has _____ (grow) rapidly.', acceptedAnswers: ['grown'], explanation: 'grow - grew - grown.' },
          { kind: 'mcq', prompt: 'Chọn thì đúng: "Have you ever _____ to London?"', options: ['go', 'went', 'been', 'was'], correctIndex: 2, explanation: 'Have + S + ever + V3 ("been").' },
        ],
      },
      {
        id: 'w1-d5-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY (TURN & MAKE)',
        skill: 'Vocab',
        logicTips: [
          'turn out = hóa ra là | turn down = từ chối (= reject) | make up for = bù đắp | make progress = tiến bộ.',
        ],
        exercises: [
          { kind: 'mcq', prompt: '"She turned down the job offer." Nghĩa của "turned down" là:', options: ['chấp nhận', 'từ chối', 'hóa ra', 'bù đắp'], correctIndex: 1, explanation: 'turn down = từ chối.' },
          { kind: 'fill', prompt: 'Điền giới từ ("hóa ra là"): ', sentenceWithBlank: 'The new policy turned _____ to be very successful.', acceptedAnswers: ['out'], explanation: 'turn out = hóa ra là.' },
          { kind: 'order', prompt: 'Ghép câu dùng "make up for":', targetSentence: 'Extra evening classes cannot make up for a lack of sleep', explanation: 'make up for = bù đắp cho.' },
          { kind: 'fill', prompt: 'Điền động từ ("tiến bộ"): ', sentenceWithBlank: 'With daily practice, you will _____ rapid progress.', acceptedAnswers: ['make'], explanation: 'Collocation chuẩn: make progress.' },
        ],
      },
      {
        id: 'w1-d5-listening',
        sectionLabel: 'SECTION 03: LISTENING (FORM COMPLETION)',
        skill: 'Listening',
        logicTips: ['Luôn kiểm tra giới hạn từ (NO MORE THAN TWO WORDS) và chính tả danh từ số ít/nhiều.'],
        exercises: [
          { kind: 'listen', prompt: 'Nghe tên thành viên mới và điền họ (chú ý đánh vần):', audioText: 'The member name is Anna Carter, C A R T E R.', sentenceWithBlank: 'Anna _____', acceptedAnswers: ['carter', 'Carter'], explanation: 'C - A - R - T - E - R.' },
          { kind: 'listen', prompt: 'Nghe gói tập gym được chọn:', audioText: 'We have silver and gold memberships. I will take the gold membership for six months.', options: ['Silver (6 months)', 'Gold (6 months)', 'Gold (12 months)'], correctIndex: 1, explanation: 'Gold membership for 6 months.' },
          { kind: 'listen', prompt: 'Nghe phí đăng ký thành viên (chỉ gõ số):', audioText: 'There is a registration fee of twenty five pounds.', sentenceWithBlank: 'Registration fee: £_____', acceptedAnswers: ['25'], explanation: 'twenty five = 25.' },
          { kind: 'mcq', prompt: 'Với yêu cầu "NO MORE THAN TWO WORDS AND/OR A NUMBER", đáp án nào ĐÚNG?', options: ['a small green card', '15 May', 'at the main office'], correctIndex: 1, explanation: '"15 May" gồm 1 số + 1 từ (hợp lệ).' },
        ],
      },
      {
        id: 'w1-d5-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: ['Đọc bài về Oslo và luyện kỹ năng tìm từ đồng nghĩa (Synonyms).'],
        readingPassage: {
          title: 'Green Transport in Oslo',
          paragraphs: [
            'Since 2015, Oslo has invested heavily in electric public transport. Today, electric buses have replaced 40 percent of diesel buses, noticeably reducing urban noise.',
            'City officials have also expanded cycling lanes and restricted private cars in the city center, making the air cleaner for pedestrians.',
          ],
        },
        exercises: [
          { kind: 'mcq', prompt: 'Oslo started investing in electric public transport in 2015.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex: 0, explanation: '"Since 2015" → TRUE.' },
          { kind: 'fill', prompt: 'Tìm từ trong bài đọc đồng nghĩa với "limited / controlled" (bắt đầu bằng r...):', sentenceWithBlank: 'Officials have _____ private cars in the city center.', acceptedAnswers: ['restricted'], explanation: 'restrict = hạn chế.' },
          { kind: 'mcq', prompt: 'Who benefits directly from cleaner air in the city center?', options: ['Pedestrians', 'Truck drivers', 'Airlines'], correctIndex: 0, explanation: 'Đoạn 2: "making the air cleaner for pedestrians".' },
        ],
      },
      {
        id: 'w1-d5-speaking',
        sectionLabel: 'SECTION 05: SPEAKING (HOMETOWN CHANGES)',
        skill: 'Speaking',
        logicTips: ['Dùng Present Perfect để mô tả sự thay đổi của quê hương bạn trong 5 năm qua.'],
        speakingModels: [
          { question: 'Has your hometown changed much in recent years?', sampleAnswer: 'Yes, it has changed dramatically. Over the past five years, the city has built new metro lines and expanded green parks, which has improved residents’ quality of life.' },
        ],
        exercises: [
          { kind: 'order', prompt: 'Ghép câu Speaking:', targetSentence: 'My hometown has changed dramatically over the past five years', explanation: 'Hiện tại hoàn thành mô tả sự thay đổi kéo dài tới hiện tại.' },
        ],
      },
    ],
  },

  // =========================================================================
  // NGÀY 6 (LESSON 06): Passive Voice (Process), Environment Vocab & Recycling
  // =========================================================================
  {
    lessonNumber: 6,
    stage: 1,
    unitTitle: 'Tuần 1 — Nền tảng Thì Hiện tại & Nghe Số/Tên',
    title: 'LESSON 06: Passive Voice (Process), Environment Vocab & Recycling',
    sourceBook: 'Grammar in Use + Phrasal Verbs + Basic Listening',
    sections: [
      {
        id: 'w1-d6-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR (PASSIVE VOICE)',
        skill: 'Grammar',
        logicTips: [
          'Công thức Bị động: [S (chịu tác động)] + [am/is/are/was/were + V3/ed].',
          'Modal Passive: [should / can / must + be + V3/ed]. Cực kỳ quan trọng cho Task 1 Process & Task 2.',
        ],
        exercises: [
          { kind: 'order', prompt: 'Ghép câu bị động quy trình:', targetSentence: 'Once collected, the plastic bottles are transported to a factory', explanation: 'plastic bottles (số nhiều) → are transported.' },
          { kind: 'fill', prompt: 'Chia bị động hiện tại đơn của "sort" (phân loại):', sentenceWithBlank: 'Next, the bottles _____ (sort) by color.', acceptedAnswers: ['are sorted'], explanation: 'bottles (số nhiều) → are sorted.' },
          { kind: 'fill', prompt: 'Chia bị động quá khứ đơn của "build":', sentenceWithBlank: 'The recycling plant _____ (build) in 2016.', acceptedAnswers: ['was built'], explanation: 'plant (số ít) + 2016 → was built.' },
          { kind: 'mcq', prompt: 'Chuyển sang bị động: "Governments must ban toxic chemicals."', options: ['Toxic chemicals must banned.', 'Toxic chemicals must be banned.', 'Toxic chemicals must being banned.'], correctIndex: 1, explanation: 'Modal + be + V3/ed.' },
          { kind: 'fill', prompt: 'Chia bị động với "can":', sentenceWithBlank: 'Glass bottles can _____ (recycle) many times.', acceptedAnswers: ['be recycled'], explanation: 'can + be + recycled.' },
          { kind: 'order', prompt: 'Ghép câu bị động Task 2:', targetSentence: 'Strict emission laws should be enforced by local authorities', explanation: 'should be enforced.' },
        ],
      },
      {
        id: 'w1-d6-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY (ENVIRONMENT)',
        skill: 'Vocab',
        logicTips: [
          'mitigate = giảm nhẹ ≠ exacerbate = làm trầm trọng thêm | sustainable = bền vững | toxic = độc hại.',
        ],
        exercises: [
          { kind: 'fill', prompt: 'Điền động từ nghĩa là "làm trầm trọng thêm":', sentenceWithBlank: 'Plastic waste will _____ marine pollution.', acceptedAnswers: ['exacerbate'], explanation: 'exacerbate = làm tệ hơn.' },
          { kind: 'mcq', prompt: 'Từ nào trái nghĩa với "exacerbate"?', options: ['worsen', 'mitigate', 'ignore'], correctIndex: 1, explanation: 'mitigate = giảm nhẹ.' },
          { kind: 'order', prompt: 'Ghép câu dùng "mitigate":', targetSentence: 'Strict laws are needed to mitigate the effects of climate change', explanation: 'mitigate the effects of...' },
          { kind: 'fill', prompt: 'Điền tính từ nghĩa là "bền vững":', sentenceWithBlank: 'Solar power is a _____ source of energy.', acceptedAnswers: ['sustainable'], explanation: 'sustainable = bền vững.' },
        ],
      },
      {
        id: 'w1-d6-listening',
        sectionLabel: 'SECTION 03: LISTENING (PROCESS STEPS)',
        skill: 'Listening',
        logicTips: ['Nghe các từ nối thứ tự: First, After that, Once, Finally.'],
        exercises: [
          { kind: 'listen', prompt: 'Nghe bước đầu tiên của quy trình tái chế giấy:', audioText: 'First, used paper is collected from homes and offices, and then it is washed to remove ink.', options: ['Sorted by size', 'Collected from homes and offices', 'Packed into boxes'], correctIndex: 1, explanation: 'Bước 1: is collected from homes and offices.' },
          { kind: 'listen', prompt: 'Nghe xem giấy được rửa để loại bỏ chất gì:', audioText: 'The paper is mixed with water and washed to remove ink and glue.', sentenceWithBlank: 'Remove _____ and glue.', acceptedAnswers: ['ink'], explanation: 'remove ink = loại bỏ mực in.' },
        ],
      },
      {
        id: 'w1-d6-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: ['Đọc quy trình tái chế chai nhựa và điền từ vào chỗ trống.'],
        readingPassage: {
          title: 'How Plastic Bottles Are Recycled',
          paragraphs: [
            'First, used plastic bottles are collected and taken to a recycling center, where they are sorted by color. Next, the bottles are washed and crushed into small plastic flakes.',
            'Finally, these clean flakes are melted and turned into pellets, which can be used to manufacture new bottles or clothing fibers.',
          ],
        },
        exercises: [
          { kind: 'fill', prompt: 'Điền từ từ bài đọc (tối đa 1 từ):', sentenceWithBlank: 'After washing, the bottles are crushed into small plastic _____ .', acceptedAnswers: ['flakes'], explanation: 'Đoạn 1: "crushed into small plastic flakes".' },
          { kind: 'mcq', prompt: 'What are the melted flakes turned into?', options: ['Paper', 'Pellets', 'Glass'], correctIndex: 1, explanation: 'Đoạn 2: "turned into pellets".' },
        ],
      },
      {
        id: 'w1-d6-writing',
        sectionLabel: 'SECTION 05: WRITING (PROCESS)',
        skill: 'Writing',
        logicTips: ['Viết 4 câu mô tả quy trình tái chế chai nhựa dùng câu bị động & từ nối First, Next, Finally.'],
        writingPrompt: 'Summarize the 4 steps of plastic bottle recycling in 4 sentences using Passive Voice.',
        exercises: [
          { kind: 'order', prompt: 'Ghép câu kết quy trình:', targetSentence: 'Finally, the clean flakes are melted into new pellets', explanation: 'are melted = bị động hiện tại đơn.' },
        ],
      },
    ],
  },

  // =========================================================================
  // NGÀY 7 (LESSON 07): TỔNG KẾT TUẦN 1 (30% REVIEW & MINI-TEST)
  // =========================================================================
  {
    lessonNumber: 7,
    stage: 1,
    unitTitle: 'Tuần 1 — Tổng kết 30% & Checkpoint Tuần 1',
    title: 'LESSON 07: Tổng kết Tuần 1 (4 Thì + Bị động + Phrasal Verbs + Mini-Test)',
    sourceBook: 'Tổng hợp Tuần 1 (30% Review)',
    sections: [
      {
        id: 'w1-d7-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR CHECKPOINT',
        skill: 'Grammar',
        logicTips: ['Kiểm tra lại toàn bộ 4 thì (Simple Present, Continuous, Past Simple, Present Perfect) & Bị động.'],
        exercises: [
          { kind: 'mcq', prompt: 'Câu nào ĐÚNG?', options: ['This\'s a good idea.', 'This is a good idea.', 'Yes, she\'s.', 'People doesn\'t like it.'], correctIndex: 1, explanation: 'Không viết tắt "This\'s"; "Yes, she is."; "People don\'t...".' },
          { kind: 'fill', prompt: 'Chia động từ "rise":', sentenceWithBlank: 'Since 2019, electric car sales _____ (rise) sharply.', acceptedAnswers: ['have risen'], explanation: '"Since 2019" + sales (số nhiều) → have risen.' },
          { kind: 'fill', prompt: 'Chia bị động quá khứ:', sentenceWithBlank: 'The bridge _____ (build) in 2005.', acceptedAnswers: ['was built'], explanation: 'Mốc 2005 + bị động → was built.' },
          { kind: 'mcq', prompt: 'Chọn câu đúng Stative Verb:', options: ['I am knowing him well.', 'I know him well.', 'I knowing him well.'], correctIndex: 1, explanation: 'know không chia -ing.' },
          { kind: 'order', prompt: 'Ghép câu bị động Modal:', targetSentence: 'Single-use plastics should be banned by governments', explanation: 'should be banned.' },
        ],
      },
      {
        id: 'w1-d7-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY CHECKPOINT',
        skill: 'Vocab',
        logicTips: ['Ôn lại 5 động từ gốc Tuần 1: PUT, TAKE, GET, TURN, MAKE.'],
        exercises: [
          { kind: 'mcq', prompt: 'Chọn cặp đồng nghĩa ĐÚNG:', options: ['put off = propose', 'put forward = postpone', 'get rid of = eliminate', 'turn down = accept'], correctIndex: 2, explanation: 'get rid of = eliminate (loại bỏ).' },
          { kind: 'fill', prompt: 'Điền động từ ("giảm nhẹ"): ', sentenceWithBlank: 'Laws are needed to _____ climate risks.', acceptedAnswers: ['mitigate'], explanation: 'mitigate = giảm nhẹ.' },
          { kind: 'fill', prompt: 'Điền giới từ ("chịu đựng"): ', sentenceWithBlank: 'We cannot put _____ with loud noise every night.', acceptedAnswers: ['up'], explanation: 'put up with = chịu đựng.' },
        ],
      },
      {
        id: 'w1-d7-listening',
        sectionLabel: 'SECTION 03: LISTENING CHECKPOINT',
        skill: 'Listening',
        logicTips: ['Tổng kiểm tra bẫy số, spelling và self-correction.'],
        exercises: [
          { kind: 'listen', prompt: 'Nghe và gõ số tiền hiện tại:', audioText: 'The ticket was thirty pounds, sorry, it is thirteen pounds for students.', sentenceWithBlank: 'Student ticket: £_____', acceptedAnswers: ['13'], explanation: 'thirty (30) bị sửa thành thirteen (13).' },
          { kind: 'listen', prompt: 'Nghe tên đường và gõ lại:', audioText: 'The address is 12 Oak Road, O A K.', sentenceWithBlank: '_____ Road', acceptedAnswers: ['oak', 'Oak'], explanation: 'O - A - K = Oak.' },
        ],
      },
      {
        id: 'w1-d7-reading',
        sectionLabel: 'SECTION 04: READING CHECKPOINT',
        skill: 'Reading',
        logicTips: ['Đọc đoạn tổng kết và phân biệt TRUE / FALSE / NOT GIVEN.'],
        readingPassage: {
          title: 'Daily 90-Minute Habits',
          paragraphs: [
            'Research on skill acquisition shows that consistent 90-minute daily sessions are far more effective than cramming for six hours once a week.',
            'Spaced repetition at intervals of 1, 3, 7, 14, and 30 days helps transfer new vocabulary from short-term to long-term memory.',
          ],
        },
        exercises: [
          { kind: 'mcq', prompt: 'Cramming six hours once a week is more effective than daily 90-minute sessions.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex: 1, explanation: 'Bài ghi 90 phút mỗi ngày hiệu quả hơn nhiều → FALSE.' },
          { kind: 'mcq', prompt: 'Spaced repetition helps move vocabulary to long-term memory.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex: 0, explanation: 'Khớp trực tiếp đoạn 2 → TRUE.' },
        ],
      },
      {
        id: 'w1-d7-speaking',
        sectionLabel: 'SECTION 05: REVIEW & ERROR LOG',
        skill: 'Speaking',
        logicTips: ['Hoàn thành Tuần 1! Hãy vào tab Ôn tập SRS để ôn thẻ đến hạn và ghi lại lỗi hay sai tuần này vào Error Log.'],
        speakingModels: [
          { question: 'How do you keep yourself motivated when learning English?', sampleAnswer: 'I follow a structured 90-minute daily routine and track my vocabulary using spaced repetition, which helps me see steady progress every week.' },
        ],
        exercises: [
          { kind: 'order', prompt: 'Ghép câu tổng kết Tuần 1:', targetSentence: 'Consistent daily practice builds a solid foundation for IELTS', explanation: 'Chúc mừng bạn đã hoàn thành Tuần 1!' },
        ],
      },
    ],
  },
];
