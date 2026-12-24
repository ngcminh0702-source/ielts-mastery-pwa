import { buildWeekLessons, WeekDayContent } from './weekFactory';

const makeSprintWeek = (
  weekNumber: number,
  startLesson: number,
  bookName: string,
  focusTag: string,
  days: [string, string, string, string, string, string, string],
  prompts: [string, string, string, string, string, string, string],
  readingTopics: [string, string, string, string, string, string, string]
) =>
  buildWeekLessons({
    weekNumber,
    startLesson,
    stage: 4,
    unitTitle: `Tuần ${weekNumber} (Tháng 9) — ${bookName} (${focusTag})`,
    sourceBook: `${bookName} + Error Log & Band 6.5+ Calibration`,
    grammarTip: `Chiến thuật chốt Band 6.5+ (${bookName}): Kiểm soát sạch lỗi mạo từ, S–V, chia thì, giới từ và đặt 1–2 câu phức (Đảo ngữ / Câu chẻ / Rút gọn) chuẩn xác.`,
    grammarFills: [
      ['Not only ___ (does / do) cold-chain technology preserve nutrients, it also reduces waste.', ['does'], 'Đảo ngữ Not only + does + S + V0.'],
      ['It is disciplined error tracking ___ (that / what) secures all four skills above 6.0.', ['that'], 'Câu chẻ It is ... that.'],
      ['___ (Faced / Facing) with strict 60-minute limits, allocate 15-20-25 minutes per passage.', ['Faced'], 'Rút gọn bị động: Faced with.'],
      ['The proportion of organic food exports ___ (have) risen steadily since 2020.', ['has'], 'Chủ ngữ "The proportion" số ít → has.'],
      ['Task 1 and Task 2 require 20 and 40 minutes ___ (respectively / together).', ['respectively'], 'respectively = lần lượt là.'],
      ['By the end of Week 36, your accuracy will have ___ (improve) markedly.', ['improved'], 'Tương lai hoàn thành: will have + V3.'],
      ['Seldom ___ (have / has) international food standards been stricter than today.', ['have'], 'Đảo ngữ Seldom + have + S (số nhiều).'],
      ['___ (Unless / Provided) you write a clear Overview, Task 1 TA is capped below 6.0.', ['Unless'], 'Unless = Trừ khi.'],
      ['Only by reviewing every trap ___ (can / do) careless slips be eliminated.', ['can'], 'Only by + V-ing + modal + S + V0.'],
      ['High-scoring essays ___ (chứng minh bằng dẫn chứng, s...) claims with concrete real-world examples.', ['substantiate'], 'substantiate = chứng minh bằng dẫn chứng.'],
      ['Consumption peaked ___ (at / by) 45 kilograms per capita in 2023.', ['at'], 'peak at + mức đỉnh.'],
      ['Processed snacks accounted ___ (for / of) nearly a quarter of retail sales.', ['for'], 'account for = chiếm tỷ trọng.'],
      ['The old warehouse was ___ (convert) into a certified food research hub.', ['converted'], 'Bị động quá khứ: was converted into.'],
      ['Should governments ___ (subsidize) green packaging, adoption would accelerate.', ['subsidize'], 'Đảo ngữ điều kiện loại 1: Should + S + V0.'],
      ['___ (What / That) matters most on exam day is calm pacing and precision.', ['What'], 'Mệnh đề danh từ What + V.'],
    ],
    grammarMcqs: [
      ['Phân bổ thời gian vàng cho Reading 60 phút (3 Passages):', ['30-20-10', '15-20-25', '25-20-15', '20-20-20 cứng nhắc'], 1, '15p Passage 1 → 20p Passage 2 → 25p Passage 3.'],
      ['Phân bổ thời gian chuẩn cho Writing 60 phút:', ['30p Task 1 + 30p Task 2', '20p Task 1 + 40p Task 2', '40p Task 1 + 20p Task 2', '10p Task 1 + 50p Task 2'], 1, 'Task 2 chiếm 2/3 điểm nên cần 40 phút.'],
      ['Nguyên tắc xử lý khi lỡ 1 câu trong Listening thật:', ['Dừng lại cố nhớ câu cũ', 'Bỏ qua ngay và bắt kịp câu tiếp theo', 'Đoán bừa hết cả bài', 'Hoảng loạn bỏ Part'], 1, 'Bỏ 1 câu để cứu 9 câu sau.'],
      ['Số câu đúng an toàn để đạt Band 6.5 Listening/Reading:', ['18–20/40', '23–25/40', '27–29/40', '38–40/40'], 2, '27–29/40 đảm bảo vùng an toàn 6.5.'],
      ['Yếu tố bắt buộc để Writing Task 1 đạt ≥ 6.0 Task Achievement:', ['Chép hết 100% số liệu', 'Đoạn Overview rõ xu hướng chính + so sánh chọn lọc', 'Nêu ý kiến cá nhân', 'Viết trên 350 từ'], 1, 'Overview + chọn lọc & so sánh dữ liệu chính.'],
      ['Cách trả lời Speaking Part 3 khi gặp câu hỏi khó:', ['Im lặng 10 giây', 'Dùng câu đệm tự nhiên + khung O.R.E.C', 'Nói "I don’t know"', 'Đổi sang chủ đề khác'], 1, 'Câu đệm giúp mua 2–3 giây suy nghĩ tự nhiên.'],
      ['Lỗi dễ mất điểm oan nhất trong Listening Part 1 & 4:', ['Viết chữ in hoa', 'Sai chính tả & thiếu đuôi -s số nhiều', 'Gạch chân từ khóa', 'Đọc trước câu hỏi'], 1, 'Chính tả & số nhiều -s/-es.'],
      ['Trong Reading Y/N/NG, đáp án NO nghĩa là:', ['Bài không nhắc đến', 'Thông tin trái ngược với quan điểm tác giả', 'Tác giả đồng tình', 'Không chắc chắn'], 1, 'NO = trái ngược quan điểm tác giả; NOT GIVEN = không có thông tin.'],
    ],
    grammarOrders: [
      ['Calm pacing and strict error review turn six-zero into six-five.', 'Chủ ngữ ghép + V0.'],
      ['Not only does daily shadowing sharpen listening, it also builds speaking confidence.', 'Đảo ngữ Not only.'],
      ['It is consistent execution across all four skills that guarantees overseas admission.', 'Câu chẻ nhấn mạnh.'],
      ['Faced with unfamiliar vocabulary, rely on context clues and word families.', 'Rút gọn bị động.'],
      ['Checking plural endings and articles in the final minutes saves easy marks.', 'V-ing chủ ngữ.'],
    ],
    vocabTip: `Band 6.5+ Precision Vocab (${bookName}): calibration, stamina, substantiate, consensus, discrepancy, traceability, sustainable, feasible, mitigate, allocate.`,
    vocabBank: [
      ['discrepancy', 'noticeable difference between two figures or claims', 'similarity', 'agreement'],
      ['traceability', 'ability to track food or goods through the supply chain', 'secrecy', 'confusion'],
      ['substantiate', 'support an argument with clear evidence or examples', 'ignore', 'weaken'],
      ['consensus', 'general agreement among a group of experts', 'conflict', 'doubt'],
      ['allocate', 'distribute time or resources systematically', 'waste', 'hoard'],
      ['mitigate', 'make a risk or negative impact less severe', 'worsen', 'double'],
      ['feasible', 'practical and capable of being done successfully', 'impossible', 'absurd'],
      ['stamina', 'mental endurance to stay sharp through a 3-hour exam', 'fatigue', 'panic'],
      ['sustainable', 'able to continue long-term without harming the environment', 'wasteful', 'short-lived'],
      ['calibration', 'fine-tuning accuracy against real exam benchmarks', 'guessing', 'rushing'],
    ],
    vocabOrders: [
      ['Clear traceability systems protect consumers and strengthen export credibility.', 'Collocation ngành thực phẩm.'],
      ['Allocating five minutes for proofreading prevents avoidable grammar slips.', 'Chiến thuật phòng thi.'],
    ],
    listenTip: `Exam-Day Listening (${bookName}): Nghe 1 lần tốc độ 1.0x, theo dõi Signposting ở Part 4 và kiểm tra chính tả/số nhiều ngay khi kết thúc.`,
    listenMcqs: [
      ['What is the main focus of the food-tech lecture?', 'Today we will examine how cold-chain sensors cut spoilage by thirty percent before moving to biodegradable packaging.', ['Packaging cost only', 'Cold-chain sensors and biodegradable packaging', 'Restaurant menus', 'History of salt'], 1, 'Nhắc rõ cold-chain sensors và biodegradable packaging.'],
      ['Why did the two students revise their research survey?', 'We initially planned to interview fifty shoppers, but our tutor advised expanding the sample to two hundred for reliability.', ['It was too long', 'Their tutor advised a larger sample for reliability', 'Shoppers refused', 'Budget ran out'], 1, 'Tăng mẫu lên 200 để tăng độ tin cậy.'],
      ['Which session was moved to Thursday afternoon?', 'The quality audit stays on Tuesday, whereas the international study workshop has been moved to Thursday afternoon.', ['Quality audit', 'International study workshop', 'Lab safety test', 'Staff lunch'], 1, 'Workshop chuyển sang chiều thứ Năm.'],
      ['What does the speaker warn about Part 4 lectures?', 'Remember there is no pause halfway through Part 4, so scan all ten questions beforehand.', ['Audio plays twice', 'No pause halfway through Part 4', 'Only 5 questions', 'No spelling required'], 1, 'Part 4 chạy liền mạch 10 câu không nghỉ.'],
      ['What is the minimum target band per skill?', 'To qualify for the postgraduate scholarship, applicants need an overall 6.5 with no individual band below 6.0.', ['5.5', '6.0', '6.5', '7.0'], 1, 'Không kỹ năng nào dưới 6.0.'],
      ['Which factor most improved the candidate’s Speaking fluency?', 'Practicing five minutes of daily shadowing aloud helped her stop translating word-for-word from Vietnamese.', ['Memorizing 50 essays', 'Five minutes of daily shadowing aloud', 'Speaking only once a month', 'Avoiding Part 3'], 1, 'Shadowing thành tiếng mỗi ngày.'],
    ],
    listenFills: [
      ['Nghe phần trăm giảm hao hụt (gõ số):', 'Smart refrigeration reduced post-harvest spoilage by thirty percent.', ['30', '30%', 'thirty'], '30%.'],
      ['Nghe tên tiêu chuẩn kiểm định:', 'All export batches must pass the ISO standard before shipment.', ['ISO', 'iso'], 'ISO.'],
      ['Nghe thời gian viết Task 2 (gõ số):', 'Reserve exactly forty minutes for Writing Task 2.', ['40', 'forty'], '40 phút.'],
      ['Nghe số từ tối thiểu Task 2:', 'Your Task 2 essay must be at least two hundred and fifty words.', ['250'], '250 từ.'],
    ],
    swTip: `Final Output Calibration (${bookName}): Writing viết gọn sạch lỗi theo PEEL/Overview; Speaking nói tự nhiên 100% thành tiếng theo A.R.E / P.P.F / O.R.E.C.`,
    swFills: [
      ['Overall, the chart ___ (illustrate) a steady shift toward sustainable food choices.', ['illustrates'], 'Hiện tại đơn số ít: illustrates.'],
      ['In conclusion, the long-term career benefits of studying abroad far ___ (vượt xa, o...) initial costs.', ['outweigh'], 'outweigh = vượt trội hơn.'],
      ['Not only does regular reading expand vocabulary, but it also ___ (improve) writing speed.', ['improves'], 'Chủ ngữ "it" số ít → improves.'],
    ],
    swMcqs: [
      ['Thứ tự ưu tiên khi soát bài Writing trong 4 phút cuối:', ['Đổi toàn bộ luận điểm', 'Kiểm tra S–V, thì, mạo từ a/an/the, số nhiều -s & chính tả', 'Xóa đoạn Overview', 'Thêm 1 đoạn thân bài mới'], 1, 'Sửa lỗi chính xác giúp giữ chắc GRA ≥ 6.5.'],
      ['Cách mở đầu tự nhiên cho Speaking Part 2:', ['I will read my essay now.', 'I’d like to talk about...', 'Number one is...', 'My topic is finished.'], 1, 'I’d like to talk about...'],
    ],
    days: days.map(
      (sub, i): WeekDayContent => ({
        subtitle: sub,
        readingTitle: `${bookName} — ${readingTopics[i]}`,
        readingParagraphs: [
          `In modern academic and industrial contexts, ${readingTopics[i].toLowerCase()} requires systematic planning, reliable data, and strict quality verification. Researchers note that organizations combining clear standards with continuous training consistently outperform those relying on ad-hoc methods.`,
          `At the same time, rapid globalization has raised expectations among both consumers and universities. Whether evaluating food supply chains or preparing for overseas postgraduate study, individuals who analyze errors objectively and refine their processes achieve durable Band 6.5+ results.`,
        ],
        readingMcqs: [
          [
            `According to the passage on ${readingTopics[i]}, organizations using clear standards and continuous training outperform ad-hoc approaches.`,
            ['TRUE', 'FALSE', 'NOT GIVEN'],
            0,
            'Khớp trực tiếp câu 2 đoạn 1 ("consistently outperform those relying on ad-hoc methods") → TRUE.',
          ],
          [
            'Globalization has lowered expectations among consumers and universities.',
            ['TRUE', 'FALSE', 'NOT GIVEN'],
            1,
            'Đoạn 2 nói globalization "has raised expectations" (trái ngược với lowered) → FALSE.',
          ],
          [
            'The passage states the exact cost of implementing quality training programs.',
            ['TRUE', 'FALSE', 'NOT GIVEN'],
            2,
            'Bài không nhắc đến chi phí cụ thể → NOT GIVEN.',
          ],
        ],
        readingFills: [
          ['Organizations combining clear standards with continuous _____ perform better.', ['training'], 'continuous training.'],
          ['Individuals who analyze _____ objectively achieve durable results.', ['errors'], 'analyze errors objectively.'],
        ],
        writingPrompt: prompts[i],
        swOrders: [
          ['Clear planning and objective error review guarantee steady progress across every skill.', 'Cấu trúc học thuật rõ ràng.'],
          ['Investing in international standards benefits both local industries and global careers.', 'Cấu trúc Both...and.'],
        ],
      })
    ) as [
      WeekDayContent,
      WeekDayContent,
      WeekDayContent,
      WeekDayContent,
      WeekDayContent,
      WeekDayContent,
      WeekDayContent
    ],
  });

