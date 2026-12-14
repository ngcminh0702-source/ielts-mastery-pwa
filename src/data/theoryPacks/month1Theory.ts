import { IeltsSkill } from '../../types';
import { SectionTheoryCard } from '../duolingoPath';

export type WeekSkillTheoryMap = Record<number, Partial<Record<IeltsSkill, SectionTheoryCard>>>;

export const MONTH_1_THEORY: WeekSkillTheoryMap = {
  // TUẦN 1: Thì Hiện tại & Nghe Số/Tên (Tầng 1: B1 -> 4.5)
  1: {
    Grammar: {
      title: 'Tuần 1 — Khung Thì Hiện Tại (Present Simple vs Continuous) chuẩn logic',
      bilingualSummary: {
        en: 'Use Present Simple for facts, routines, and job responsibilities; use Present Continuous for actions happening right now or temporary trends.',
        vi: 'Người khối A chỉ cần phân biệt 2 trục: Hiện tại đơn = Sự thật / Quy trình / Thói quen cố định; Hiện tại tiếp diễn = Đang xảy ra lúc nói hoặc xu hướng tạm thời.',
      },
      formulas: [
        {
          label: 'Công thức 1: Present Simple (Be & Động từ thường)',
          pattern: 'S + am/is/are + N/Adj  |  S + V(s/es)  |  Do/Does + S + V0?',
          exampleEn: 'Our food factory processes over ten tonnes of fresh dairy every day.',
          exampleVi: 'Nhà máy thực phẩm của chúng tôi chế biến hơn 10 tấn sữa tươi mỗi ngày.',
        },
        {
          label: 'Công thức 2: Present Continuous (Xu hướng đang diễn ra)',
          pattern: 'S + am/is/are + V-ing',
          exampleEn: 'More Vietnamese consumers are switching to organic ingredients this year.',
          exampleVi: 'Ngày càng nhiều người tiêu dùng Việt Nam đang chuyển sang nguyên liệu hữu cơ trong năm nay.',
        },
      ],
      keyVocab: [
        {
          term: 'subject–verb agreement',
          meaningVi: 'sự hòa hợp chủ ngữ – động từ',
          paraphrase: 'chia đúng -s/-es với chủ ngữ số ít',
          exampleEn: 'Food safety requires strict temperature control.',
        },
        {
          term: 'stative verbs',
          meaningVi: 'động từ trạng thái (không chia V-ing: know, believe, prefer, contain)',
          exampleEn: 'This beverage contains no artificial preservatives.',
        },
      ],
      examTraps: [
        'Quên thêm "-s/-es" khi chủ ngữ là danh từ không đếm được hoặc cụm danh từ số ít ("Quality control ensures...").',
        'Chia V-ing với động từ trạng thái (sai: "I am knowing" → đúng: "I know").',
      ],
    },
    Vocab: {
      title: 'Tuần 1 — Cách học Từ vựng & Paraphrase IELTS (Không học từ rời rạc)',
      bilingualSummary: {
        en: 'Group words into word families (Noun–Verb–Adj–Adv) and learn real collocations used in IELTS Reading, Listening, and workplace communication.',
        vi: 'Trị bệnh thiếu từ vựng bằng tư duy hệ thống: 1 gốc từ học luôn 4 từ loại (N–V–Adj–Adv) + 1 từ đồng nghĩa (Paraphrase) hay gặp trong đề IELTS.',
      },
      formulas: [
        {
          label: 'Quy tắc 4 từ loại (Word Family Matrix)',
          pattern: '[Verb] improve → [Noun] improvement → [Adj] improved → [Adv] accurately',
          exampleEn: 'Accurate labeling leads to noticeable improvement in consumer trust.',
          exampleVi: 'Việc ghi nhãn chính xác dẫn đến sự cải thiện rõ rệt về niềm tin người tiêu dùng.',
        },
      ],
      keyVocab: [
        {
          term: 'gist',
          ipa: '/dʒɪst/',
          meaningVi: 'ý chính tổng quát của bài đọc/nghe',
          paraphrase: 'general meaning / main idea',
          exampleEn: 'Read the passage quickly to get the gist before answering.',
        },
        {
          term: 'go through',
          meaningVi: 'xem kỹ lại từng mục (báo cáo, bài học)',
          paraphrase: 'review carefully / examine',
          exampleEn: 'Let us go through the inspection checklist before dispatch.',
        },
        {
          term: 'be aware of',
          meaningVi: 'nhận thức rõ về điều gì',
          paraphrase: 'realize / be conscious of',
          exampleEn: 'Customers are increasingly aware of nutritional value.',
        },
        {
          term: 'guess from context',
          meaningVi: 'đoán nghĩa từ dựa vào ngữ cảnh (kỹ năng sống còn trong IELTS Reading)',
          exampleEn: 'You do not need a dictionary if you guess unfamiliar words from context.',
        },
      ],
      examTraps: [
        'Điền sai từ loại vào ô trống (sau "a lot of / much" phải là Danh từ; bổ nghĩa cho Động từ phải là Trạng từ "-ly").',
      ],
    },
    Listening: {
      title: 'Tuần 1 — Mở tai IELTS Part 1: Số, Giờ, Đánh vần & Bẫy tự sửa ý',
      bilingualSummary: {
        en: 'IELTS Listening Part 1 tests accuracy on numbers, dates, spelling, and self-correction distractors ("oh sorry", "actually", "instead").',
        vi: 'Phần dễ lấy trọn 9–10/10 điểm nhất trong đề IELTS là Part 1. Chìa khóa để nghe kịp: nhìn ô trống đoán sẵn loại thông tin (Số / Tên / Giờ) và cảnh giác từ bẻ lái.',
      },
      formulas: [
        {
          label: 'Công thức phân biệt số "-teen" vs "-ty"',
          pattern: '15 = fif-TEEN (nhấn âm 2, dài)  ≠  50 = FIF-ty (nhấn âm 1, ngắn)',
          exampleEn: 'He has worked in quality assurance for fifteen years, not fifty.',
          exampleVi: 'Anh ấy đã làm kiểm định chất lượng 15 năm, không phải 50 năm.',
        },
        {
          label: 'Tín hiệu bẫy Distractor (Bẻ lái đáp án)',
          pattern: '[Thông tin 1 (BẪY)] + "oh sorry / wait / actually / instead" + [Đáp án THẬT]',
          exampleEn: 'The shipment leaves at 11:30—oh sorry, today it leaves at 11:45.',
          exampleVi: 'Lô hàng rời đi lúc 11:30 — à xin lỗi, hôm nay rời lúc 11:45.',
        },
      ],
      examTraps: [
        'Ghi ngay con số đầu tiên nghe được rồi bỏ lỡ câu sửa lại ngay sau đó.',
        'Đánh vần chữ cái hay nhầm: A–E–I, G–J, M–N, và "double" (double two = 22).',
      ],
    },
    Reading: {
      title: 'Tuần 1 — Kỹ thuật Skimming, Scanning & Định vị thông tin T/F/NG',
      bilingualSummary: {
        en: 'Do not read every word slowly. Skim each paragraph for its main topic, scan for names/numbers, and verify meaning sentence by sentence.',
        vi: 'Đừng dịch từng chữ từ đầu đến cuối! Dùng chiến thuật 2 bước: Đọc lướt câu đầu mỗi đoạn để biết bản đồ bài đọc, rồi quét từ khóa (tên riêng, con số) để khoanh vùng câu chứa đáp án.',
      },
      formulas: [
        {
          label: 'Phân biệt TRUE / FALSE / NOT GIVEN theo logic tuyệt đối',
          pattern: 'TRUE = Khớp nghĩa (Paraphrase) | FALSE = Trái ngược rõ ràng | NOT GIVEN = Không đủ dữ kiện kết luận',
          exampleEn: 'Text: "Temperature is between -2 and -5°C." → Statement: "It is above 0°C." → FALSE.',
          exampleVi: 'Bài nói từ -2 đến -5°C → Đề nói trên 0°C → Trái ngược rõ ràng → FALSE.',
        },
      ],
      examTraps: [
        'Tự suy diễn bằng kiến thức ngoài đời thay vì chỉ bám vào thông tin có trong đoạn văn.',
      ],
    },
    Speaking: {
      title: 'Tuần 1 — Speaking Part 1: Phản xạ 3 câu theo khung A.R.E',
      bilingualSummary: {
        en: 'Answer directly, give one logical reason, and add a concrete example from your daily work or lifestyle.',
        vi: 'Áp dụng công thức A.R.E (Answer → Reason → Example) để luôn nói được 3–4 câu trôi chảy, tận dụng ngay bối cảnh công việc ngành thực phẩm và sinh hoạt của bạn.',
      },
      ideaFramework: [
        {
          angle: 'A — Answer (Trả lời thẳng)',
          hintVi: '1 câu rõ ràng, không ậm ừ.',
          sampleEn: 'I work in the food industry, and I genuinely enjoy how practical it is.',
        },
        {
          angle: 'R — Reason (Lý do logic)',
          hintVi: 'Giải thích ngắn gọn bằng "because / mainly since".',
          sampleEn: 'Mainly because food quality directly impacts people’s daily health.',
        },
        {
          angle: 'E — Example (Ví dụ thực tế)',
          hintVi: 'Kể 1 chi tiết cụ thể trong ngày.',
          sampleEn: 'For example, every morning I review production standards with my team.',
        },
      ],
      examTraps: [
        'Trả lời quá ngắn 1 câu khiến không đủ dữ liệu chấm Band 6.0+.',
      ],
    },
    Writing: {
      title: 'Tuần 1 — Viết câu chuẩn ngữ pháp & Mở đoạn rõ ý (Foundation)',
      bilingualSummary: {
        en: 'Build rock-solid simple and compound sentences (S + V + O + linking words) before attempting complex Band 7 structures.',
        vi: 'Muốn đạt Writing ≥ 6.0, điều kiện tiên quyết là câu đơn & câu ghép phải SẠCH LỖI (đúng thì, đúng số ít/nhiều, đúng từ nối and/but/so/because).',
      },
      formulas: [
        {
          label: 'Công thức câu ghép chuẩn (Compound Sentence)',
          pattern: '[Clause 1], and / but / so / yet [Clause 2].',
          exampleEn: 'Fresh ingredients cost more, but they deliver higher nutritional value.',
          exampleVi: 'Nguyên liệu tươi đắt hơn, nhưng chúng mang lại giá trị dinh dưỡng cao hơn.',
        },
      ],
      examTraps: [
        'Lỗi Comma Splice: nối 2 mệnh đề độc lập chỉ bằng dấu phẩy mà thiếu liên từ (sai: "I work hard, I want to study abroad.").',
      ],
    },
  },

  // TUẦN 2: Thì Tương lai, Modal Verbs & Phrasal LOOK / COME
  2: {
    Grammar: {
      title: 'Tuần 2 — Thì Tương lai (will / going to) & Động từ khuyết thiếu (Modals)',
      bilingualSummary: {
        en: 'Use modals (should, must, can, might) to express recommendations, obligations, and cautious academic claims in IELTS Writing & Speaking.',
        vi: 'Trong IELTS Writing Task 2 & Speaking, Modal Verbs (should, must, could, might) là công cụ vàng để đưa ra giải pháp và lập luận khách quan, không bị cực đoan.',
      },
      formulas: [
        {
          label: 'Thì Tương lai (Kế hoạch vs Quyết định/Dự đoán)',
          pattern: 'be going to + V0 (kế hoạch đã định)  |  will + V0 (dự đoán / quyết định tức thời)',
          exampleEn: 'I am going to take the IELTS exam in nine months so I can apply to study abroad.',
          exampleVi: 'Tôi dự định thi IELTS sau 9 tháng nữa để nộp hồ sơ du học.',
        },
        {
          label: 'Modal Verbs cho Giải pháp IELTS (Hedging)',
          pattern: 'S + should / must / could / might + V0 (nguyên mẫu không "to")',
          exampleEn: 'Authorities should enforce stricter hygiene inspections across food suppliers.',
          exampleVi: 'Nhà chức trách nên áp dụng kiểm tra vệ sinh nghiêm ngặt hơn với các nhà cung cấp thực phẩm.',
        },
      ],
      examTraps: [
        'Thêm "to" hoặc chia "-s" sau Modal Verb (sai: "He musts to go" → đúng: "He must go").',
        'Nhầm "mustn’t" (cấm đoán) với "don’t have to" (không cần thiết).',
      ],
    },
    Vocab: {
      title: 'Tuần 2 — Phrasal Verbs gốc LOOK & COME (Giao tiếp & Speaking tự nhiên)',
      bilingualSummary: {
        en: 'Mastering phrasal verbs by root verb makes memorization systematic and immediately upgrades Speaking Fluency & Lexical Resource.',
        vi: 'Học Phrasal Verbs theo động từ gốc (LOOK, COME) theo kiểu sơ đồ nhánh để nhớ nhanh gấp 3 lần và nói tiếng Anh tự nhiên như người bản xứ.',
      },
      keyVocab: [
        { term: 'look forward to + V-ing', meaningVi: 'mong chờ điều gì', paraphrase: 'anticipate eagerly', exampleEn: 'I look forward to studying abroad next year.' },
        { term: 'look into', meaningVi: 'điều tra, xem xét kỹ', paraphrase: 'investigate / examine', exampleEn: 'The lab team will look into the storage temperature issue.' },
        { term: 'come up with', meaningVi: 'nghĩ ra (ý tưởng, giải pháp)', paraphrase: 'propose / devise', exampleEn: 'Engineers came up with a greener packaging design.' },
        { term: 'come across', meaningVi: 'tình cờ bắt gặp', paraphrase: 'encounter by chance', exampleEn: 'I came across a great article on food preservation.' },
      ],
      examTraps: [
        'Quên chia V-ing sau "look forward to" (sai: "look forward to hear" → đúng: "look forward to hearing").',
      ],
    },
    Listening: {
      title: 'Tuần 2 — Nghe Dự đoán (Prediction) & Tín hiệu Kế hoạch/Lịch trình',
      bilingualSummary: {
        en: 'Before the audio starts, underline keywords and predict whether the blank needs a verb, noun, date, or modal action.',
        vi: 'Tận dụng 20 giây trước khi băng chạy để gạch chân từ khóa và khoanh sẵn loại từ cần điền — giúp tai chỉ phải "săn" đúng thông tin thay vì nghe toàn bộ.',
      },
      examTraps: [
        'Bẫy kế hoạch bị hủy hoặc dời lịch ("We were going to meet on Tuesday, but...").',
      ],
    },
    Reading: {
      title: 'Tuần 2 — Đọc hiểu Câu hỏi Chi tiết & Nhận diện Modal trong T/F/NG',
      bilingualSummary: {
        en: 'Pay close attention to qualifiers like "must", "should", "may", and "often" — changing "may" to "will definitely" flips TRUE into FALSE.',
        vi: 'Trong Reading, chỉ cần đổi mức độ chắc chắn ("may/could" thành "always/must") là đáp án đổi ngay từ TRUE sang FALSE.',
      },
      examTraps: [
        'Bỏ qua từ chỉ mức độ (might / rarely / strictly / mandatory).',
      ],
    },
  },

  // TUẦN 3: Danh từ Đếm được/Không đếm được, Mạo từ & GO / BRING
  3: {
    Grammar: {
      title: 'Tuần 3 — Mạo từ (a/an/the/Ø) & Danh từ Đếm được / Không đếm được',
      bilingualSummary: {
        en: 'Article and plural mistakes are the #1 reason Vietnamese learners stay at Grammar Band 5.5. Treat nouns like data types: Countable vs Uncountable.',
        vi: 'Lỗi mạo từ (a/an/the) và thiếu "-s" số nhiều là nguyên nhân số 1 khiến dân khối A bị kẹt ở Band 5.5 Writing. Hãy xem danh từ như 2 kiểu dữ liệu rạch ròi: Đếm được vs Không đếm được.',
      },
      formulas: [
        {
          label: 'Quy tắc 3 bước chọn Mạo từ',
          pattern: 'Chưa xác định (số ít) → a/an  |  Đã xác định / Duy nhất → the  |  Nói chung chung (số nhiều / không đếm được) → Ø',
          exampleEn: 'Food safety is vital. The safety standard at our plant meets international rules.',
          exampleVi: 'An toàn thực phẩm nói chung (Ø) rất quan trọng. Tiêu chuẩn an toàn tại nhà máy ta (đã xác định → The) đạt chuẩn quốc tế.',
        },
        {
          label: 'Lượng từ chuẩn xác',
          pattern: 'Countable: many / a few / a number of + N(s)  |  Uncountable: much / a little / an amount of + N',
          exampleEn: 'A large amount of equipment is needed, along with a few trained inspectors.',
          exampleVi: 'Cần một lượng lớn thiết bị (equipment không đếm được), cùng với vài kiểm định viên (đếm được).',
        },
      ],
      examTraps: [
        'Thêm "-s" vào danh từ không đếm được kinh điển: information, equipment, advice, research, knowledge, furniture, traffic.',
      ],
    },
    Vocab: {
      title: 'Tuần 3 — Phrasal Verbs gốc GO & BRING + Từ vựng Công việc / Thực phẩm',
      bilingualSummary: {
        en: 'Use GO and BRING phrasal verbs naturally in workplace discussions and IELTS Speaking Part 1–2.',
        vi: 'Nắm các cụm GO / BRING cực hay xuất hiện trong cả giao tiếp công sở lẫn bài nghe IELTS.',
      },
      keyVocab: [
        { term: 'bring about', meaningVi: 'gây ra, mang lại (sự thay đổi)', paraphrase: 'cause / lead to', exampleEn: 'Automation has brought about higher food quality consistency.' },
        { term: 'bring up', meaningVi: 'nuôi dưỡng / nêu ra một chủ đề', paraphrase: 'raise (a child / a topic)', exampleEn: 'She brought up an important point during the team meeting.' },
        { term: 'go up / go down', meaningVi: 'tăng lên / giảm xuống (Speaking)', paraphrase: 'increase / decline (Writing)', exampleEn: 'Raw material prices have gone up sharply this quarter.' },
        { term: 'go on + V-ing', meaningVi: 'tiếp tục làm gì', paraphrase: 'continue / carry on', exampleEn: 'If we go on wasting food, landfill pressure will worsen.' },
      ],
      examTraps: [
        'Dùng "go up/down" quá nhiều trong Writing Task 1 thay vì dùng từ học thuật (rise/decline/surge).',
      ],
    },
    Listening: {
      title: 'Tuần 3 — Nghe Số nhiều "-s/-es" & Đơn vị đo lường trong Form Completion',
      bilingualSummary: {
        en: 'Train your ear to catch plural endings and verify grammar fit in every gap ("a + singular", "several + plural").',
        vi: 'Mẹo khối A cực lợi hại: dù nghe hơi mờ đuôi "-s", vẫn kiểm tra được bằng ngữ pháp ô trống (trước ô trống có "many / several / two" → CHẮC CHẮN phải có "-s").',
      },
      examTraps: [
        'Viết quá giới hạn số từ (đề ghi "ONE WORD AND/OR A NUMBER" nhưng viết 2 từ).',
      ],
    },
  },

  // TUẦN 4: Câu Điều kiện 0, 1, 2, 3, Đảo ngữ & Checkpoint Tháng 1
  4: {
    Grammar: {
      title: 'Tuần 4 — Hệ thống Câu Điều kiện 0–1–2–3 & Đảo ngữ ăn điểm Band 6.5+',
      bilingualSummary: {
        en: 'Conditionals are pure "if–then" logic statements. Using Type 1 & Type 2 accurately in Writing Task 2 and Speaking Part 3 immediately boosts Grammatical Range.',
        vi: 'Câu điều kiện chính là câu lệnh `if ... else ...` trong lập trình! Nắm bảng 4 loại điều kiện giúp bạn viết câu phức phân tích nguyên nhân – giải pháp cực sắc nét.',
      },
      formulas: [
        {
          label: 'Loại 1 (Có thật ở hiện tại/tương lai — Giải pháp Task 2)',
          pattern: 'If + S + V(hiện tại), S + will/can/may + V0',
          exampleEn: 'If companies invest in cold-chain logistics, food spoilage will drop dramatically.',
          exampleVi: 'Nếu doanh nghiệp đầu tư vào chuỗi cung ứng lạnh, tỷ lệ hỏng thực phẩm sẽ giảm mạnh.',
        },
        {
          label: 'Loại 2 (Giả định hiện tại) & Loại 3 (Giả định quá khứ)',
          pattern: 'L2: If + S + V2/were, S + would + V0  |  L3: If + S + had V3, S + would have V3',
          exampleEn: 'If consumers were better informed, they would avoid ultra-processed snacks.',
          exampleVi: 'Nếu người tiêu dùng được cung cấp thông tin tốt hơn, họ sẽ tránh đồ ăn siêu chế biến.',
        },
        {
          label: 'Đảo ngữ Band 7.0 (Bỏ If)',
          pattern: 'Should + S + V0 (L1) | Were + S + to V (L2) | Had + S + V3 (L3)',
          exampleEn: 'Should governments subsidize organic farming, healthy food would become more affordable.',
          exampleVi: 'Nếu chính phủ trợ cấp nông nghiệp hữu cơ, thực phẩm lành mạnh sẽ hợp túi tiền hơn.',
        },
      ],
      examTraps: [
        'Dùng "will" ngay trong mệnh đề If (sai: "If it will rain..." → đúng: "If it rains...").',
      ],
    },
    Vocab: {
      title: 'Tuần 4 — Tổng hợp Paraphrase Tháng 1 & Checkpoint B1 → 4.5–5.0',
      bilingualSummary: {
        en: 'Consolidate high-frequency academic verbs and synonyms before stepping into Month 2.',
        vi: 'Hệ thống hóa nhóm động từ & cụm từ cốt lõi Tháng 1 để chuyển hóa từ "biết mặt chữ" sang "dùng được ngay khi viết & nói".',
      },
      keyVocab: [
        { term: 'implement', meaningVi: 'triển khai, áp dụng (chính sách/quy trình)', paraphrase: 'carry out / enforce', exampleEn: 'Factories must implement strict hygiene protocols.' },
        { term: 'affordable', meaningVi: 'giá cả phải chăng', paraphrase: 'reasonably priced / economical', exampleEn: 'Healthy meals should be affordable for working families.' },
        { term: 'preserve', meaningVi: 'bảo quản (thực phẩm) / gìn giữ (văn hóa)', paraphrase: 'maintain / keep fresh', exampleEn: 'Modern refrigeration helps preserve nutrients longer.' },
        { term: 'substantial', meaningVi: 'đáng kể, lớn', paraphrase: 'significant / considerable', exampleEn: 'There has been a substantial rise in food exports.' },
      ],
      examTraps: [
        'Dùng từ lặp đi lặp lại trong bài Writing (ví dụ dùng "important" 5 lần thay vì đổi sang "vital / crucial / essential").',
      ],
    },
  },
};
