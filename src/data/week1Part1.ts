import { DuolingoLessonNode } from './duolingoPath';

export const WEEK_1_PART_1: DuolingoLessonNode[] = [
  // NGÀY 1 (LESSON 01): Be Simple Present, Contractions, Vocab Learning & Ice Hotel
  {
    lessonNumber: 1,
    stage: 1,
    unitTitle: 'Tuần 1 — Nền tảng Thì Hiện tại & Nghe Số/Tên',
    title: 'LESSON 01: Be Simple Present, Vocab Learning & The Ice Hotel',
    sourceBook: 'Grammar in Use + Vocab Learning + Basic Listening',
    sections: [
      {
        id: 'w1-d1-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR',
        skill: 'Grammar',
        logicTips: [
          'Động từ BE hiện tại đơn: I + am | He/She/It/Số ít + is | We/You/They/Số nhiều + are.',
          'Contractions (Viết tắt): Không viết tắt với "is" nếu từ trước kết thúc bằng -s, -se, -ce, -ge, -ze, -sh, -ch, -x (VD: "This is", không dùng "This\'s").',
          'Short Yes answer KHÔNG viết tắt ("Yes, she is", không dùng "Yes, she\'s"). Wh-Questions: [Wh-] + [am/is/are] + [S]?',
        ],
        exercises: [
          { kind: 'fill', prompt: 'Điền động từ BE:', sentenceWithBlank: 'A vet _____ an animal doctor.', acceptedAnswers: ['is', "'s"], explanation: '"A vet" là danh từ số ít → "is".' },
          { kind: 'fill', prompt: 'Điền động từ BE:', sentenceWithBlank: 'There _____ about 94 million pet cats in the U.S.', acceptedAnswers: ['are'], explanation: '"94 million pet cats" là số nhiều → "There are".' },
          { kind: 'mcq', prompt: 'Câu nào KHÔNG được viết tắt với "\'s"?', options: ['The cat is hungry.', 'Your dog is cute.', 'This is a cute cat.', 'There is a pet store.'], correctIndex: 2, explanation: '"This" kết thúc bằng "-s" → không viết tắt thành "This\'s".' },
          { kind: 'fill', prompt: 'Điền dạng phủ định rút gọn:', sentenceWithBlank: 'Today is my birthday. It _____ a holiday.', acceptedAnswers: ["isn't", 'is not', "'s not"], explanation: 'Phủ định với "It" → "isn\'t".' },
          { kind: 'fill', prompt: 'Điền dạng phủ định với I:', sentenceWithBlank: 'I am patient with dogs, but I _____ patient with cats.', acceptedAnswers: ["'m not", 'am not'], explanation: '"I am not" viết tắt là "I\'m not" (không có "amn\'t").' },
          { kind: 'order', prompt: 'Ghép câu hỏi Wh- với động từ BE:', targetSentence: 'Why is it important to choose the right pet', explanation: 'Cấu trúc: [Wh-word] + [is/are] + [S] + [Adj] + [to V].' },
          { kind: 'mcq', prompt: 'Short Yes Answer nào đúng cho "Is your daughter responsible?":', options: ["Yes, she's.", 'Yes, she is.', 'Yes, is she.', "No, she isn't not."], correctIndex: 1, explanation: 'Short Yes answer bắt buộc viết đầy đủ: "Yes, she is."' },
          { kind: 'fill', prompt: 'Hoàn thành câu hỏi Yes/No:', sentenceWithBlank: '_____ there a vet near here?', acceptedAnswers: ['is', 'Is'], explanation: '"a vet" số ít → "Is there...".' },
          { kind: 'fill', prompt: 'Hoàn thành câu trả lời ngắn phủ định:', sentenceWithBlank: 'Are you ready for a dog? — No, I _____ .', acceptedAnswers: ["'m not", 'am not'], explanation: 'Short No answer với I: "No, I\'m not."' },
          { kind: 'order', prompt: 'Ghép câu khẳng định với tính từ đuôi -ed:', targetSentence: 'The children are excited about the new puppy', explanation: '"excited" là tính từ miêu tả cảm xúc của người.' },
          { kind: 'fill', prompt: 'Điền Wh-word phù hợp (hỏi số lượng):', sentenceWithBlank: '_____ many dogs are there in your neighborhood?', acceptedAnswers: ['how', 'How'], explanation: 'Hỏi số lượng danh từ đếm được số nhiều → "How many".' },
          { kind: 'mcq', prompt: 'Chọn câu đúng ngữ pháp:', options: ['My dog and I am at the vet.', 'My dog and I are at the vet.', 'My dog and I is at the vet.', 'My dog and I be at the vet.'], correctIndex: 1, explanation: '"My dog and I" = chủ ngữ số nhiều (we) → "are".' },
        ],
      },
      {
        id: 'w1-d1-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY',
        skill: 'Vocab',
        logicTips: [
          'gist = ý chính tổng quát | go through = đọc kỹ lại | context = ngữ cảnh.',
          'Word family: enthusiastic (adj) → enthusiasm (n) | encourage (v) → encouragement (n) | accurate (adj) → accurately (adv).',
        ],
        exercises: [
          { kind: 'fill', prompt: 'Thay cụm "the general meaning" bằng 1 từ:', sentenceWithBlank: 'I understood the _____ of the text.', acceptedAnswers: ['gist'], explanation: '"gist" = ý chính tổng quát.' },
          { kind: 'fill', prompt: 'Điền danh từ của "ENCOURAGE":', sentenceWithBlank: 'He gave me a lot of _____ (ENCOURAGE).', acceptedAnswers: ['encouragement'], explanation: 'Sau "a lot of" cần danh từ: encouragement.' },
          { kind: 'fill', prompt: 'Điền trạng từ của "ACCURATE":', sentenceWithBlank: 'My mother speaks English very _____ (ACCURATE).', acceptedAnswers: ['accurately'], explanation: 'Bổ nghĩa cho động từ "speaks" → trạng từ "accurately".' },
          { kind: 'fill', prompt: 'Điền danh từ của "IMPROVE":', sentenceWithBlank: 'I think my English is making _____ (IMPROVE).', acceptedAnswers: ['improvement'], explanation: 'make improvement / progress = có sự tiến bộ.' },
          { kind: 'mcq', prompt: 'Từ nào nghĩa là "making you annoyed because you cannot do something"?', options: ['encouraging', 'obvious', 'frustrating', 'enthusiastic'], correctIndex: 2, explanation: '"frustrating" = gây bực bội, nản lòng.' },
          { kind: 'mcq', prompt: 'Từ nào trái nghĩa với "formal"?', options: ['official', 'informal', 'accurate', 'foreign'], correctIndex: 1, explanation: 'formal (trang trọng) ≠ informal (thân mật).' },
          { kind: 'order', prompt: 'Ghép câu dùng Phrasal Verb "go through":', targetSentence: 'Can we go through the text again together', explanation: 'go through sth = đọc/xem kỹ lại từ đầu đến cuối.' },
          { kind: 'fill', prompt: 'Điền tính từ từ "ENTHUSIASM":', sentenceWithBlank: 'I was very _____ when I started learning English.', acceptedAnswers: ['enthusiastic'], explanation: 'Sau "was very" cần tính từ: enthusiastic.' },
        ],
      },
      {
        id: 'w1-d1-listening',
        sectionLabel: 'SECTION 03: LISTENING',
        skill: 'Listening',
        logicTips: [
          'Nghe kỹ từ chuyển ý ("oh sorry", "actually", "but") để bắt bẫy tự sửa.',
          'Chú ý giới hạn từ và thông tin cụ thể (giờ giấc, số tuần, giá tiền).',
        ],
        exercises: [
          { kind: 'listen', prompt: 'Nghe giờ tàu rời bến đến Manchester:', audioText: 'The train to Manchester usually leaves at eleven thirty, oh sorry, today there is a delay so it leaves at eleven forty five.', options: ['11:30', '11:45', '11:50', '11:15'], correctIndex: 1, explanation: 'Hôm nay bị trễ nên tàu chạy lúc 11:45.' },
          { kind: 'listen', prompt: 'Nghe khóa học thứ Bảy và điền số tuần (chỉ gõ số):', audioText: 'The Saturday youth course normally runs for eight weeks at the central park.', sentenceWithBlank: 'Length of course: _____ weeks', acceptedAnswers: ['8', 'eight'], explanation: 'Khóa học kéo dài 8 tuần.' },
          { kind: 'listen', prompt: 'Nghe về ban nhạc Krispy và chọn đáp án đúng:', audioText: 'When Nick and Mel started writing music together, they were influenced by different kinds of music.', options: ['They disagreed about the style.', 'They wanted to be unique.', 'They were influenced by different kinds of music.'], correctIndex: 2, explanation: 'Nghe khớp trực tiếp: "influenced by different kinds of music".' },
          { kind: 'listen', prompt: 'Nghe giá vé sinh viên (chỉ gõ số):', audioText: 'Tickets cost twelve pounds for adults, but only eight pounds for students.', sentenceWithBlank: 'Student ticket: £_____', acceptedAnswers: ['8', 'eight'], explanation: '12 pounds là vé người lớn, 8 pounds là vé sinh viên.' },
          { kind: 'listen', prompt: 'Nghe nơi gặp mặt của hai người bạn:', audioText: 'Let us not meet at the cafe because it is noisy. Let us meet at the bus stop instead.', options: ['At the cafe', 'At the art gallery', 'At the bus stop'], correctIndex: 2, explanation: 'Họ bỏ qua cafe và hẹn gặp ở bus stop.' },
          { kind: 'listen', prompt: 'Nghe vị trí quyển sách hiện tại:', audioText: 'I thought I left my book on the desk, wait, here it is inside the drawer.', options: ['On the desk', 'Inside the drawer', 'On the dining table'], correctIndex: 1, explanation: 'Sách đang nằm trong ngăn kéo (inside the drawer).' },
          { kind: 'listen', prompt: 'Nghe môn thể thao cậu bé sắp chơi:', audioText: 'I used to go sailing, but soon I will try diving at the centre.', options: ['Water skiing', 'Diving', 'Sailing'], correctIndex: 1, explanation: 'Sắp tới ("soon") cậu bé sẽ thử diving.' },
          { kind: 'listen', prompt: 'Nghe xem Ruby và Thomas có đồng ý in poster màu không:', audioText: 'Thomas, I think the poster should be in colour. Yes, Ruby, I totally agree with you.', options: ['YES (Họ đồng ý)', 'NO (Họ không đồng ý)'], correctIndex: 0, explanation: 'Thomas nói "Yes, I totally agree with you" → YES.' },
        ],
      },
      {
        id: 'w1-d1-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: [
          'Đọc bài "The Ice Hotel" bên dưới, chú ý chi tiết số liệu và 3 Idioms: be into, check in, made (out) of.',
        ],
        readingPassage: {
          title: 'The Ice Hotel (Quebec, Canada)',
          paragraphs: [
            'If you like snow and ice, maybe you should stay at the Ice Hotel in Quebec, Canada. But, you can only check in to this hotel during the winter. Why? Because this hotel is made entirely of ice and snow!',
            'This amazing hotel is built every December. It has 32 rooms, and 80 people can stay there each night. The hotel has a movie theater, an art gallery, and a church. In fact, all the furniture, art, lights, and even plates and drinking glasses are made of ice.',
            'However, all the guests keep their winter coats on! Because of all the ice, the temperature inside the hotel is always between -2 and -5°C. Surprisingly, sleeping is not a problem in the freezing cold hotel rooms. Every guest gets a special cold-weather sleeping bag and some fur blankets. These keep them cozy and warm until morning.',
          ],
          glossary: [
            { term: 'during', meaning: 'trong suốt' },
            { term: 'be into', meaning: 'yêu thích (= enjoy)' },
            { term: 'check in', meaning: 'nhận phòng' },
            { term: 'cozy', meaning: 'ấm áp, dễ chịu' },
          ],
        },
        exercises: [
          { kind: 'mcq', prompt: 'What is the main idea of this reading?', options: ['How the Ice Hotel is built', 'What makes the Ice Hotel special', 'Why the Ice Hotel is made of ice', 'The cost of the Ice Hotel'], correctIndex: 1, explanation: 'Bài đọc nêu các đặc điểm độc đáo làm nên sự đặc biệt của Ice Hotel.' },
          { kind: 'mcq', prompt: 'Why is sleeping NOT a problem at the hotel?', options: ['The rooms are heated.', 'The temperature is -2°C.', 'The sleeping bags and fur blankets keep guests warm.', 'The furniture is warm.'], correctIndex: 2, explanation: 'Khách được phát túi ngủ chuyên dụng và chăn lông thú giữ ấm.' },
          { kind: 'mcq', prompt: 'In which part of the hotel would you probably find the ice plates?', options: ['The church', 'The restaurant', 'The rooms', 'The art gallery'], correctIndex: 1, explanation: 'Đĩa bằng băng (ice plates) dùng để ăn uống → The restaurant.' },
          { kind: 'mcq', prompt: 'What happens to this hotel in the spring?', options: ['It freezes.', 'It melts.', 'It stays open.', 'It moves.'], correctIndex: 1, explanation: 'Làm từ băng tuyết nên mùa xuân sẽ tan chảy (melts).' },
          { kind: 'fill', prompt: 'Điền Idiom: "He _____ J.K. Rowling. He has every book she has written."', sentenceWithBlank: 'He _____ J.K. Rowling.', acceptedAnswers: ['is into', "'s into"], explanation: '"be into" = rất thích.' },
          { kind: 'fill', prompt: 'Điền Idiom: "Did John _____ at the front desk this morning?"', sentenceWithBlank: 'Did John _____ at the front desk this morning?', acceptedAnswers: ['check in'], explanation: '"check in" = làm thủ tục nhận phòng.' },
          { kind: 'fill', prompt: 'Điền Idiom: "That house is _____ wood."', sentenceWithBlank: 'That house is _____ wood.', acceptedAnswers: ['made of', 'made out of'], explanation: '"be made (out) of" = được làm từ chất liệu gì.' },
          { kind: 'fill', prompt: 'Điền từ từ bài đọc (ấm áp, dễ chịu):', sentenceWithBlank: 'Guests have a good sleep under the _____ fur blankets.', acceptedAnswers: ['cozy'], explanation: 'Đoạn 3: "keep them cozy and warm".' },
        ],
      },
      {
        id: 'w1-d1-speaking',
        sectionLabel: 'SECTION 05: SPEAKING (PART 1)',
        skill: 'Speaking',
        logicTips: [
          'Công thức 3 câu: Trả lời thẳng → Tần suất/Lý do → Ví dụ. Đọc to và thu âm để nghe lại phát âm.',
        ],
        speakingModels: [
          { question: 'Do you have many friends? [Why/Why not?]', sampleAnswer: 'I have more than 10 close friends, though I used to have over 30 in my school days. With the passage of time, the number plummeted, and now I prefer a small circle of supportive buddies.' },
          { question: 'How often do you go out with friends?', sampleAnswer: 'I meet my friends almost twice a week. I love to spend my weekends with them, watch movies, and discuss different topics.' },
          { question: 'Which is more important to you, friends or family?', sampleAnswer: 'To be honest, family comes first. The bond between family members is stronger, though good friends also make life worth living.' },
        ],
        exercises: [
          { kind: 'order', prompt: 'Ghép câu Speaking tự nhiên:', targetSentence: 'I mostly hang out with two or three close buddies', explanation: 'Cụm tự nhiên Speaking Part 1: "hang out with close buddies".' },
          { kind: 'listen', prompt: 'Nghe câu mẫu và chọn đúng câu:', audioText: 'To be honest, family comes first because the bond is stronger.', options: ['To be honest, friends come first because the bond is stronger.', 'To be honest, family comes first because the bond is stronger.'], correctIndex: 1, explanation: 'Cụm mở đầu tự nhiên: "To be honest, family comes first...".' },
        ],
      },
    ],
  },

  // NGÀY 2 (LESSON 02): Simple Present (Verbs), Phrasal Verb PUT & Beneficial Bugs
  {
    lessonNumber: 2,
    stage: 1,
    unitTitle: 'Tuần 1 — Nền tảng Thì Hiện tại & Nghe Số/Tên',
    title: 'LESSON 02: Simple Present (Verbs), Phrasal Verb PUT & Beneficial Bugs',
    sourceBook: 'Grammar in Use + Phrasal Verbs in Use + Basic Listening',
    sections: [
      {
        id: 'w1-d2-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR',
        skill: 'Grammar',
        logicTips: [
          'Simple Present: He/She/It/Danh từ số ít/Everyone/V-ing (làm chủ ngữ) → V thêm -s/-es (have → has).',
          'Phủ định: don\'t + V0 (I/you/we/they/số nhiều) | doesn\'t + V0 (he/she/it/số ít). Lưu ý: "People" là số nhiều, "Everyone" là số ít!',
        ],
        exercises: [
          { kind: 'fill', prompt: 'Chia động từ "have":', sentenceWithBlank: 'Usually, a bee colony _____ (have) one queen.', acceptedAnswers: ['has'], explanation: '"a bee colony" là số ít → "has".' },
          { kind: 'fill', prompt: 'Chia động từ "lay" (đẻ trứng):', sentenceWithBlank: 'The queen bee _____ (lay) thousands of eggs.', acceptedAnswers: ['lays'], explanation: 'Chủ ngữ số ít → "lays".' },
          { kind: 'fill', prompt: 'Chia động từ "clean" (Chủ ngữ là Gerund):', sentenceWithBlank: 'Eating food waste on the ground _____ (clean) the environment.', acceptedAnswers: ['cleans'], explanation: 'Chủ ngữ là V-ing ("Eating...") luôn chia động từ số ít → "cleans".' },
          { kind: 'fill', prompt: 'Chia động từ "know" (Chủ ngữ là Everyone):', sentenceWithBlank: 'Everyone _____ (know) that bees make honey.', acceptedAnswers: ['knows'], explanation: '"Everyone" luôn chia số ít → "knows".' },
          { kind: 'fill', prompt: 'Điền phủ định của "make":', sentenceWithBlank: 'A spider makes a web, but an insect _____ a web.', acceptedAnswers: ["doesn't make", 'does not make'], explanation: '"an insect" số ít → "doesn\'t make".' },
          { kind: 'fill', prompt: 'Điền phủ định của "have":', sentenceWithBlank: 'A spider has eight legs. An insect _____ eight legs.', acceptedAnswers: ["doesn't have", 'does not have'], explanation: 'Sau "doesn\'t" động từ quay về nguyên mẫu "have".' },
          { kind: 'fill', prompt: 'Điền phủ định của "live" (với "it"): ', sentenceWithBlank: 'An ant lives in a colony. It _____ alone.', acceptedAnswers: ["doesn't live", 'does not live'], explanation: '"It" + "doesn\'t live".' },
          { kind: 'fill', prompt: 'Điền phủ định của "like" (với "I"): ', sentenceWithBlank: 'My brother likes spiders, but I _____ them at all.', acceptedAnswers: ["don't like", 'do not like'], explanation: '"I" + "don\'t like".' },
          { kind: 'mcq', prompt: 'Chọn câu đúng ngữ pháp:', options: ['Most people doesn\'t like insects.', 'Most people don\'t likes insects.', 'Most people don\'t like insects.', 'Most people not like insects.'], correctIndex: 2, explanation: '"People" là danh từ số nhiều → dùng "don\'t like".' },
          { kind: 'order', prompt: 'Ghép câu dùng "It takes time to...":', targetSentence: 'It takes time for bees to make honey', explanation: 'Cấu trúc: It takes [time] for [sb] to [V].' },
          { kind: 'order', prompt: 'Ghép câu phủ định Simple Present:', targetSentence: 'Using pesticides does not kill only bad bugs', explanation: '"Using pesticides" (V-ing) số ít → "does not kill".' },
          { kind: 'fill', prompt: 'Chia động từ "take":', sentenceWithBlank: 'Raising bees _____ (take) a lot of work.', acceptedAnswers: ['takes'], explanation: 'Chủ ngữ "Raising bees" là Gerund số ít → "takes".' },
        ],
      },
      {
        id: 'w1-d2-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY (PUT)',
        skill: 'Vocab',
        logicTips: [
          'put off = trì hoãn (= postpone) | put forward = đề xuất (= propose).',
          'put up with = chịu đựng (= tolerate) | put out = dập tắt (lửa/đèn).',
        ],
        exercises: [
          { kind: 'mcq', prompt: 'Từ nào đồng nghĩa với "postpone"?', options: ['put forward', 'put off', 'put out', 'put up with'], correctIndex: 1, explanation: 'put off = trì hoãn.' },
          { kind: 'fill', prompt: 'Điền giới từ (đề xuất):', sentenceWithBlank: 'Experts put _____ a viable solution to traffic jams.', acceptedAnswers: ['forward'], explanation: 'put forward = đề xuất.' },
          { kind: 'fill', prompt: 'Điền giới từ (chịu đựng):', sentenceWithBlank: 'Residents cannot put _____ with the noise any longer.', acceptedAnswers: ['up'], explanation: 'put up with = chịu đựng.' },
          { kind: 'fill', prompt: 'Điền giới từ (dập tắt):', sentenceWithBlank: 'Firefighters quickly put _____ the forest fire.', acceptedAnswers: ['out'], explanation: 'put out = dập tắt.' },
          { kind: 'order', prompt: 'Ghép câu dùng "put off":', targetSentence: 'Many young couples put off buying their first home', explanation: 'put off + V-ing: trì hoãn làm gì.' },
          { kind: 'mcq', prompt: '"Pollinate" trong bài đọc về ong có nghĩa là gì?', options: ['Giết côn trùng', 'Thụ phấn cho cây', 'Ăn rác thải', 'Làm tổ'], correctIndex: 1, explanation: 'pollinate = thụ phấn.' },
          { kind: 'fill', prompt: 'Điền từ đồng nghĩa với "eat / use up" (bắt đầu bằng c...):', sentenceWithBlank: 'Spiders and ants _____ large amounts of waste.', acceptedAnswers: ['consume'], explanation: 'consume = tiêu thụ.' },
          { kind: 'mcq', prompt: 'Danh từ của "responsible" là:', options: ['response', 'responsibility', 'responsibly', 'respond'], correctIndex: 1, explanation: 'responsibility = trách nhiệm.' },
        ],
      },
      {
        id: 'w1-d2-listening',
        sectionLabel: 'SECTION 03: LISTENING (-TEEN vs -TY)',
        skill: 'Listening',
        logicTips: [
          '-teen (13–19) nhấn âm cuối kéo dài /iː/ | -ty (30–90) nhấn âm đầu ngắn gọn.',
        ],
        exercises: [
          { kind: 'listen', prompt: 'Nghe và gõ chính xác số bạn nghe được:', audioText: 'The class has thirty students, oh wait, fifteen of them are absent today.', sentenceWithBlank: 'Absent students: _____', acceptedAnswers: ['15'], explanation: 'Số học sinh vắng hôm nay là 15 (fifteen).' },
          { kind: 'listen', prompt: 'Nghe và chọn số đúng:', audioText: 'My sister is nineteen years old and she lives at number ninety.', options: ['Sister: 90, House: 19', 'Sister: 19, House: 90', 'Sister: 19, House: 19'], correctIndex: 1, explanation: 'nineteen (19) và ninety (90).' },
          { kind: 'listen', prompt: 'Nghe phần trăm cây trồng nhờ ong thụ phấn (chỉ gõ số):', audioText: 'The United States uses bees to grow thirty percent of its crops.', sentenceWithBlank: '_____ %', acceptedAnswers: ['30'], explanation: 'thirty percent = 30%.' },
          { kind: 'listen', prompt: 'Nghe số lượng côn trùng một con bọ rùa ăn mỗi năm:', audioText: 'A ladybug eats about five thousand insects a year, while a spider eats two thousand.', options: ['2,000', '5,000', '500', '15,000'], correctIndex: 1, explanation: 'ladybug = 5,000; spider = 2,000.' },
          { kind: 'listen', prompt: 'Nghe và gõ số tiền phí mới:', audioText: 'The gym fee was forty dollars, now it is fourteen dollars for students.', sentenceWithBlank: '$_____', acceptedAnswers: ['14'], explanation: 'fourteen = 14.' },
          { kind: 'listen', prompt: 'Nghe tuổi của chú chó:', audioText: 'Our dog is sixteen months old, not sixty.', options: ['16 months', '60 months', '6 months'], correctIndex: 0, explanation: 'sixteen = 16.' },
        ],
      },
      {
        id: 'w1-d2-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: ['Đọc bài "Beneficial Bugs" và đối chiếu các chi tiết số liệu trong bài.'],
        readingPassage: {
          title: 'Beneficial Bugs',
          paragraphs: [
            'Insects and spiders can look scary, but they are not all bad. In fact, many help us. Bees make honey, and they also pollinate plants. In the U.S., farmers use bees to grow about 30 percent of their crops.',
            'Farmers grow crops for food, but many insects eat these plants. Luckily, we have ladybugs and spiders. They kill bad bugs and protect our food. A ladybug eats about 5,000 insects a year, and a spider eats about 2,000. Thanks to them, a farmer does not need to use as many pesticides.',
            'Many insects and spiders eat waste on the ground. On one street in New York City, spiders, ants, and roaches consume about 950 kilos of food waste each year. Eating this food waste cleans the environment and keeps it healthy.',
          ],
          glossary: [
            { term: 'beneficial', meaning: 'có lợi' },
            { term: 'crops', meaning: 'mùa màng, cây trồng' },
            { term: 'pesticides', meaning: 'thuốc trừ sâu' },
          ],
        },
        exercises: [
          { kind: 'mcq', prompt: 'Farmers dislike all insects because they kill plants.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex: 1, explanation: 'Nhiều côn trùng có ích giúp bảo vệ cây trồng → FALSE.' },
          { kind: 'mcq', prompt: 'Spiders and insects eat human food waste on the ground.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex: 0, explanation: 'Đoạn 3: chúng tiêu thụ ~950kg rác thải thức ăn mỗi năm → TRUE.' },
          { kind: 'fill', prompt: 'Điền số liệu từ bài đọc: Nhện ăn khoảng _____ con côn trùng mỗi năm.', sentenceWithBlank: 'A spider eats about _____ insects a year.', acceptedAnswers: ['2000', '2,000'], explanation: 'Đoạn 2: "a spider eats about 2,000."' },
          { kind: 'mcq', prompt: 'Why do farmers need fewer pesticides thanks to ladybugs?', options: ['Ladybugs make honey.', 'Ladybugs kill bad bugs.', 'Ladybugs eat 950 kilos of waste.'], correctIndex: 1, explanation: 'Bọ rùa tiêu diệt sâu bệnh hại cây.' },
          { kind: 'order', prompt: 'Ghép câu tóm tắt ý chính đoạn 3:', targetSentence: 'Insects and spiders clean the environment by eating waste', explanation: 'by + V-ing = bằng cách làm gì.' },
        ],
      },
      {
        id: 'w1-d2-writing',
        sectionLabel: 'SECTION 05: WRITING (SENTENCE LAB)',
        skill: 'Writing',
        logicTips: ['Viết 4–5 câu mô tả thói quen học tập hàng ngày của bạn, chú ý chia -s/-es và dùng ít nhất 1 câu phủ định don\'t/doesn\'t.'],
        writingPrompt: 'Write 4–5 sentences about your daily study routine and one habit you want to put off or change.',
        exercises: [
          { kind: 'order', prompt: 'Ghép câu mẫu Writing:', targetSentence: 'Consistent daily practice improves English accuracy over time', explanation: 'Chủ ngữ số ít "Consistent daily practice" → "improves".' },
        ],
      },
    ],
  },

  // NGÀY 3 (LESSON 03): Present Continuous vs Simple, Phrasal TAKE & Remote Work
  {
    lessonNumber: 3,
    stage: 1,
    unitTitle: 'Tuần 1 — Nền tảng Thì Hiện tại & Nghe Số/Tên',
    title: 'LESSON 03: Present Continuous, Stative Verbs, TAKE & Remote Work',
    sourceBook: 'Grammar in Use + Phrasal Verbs in Use + Basic Listening',
    sections: [
      {
        id: 'w1-d3-grammar',
        sectionLabel: 'SECTION 01: GRAMMAR',
        skill: 'Grammar',
        logicTips: [
          'Present Continuous [am/is/are + V-ing]: Hành động đang diễn ra hoặc xu hướng tạm thời (currently, nowadays, this year).',
          'Stative Verbs (Động từ trạng thái): KHÔNG chia -ing với know, believe, understand, belong, own, prefer, seem.',
        ],
        exercises: [
          { kind: 'mcq', prompt: 'Câu nào ĐÚNG ngữ pháp (chú ý Stative Verb)?', options: ['I am knowing the answer.', 'I know the answer.', 'I knowing the answer.', 'I am know the answer.'], correctIndex: 1, explanation: '"know" là Stative Verb → không chia -ing.' },
          { kind: 'fill', prompt: 'Chia động từ "seek" (hiện tại tiếp diễn):', sentenceWithBlank: 'Currently, many graduates _____ (seek) flexible jobs.', acceptedAnswers: ['are seeking'], explanation: '"many graduates" số nhiều + "Currently" → "are seeking".' },
          { kind: 'fill', prompt: 'Chia động từ "belong":', sentenceWithBlank: 'This laptop _____ (belong) to the research lab.', acceptedAnswers: ['belongs'], explanation: '"belong" là Stative Verb + chủ ngữ số ít → "belongs".' },
          { kind: 'mcq', prompt: 'Chọn thì đúng: "He usually _____ to work by bus, but today he _____."', options: ['goes / walks', 'is going / walks', 'goes / is walking', 'went / is walking'], correctIndex: 2, explanation: 'Thói quen ("usually") → goes; tạm thời hôm nay ("today") → is walking.' },
          { kind: 'fill', prompt: 'Chia động từ "prefer":', sentenceWithBlank: 'Nowadays, most commuters _____ (prefer) fast trains.', acceptedAnswers: ['prefer'], explanation: '"prefer" là Stative Verb + số nhiều → "prefer".' },
          { kind: 'order', prompt: 'Ghép câu Present Continuous diễn tả xu hướng:', targetSentence: 'More companies are adopting artificial intelligence this year', explanation: 'Xu hướng đang diễn ra → are adopting.' },
          { kind: 'fill', prompt: 'Chia động từ "change":', sentenceWithBlank: 'The climate _____ (change) faster than scientists expected.', acceptedAnswers: ['is changing'], explanation: 'Sự biến đổi đang diễn ra → "is changing".' },
          { kind: 'mcq', prompt: 'Động từ nào sau đây KHÔNG phải Stative Verb?', options: ['believe', 'own', 'develop', 'understand'], correctIndex: 2, explanation: '"develop" là động từ hành động/quá trình → chia được -ing.' },
        ],
      },
      {
        id: 'w1-d3-vocab',
        sectionLabel: 'SECTION 02: VOCABULARY (TAKE)',
        skill: 'Vocab',
        logicTips: [
          'take into account = cân nhắc | take up = bắt đầu sở thích | take place = diễn ra | take over = tiếp quản.',
        ],
        exercises: [
          { kind: 'order', prompt: 'Ghép câu dùng "take into account":', targetSentence: 'Leaders must take economic feasibility into account', explanation: 'take X into account = cân nhắc yếu tố X.' },
          { kind: 'fill', prompt: 'Điền giới từ ("bắt đầu sở thích"): ', sentenceWithBlank: 'She decided to take _____ swimming to stay healthy.', acceptedAnswers: ['up'], explanation: 'take up = bắt đầu 1 môn thể thao/sở thích.' },
          { kind: 'fill', prompt: 'Điền danh từ ("diễn ra"): ', sentenceWithBlank: 'The international conference will take _____ in Hanoi.', acceptedAnswers: ['place'], explanation: 'take place = diễn ra (= happen).' },
          { kind: 'mcq', prompt: '"A larger corporation took over the small startup." Nghĩa của "took over" là:', options: ['phá hủy', 'tiếp quản, mua lại', 'từ bỏ', 'trì hoãn'], correctIndex: 1, explanation: 'take over = tiếp quản.' },
          { kind: 'fill', prompt: 'Điền tính từ nghĩa là "linh hoạt":', sentenceWithBlank: 'Remote working offers _____ hours for parents.', acceptedAnswers: ['flexible'], explanation: 'flexible hours = giờ làm việc linh hoạt.' },
          { kind: 'mcq', prompt: 'Từ nào nghĩa là "năng suất lao động"?', options: ['commuting', 'productivity', 'isolation', 'congestion'], correctIndex: 1, explanation: 'productivity = năng suất.' },
        ],
      },
      {
        id: 'w1-d3-listening',
        sectionLabel: 'SECTION 03: LISTENING (SPELLING & ADDRESS)',
        skill: 'Listening',
        logicTips: ['"oh" = 0 | "double L" = LL | Nghe kỹ tên đường và mã bưu điện.'],
        exercises: [
          { kind: 'listen', prompt: 'Nghe tên đường và gõ lại chính xác:', audioText: 'The office is at twenty four Mill Street, that is M I double L.', sentenceWithBlank: '_____ Street', acceptedAnswers: ['mill', 'Mill'], explanation: 'M - I - double L = Mill.' },
          { kind: 'listen', prompt: 'Nghe số điện thoại và gõ lại dãy số:', audioText: 'Call me on oh seven eight double three one nine.', sentenceWithBlank: 'Phone: _____', acceptedAnswers: ['0783319'], explanation: '0 - 7 - 8 - 33 - 1 - 9.' },
          { kind: 'listen', prompt: 'Nghe tên họ và gõ lại chính xác:', audioText: 'My surname is Green, G R double E N.', sentenceWithBlank: 'Surname: _____', acceptedAnswers: ['green', 'Green'], explanation: 'G - R - E - E - N = Green.' },
          { kind: 'listen', prompt: 'Nghe địa điểm làm việc hiện tại:', audioText: 'I used to work in Leeds, then York, and now I am working in Bristol.', options: ['Leeds', 'York', 'Bristol'], correctIndex: 2, explanation: '"now I am working in Bristol".' },
        ],
      },
      {
        id: 'w1-d3-reading',
        sectionLabel: 'SECTION 04: READING',
        skill: 'Reading',
        logicTips: ['Đọc bài "Remote Work Trends" và trả lời câu hỏi T/F/NG.'],
        readingPassage: {
          title: 'Remote Work Trends',
          paragraphs: [
            'Remote working is becoming a permanent feature of modern business. Many employees appreciate the flexibility it brings, as they save hours of daily commuting and achieve a better work-life balance.',
            'However, working from home also presents drawbacks. Without face-to-face interaction, some staff feel isolated and find it harder to collaborate on complex projects. Consequently, many firms are now adopting a hybrid model.',
          ],
          glossary: [
            { term: 'commuting', meaning: 'đi lại giữa nhà và nơi làm' },
            { term: 'drawbacks', meaning: 'nhược điểm' },
            { term: 'isolated', meaning: 'bị cô lập' },
          ],
        },
        exercises: [
          { kind: 'mcq', prompt: 'Remote workers save time because they do not commute daily.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex: 0, explanation: 'Đoạn 1: "save hours of daily commuting" → TRUE.' },
          { kind: 'mcq', prompt: 'Every employee prefers working from home 100% of the time.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex: 1, explanation: 'Một số nhân viên cảm thấy cô lập và khó hợp tác → FALSE.' },
          { kind: 'mcq', prompt: 'Hybrid working is legally required in most countries.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex: 2, explanation: 'Bài không nhắc đến quy định pháp luật → NOT GIVEN.' },
          { kind: 'fill', prompt: 'Điền từ đồng nghĩa với "disadvantages" từ bài đọc:', sentenceWithBlank: 'Working from home also presents some _____ .', acceptedAnswers: ['drawbacks'], explanation: 'drawbacks = nhược điểm.' },
        ],
      },
      {
        id: 'w1-d3-speaking',
        sectionLabel: 'SECTION 05: SPEAKING (WORK & STUDY)',
        skill: 'Speaking',
        logicTips: ['Trả lời Speaking Part 1 chủ đề Work/Study theo công thức 3 câu.'],
        speakingModels: [
          { question: 'Do you work or are you a student?', sampleAnswer: 'Currently, I am working full-time in an engineering role. I enjoy solving logical problems, though my schedule is quite tight.' },
          { question: 'Do you prefer studying in the morning or evening?', sampleAnswer: 'I definitely prefer studying in the evening because it is quiet and I can focus deeply for 90 minutes without interruptions.' },
        ],
        exercises: [
          { kind: 'order', prompt: 'Ghép câu Speaking:', targetSentence: 'I definitely prefer studying in the evening because it is quiet', explanation: 'Nêu lựa chọn + lý do rõ ràng.' },
        ],
      },
    ],
  },
];