export const WEEK_33_LESSONS = makeSprintWeek(
  33,
  225,
  'Cambridge IELTS 20 Academic',
  'Test 1 & Test 2 Thực chiến',
  [
    'Cam 20 Test 1 — Reading Full Timing (15-20-25)',
    'Cam 20 Test 1 — Listening 1.0x & Distractor Audit',
    'Cam 20 Test 1 — Writing Task 1 & 2 (60m Back-to-Back)',
    'Cam 20 Test 2 — Reading Passages 1–3 & Paraphrase Log',
    'Cam 20 Test 2 — Listening Parts 1–4 & Spelling Check',
    'Cam 20 Test 2 — Speaking Full 3 Parts Mock',
    'Tổng kết Error Log Tuần 33 & Ôn SRS 100%',
  ],
  [
    'Task 1 (20p): Mô tả biểu đồ so sánh tỷ lệ tiêu thụ thực phẩm hữu cơ và chế biến sẵn giai đoạn 2015–2025.',
    'Task 2 (40p): Strict food safety laws are the responsibility of governments rather than private companies. To what extent do you agree or disagree?',
    'Full 60p Writing Sprint: Viết trọn Task 1 (150+ từ) và Task 2 (250+ từ) rồi bấm AI chấm từng câu.',
    'Speaking Part 2 (2p): Describe a challenging project you completed at work and what you learned from it.',
    'Task 2 Outline (10p): Dùng Ma trận 5 góc nhìn lập dàn ý về tác động của công nghệ tự động hóa đến việc làm.',
    'Speaking Part 1–2–3 Full Mock: Thu âm trọn bộ 15 phút về Work, Food & Overseas Study.',
    'Viết lại 5 câu yếu nhất trong Error Log Tuần 33 lên chuẩn Band 6.5–7.0.',
  ],
  [
    'Cold-Chain Logistics & Global Food Safety',
    'Urban Nutrition & Consumer Labeling',
    'Automated Quality Control in Modern Plants',
    'Cross-Border Postgraduate Research Trends',
    'Sustainable Packaging & Waste Reduction',
    'Behavioral Economics in Healthy Eating',
    'Weekly Error Pattern Synthesis',
  ]
);

export const WEEK_34_LESSONS = makeSprintWeek(
  34,
  232,
  'Cambridge IELTS 20 Academic',
  'Test 3 & Test 4 + Cứu kỹ năng yếu nhất',
  [
    'Cam 20 Test 3 — Reading 60m & Y/N/NG Precision',
    'Cam 20 Test 3 — Listening Part 3–4 Academic Lecture',
    'Cam 20 Test 3 — Writing Task 1 Process + Task 2 Discussion',
    'Cam 20 Test 4 — Reading Full 40 Qs (Target ≥ 28/40)',
    'Cam 20 Test 4 — Listening Full 40 Qs (Target ≥ 28/40)',
    'Weakest-Skill Rescue: Kéo kỹ năng thấp nhất vượt 6.0+',
    'Tổng kết Error Log Tuần 34 & Chốt SRS trọng tâm',
  ],
  [
    'Task 1 Process (20p): Mô tả quy trình sản xuất và đóng gói sữa thanh trùng (8 bước, Hiện tại đơn Bị động).',
    'Task 2 Discussion (40p): Some believe studying abroad is essential for career success, while others think domestic experience is enough. Discuss both views and give your opinion.',
    'Writing Precision Drill: Viết 2 đoạn PEEL dùng ít nhất 1 Đảo ngữ (Not only) và 1 Câu chẻ (It is... that).',
    'Speaking Part 3 (O.R.E.C): How will artificial intelligence reshape food production and healthcare in the next decade?',
    'Task 1 Table (20p): So sánh kim ngạch xuất khẩu nông sản 4 quốc gia bằng "respectively" và bội số.',
    'Speaking Part 2 (2p): Describe a skill you are currently learning that will help your future career.',
    'Chấm lại 1 bài Writing cũ của Tháng 6 bằng AI và viết lại bản nâng cấp Band 6.5+.',
  ],
  [
    'Pasteurization & Modern Food Preservation',
    'International Academic Mobility & Innovation',
    'Data-Driven Agriculture & Crop Resilience',
    'Public Health Policy & Sugar Taxation',
    'Microbiology in Everyday Fermentation',
    'Time Management Under Exam Pressure',
    'Weakest-Skill Diagnostic Review',
  ]
);

export const WEEK_35_LESSONS = makeSprintWeek(
  35,
  239,
  'Official Cambridge Guide & Collins Tests',
  'Full Mock 3 Tiếng (Sức bền phòng thi)',
  [
    'Full Mock A — Listening (30p) + Reading (60p) liên tiếp',
    'Full Mock A — Writing (60p) + Speaking (15p) & AI Audit',
    'Phân tích sâu 100% lỗi sai Mock A vào Error Log',
    'Full Mock B — Listening (30p) + Reading (60p) liên tiếp',
    'Full Mock B — Writing (60p) + Speaking (15p) & AI Audit',
    'Collins Practice Test — Chốt chiến thuật Map & Matching Headings',
    'Tổng kết Sức bền & Rà soát Band 4 kỹ năng (All ≥ 6.0)',
  ],
  [
    'Mock A Writing (60p): Task 1 Line Graph + Task 2 Advantages/Disadvantages (Outweigh).',
    'Mock A Speaking (15p): Thu âm trọn 3 phần — tự nghe lại bắt lỗi đuôi -s/-ed và tốc độ nói.',
    'Error Repair: Viết lại toàn bộ câu sai ngữ pháp ở Mock A và lưu 5 Collocation mới vào SRS.',
    'Mock B Writing (60p): Task 1 Map + Task 2 Problem & Solution về rác thải nhựa bao bì thực phẩm.',
    'Mock B Speaking (15p): Thực hành Part 3 với 5 câu hỏi khó dùng câu đệm tự nhiên.',
    'Task 2 Two-Part (40p): Why are more working adults returning to university abroad, and is this a positive trend?',
    'Rà soát biểu đồ Band History trong Phòng Thi — xác nhận cả 4 kỹ năng ổn định ≥ 6.0.',
  ],
  [
    'Endurance & Cognitive Focus in 3-Hour Exams',
    'Circular Economy in Food Packaging',
    'Urban Transport & Commuter Well-Being',
    'Lifelong Learning for Mid-Career Professionals',
    'Global Supply Chains After Disruption',
    'Precision Paraphrasing Under Time Limits',
    'Pre-Exam Readiness Assessment',
  ]
);

export const WEEK_36_LESSONS = makeSprintWeek(
  36,
  246,
  'Final Band 6.5+ Calibration',
  'Tuần Về Đích — Tự tin bước vào phòng thi',
  [
    'Rà soát 12 Khung Ngữ pháp Khối A & Lỗi hay lặp nhất',
    'Ôn tập 50 Collocations & Paraphrase Vàng cho cả 4 kỹ năng',
    'Listening Final Warm-up (1.0x — Chốt bẫy Part 1 & Part 4)',
    'Reading Final Warm-up (15-20-25 — Chốt T/F/NG & Headings)',
    'Writing Final Playbook (Task 1 Overview + Task 2 PEEL)',
    'Speaking Final Dress Rehearsal (Tự tin giao tiếp & Du học)',
    'NGÀY VỀ ĐÍCH: Checklist Phòng thi & Tự tin IELTS 6.5+!',
  ],
  [
    'Viết nhanh 3 đoạn Overview Task 1 (Line, Pie, Process) trong 12 phút — không cần viết cả bài.',
    'Viết nhanh 3 Mở bài + Dàn ý PEEL Task 2 trong 15 phút để giữ phản xạ không bí ý.',
    'Speaking Part 1 Warm-up (10 câu): Trả lời mượt 3 câu A.R.E với ngữ điệu tự tin.',
    'Reading Speed Check: 1 Passage 13 câu trong đúng 18 phút, kiểm soát chính xác tuyệt đối.',
    'Writing Light Practice: Viết 1 bài Task 2 trọn vẹn 260 từ sạch lỗi, nhờ AI xác nhận Band 6.5+.',
    'Speaking Final Mock 15 phút: Nói to rõ ràng như trước giám khảo thật, không dừng im lặng quá 2 giây.',
    'Thư giãn, đọc lại 20 thẻ SRS cốt lõi & chuẩn bị giấy tờ thi thật — Chúc bạn đạt 6.5+ rực rỡ!',
  ],
  [
    'Core Grammar Accuracy Checklist',
    'High-Frequency Academic Paraphrase Bank',
    'Listening Distractor Immunity',
    'Reading Pacing & Verification Routine',
    'Writing Coherence & Proofreading Habit',
    'Speaking Fluency & Natural Delivery',
    'Exam-Day Calmness & Peak Performance',
  ]
);
