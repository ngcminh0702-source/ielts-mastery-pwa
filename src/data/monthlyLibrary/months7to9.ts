import { MonthlyHandbookEntry } from './index';

export const MONTHS_7_TO_9_HANDBOOK: MonthlyHandbookEntry[] = [
  {
    month: 7,
    stage: 3,
    weeksLabel: 'Tuần 25 – 28',
    targetBand: '6.0 → 6.5',
    title: 'Ngữ pháp Band 7.0 (Đảo ngữ, Câu chẻ, Hedging), Speaking Part 3 & Simon 13–24',
    summaryVi:
      'Tháng 7 nâng độ sắc nét của Writing & Speaking lên vùng an toàn 6.5: đặt 1–2 cấu trúc Đảo ngữ/Câu chẻ chuẩn xác, luyện Speaking Part 3 khung O.R.E.C và chốt trọn 24 chủ đề Simon (nhấn mạnh Food, Science & Animals).',
    driveKeywords: ['cambridge guide', 'idea for writing', 'advantage writing'],
    grammarRules: [
      {
        title: 'Đảo ngữ Nhấn mạnh Band 7.0 (Not only ... but also / Only by)',
        formula: 'Not only + [Aux: does/do/did/can] + S + V0, but + S + also + V  |  Only by + V-ing + can + S + V0',
        explanationVi: 'Chỉ cần dùng đúng 1 câu Đảo ngữ sạch lỗi trong bài Writing Task 2 là đủ tạo ấn tượng mạnh cho tiêu chí Grammatical Range.',
        exampleEn: 'Not only does cold-chain innovation extend shelf life, but it also minimizes post-harvest losses.',
        exampleVi: 'Đổi mới chuỗi lạnh không chỉ kéo dài hạn sử dụng mà còn giảm thiểu thất thoát sau thu hoạch.',
      },
      {
        title: 'Câu chẻ (It-Cleft) & Ngôn ngữ Hedging học thuật',
        formula: 'It is + [Yếu tố trọng tâm] + that + V...  |  Hedging: tend to / arguably / is likely to',
        explanationVi: 'Tránh khẳng định tuyệt đối 100% ("Always causes...") bằng Hedging để lập luận chặt chẽ chuẩn học thuật.',
        exampleEn: 'It is consistent daily practice, rather than innate talent, that tends to produce IELTS fluency.',
        exampleVi: 'Chính sự luyện tập đều đặn mỗi ngày, chứ không phải năng khiếu bẩm sinh, thường tạo nên sự trôi chảy IELTS.',
      },
      {
        title: 'Nối mạch tự nhiên bằng Referencing (Band 7.0 Coherence)',
        formula: 'This trend / Such measures / These findings / The former ... the latter',
        explanationVi: 'Giảm lạm dụng từ nối máy móc ("Firstly, Secondly, Moreover") bằng đại từ chỉ định nối thẳng với ý câu trước.',
        exampleEn: 'Supermarkets discount near-expiry items. Such measures cut food waste by up to 40%.',
        exampleVi: 'Siêu thị giảm giá hàng cận date. Những biện pháp như vậy cắt giảm rác thải thực phẩm tới 40%.',
      },
    ],
    vocabBank: [
      { term: 'food security', meaningVi: 'an ninh lương thực', paraphrase: 'reliable access to safe food', exampleEn: 'Climate-resilient crops are vital for global food security.', topic: 'Food & Science' },
      { term: 'biodegradable packaging', meaningVi: 'bao bì phân hủy sinh học', paraphrase: 'compostable eco-containers', exampleEn: 'Switching to biodegradable packaging reduces ocean plastic.', topic: 'Environment' },
      { term: 'sustainable supply chain', meaningVi: 'chuỗi cung ứng bền vững', paraphrase: 'eco-friendly distribution network', exampleEn: 'Global brands are auditing suppliers for sustainable supply chains.', topic: 'Industry' },
      { term: 'cutting-edge technology', meaningVi: 'công nghệ tiên tiến nhất', paraphrase: 'state-of-the-art innovation', exampleEn: 'Studying abroad exposes professionals to cutting-edge food technology.', topic: 'Technology' },
      { term: 'substantiate', ipa: '/səbˈstæn.ʃi.eɪt/', meaningVi: 'chứng minh bằng dẫn chứng cụ thể', paraphrase: 'back up with evidence', exampleEn: 'Always substantiate your Task 2 arguments with clear examples.', topic: 'Academic' },
      { term: 'consensus', ipa: '/kənˈsen.səs/', meaningVi: 'sự đồng thuận chung', paraphrase: 'general agreement', exampleEn: 'There is broad scientific consensus on limiting ultra-processed sugar.', topic: 'Academic' },
    ],
    skillTactics: [
      {
        skill: 'Speaking',
        title: 'Speaking Part 3: Công thức O.R.E.C + Câu đệm tránh im lặng',
        stepsVi: [
          'Opinion (Broadly speaking...) → Reason → Example (góc độ xã hội, KHÔNG chỉ nói về bản thân) → Contrast (On the flip side...).',
          'Khi gặp câu khó: dùng ngay câu đệm ("That’s a tricky question, let me think for a second...") để mua 2–3 giây suy nghĩ.',
        ],
        trapVi: 'Im lặng quá 3 giây hoặc trả lời Part 3 quá cá nhân như Part 1.',
      },
    ],
  },
  {
    month: 8,
    stage: 4,
    weeksLabel: 'Tuần 29 – 32',
    targetBand: '6.5',
    title: 'Thực chiến Đề chuẩn (Official Guide & Cambridge 15–19): Bấm giờ & Soi bẫy',
    summaryVi:
      'Tháng 8 chuyển sang công thức 1-5-1: giải đề chuẩn bấm giờ nghiêm ngặt, khóa vững chiến thuật chia thời gian 15–20–25 cho Reading, nghe 1 lần duy nhất 1.0x và mổ xẻ 100% câu sai vào Sổ Lỗi.',
    driveKeywords: ['cambridge guide', 'practice-tests', 'cambridge ielts 20'],
    grammarRules: [
      {
        title: 'Rút gọn Mệnh đề Trạng ngữ (Participle Clauses)',
        formula: '[Faced with / Driven by / Having analyzed] + ..., [S cùng chủ ngữ] + V...',
        explanationVi: 'Hai mệnh đề BẮT BUỘC phải cùng chủ ngữ S (Chủ động → V-ing; Bị động → V3-ed).',
        exampleEn: 'Faced with rising shipping costs, exporters are diversifying regional hubs.',
        exampleVi: 'Đối mặt với chi phí vận tải tăng cao, các nhà xuất khẩu đang đa dạng hóa trung tâm khu vực.',
      },
    ],
    vocabBank: [
      { term: 'discrepancy', meaningVi: 'sự chênh lệch / mâu thuẫn số liệu', paraphrase: 'marked difference / gap', exampleEn: 'Auditors investigated the discrepancy between lab and warehouse readings.', topic: 'Academic' },
      { term: 'allocate', meaningVi: 'phân bổ (thời gian / ngân sách)', paraphrase: 'assign / distribute', exampleEn: 'Allocate 15, 20, and 25 minutes across the three Reading passages.', topic: 'Exam Strategy' },
      { term: 'stamina', meaningVi: 'sức bền tinh thần trong kỳ thi 3 tiếng', paraphrase: 'endurance', exampleEn: 'Full mock sessions build stamina for exam day.', topic: 'Exam Strategy' },
      { term: 'resilience', meaningVi: 'khả năng chống chịu / phục hồi', paraphrase: 'adaptability under pressure', exampleEn: 'Regional diversification strengthens supply-chain resilience.', topic: 'Business' },
    ],
    skillTactics: [
      {
        skill: 'Reading',
        title: 'Luật chia giờ vàng 15 – 20 – 25 phút (40 câu)',
        stepsVi: [
          'Passage 1 (dễ nhất): tối đa 15 phút (mục tiêu 11–12/13 câu).',
          'Passage 2 (vừa): tối đa 20 phút (mục tiêu 9–10/13 câu).',
          'Passage 3 (khó nhất): 25 phút còn lại (mục tiêu 7–8/14 câu) → Tổng 27–30/40 = Band 6.5–7.0!',
        ],
        trapVi: 'Sa lầy quá 2 phút vào 1 câu khó ở Passage 1 khiến thiếu giờ cho Passage 3.',
      },
      {
        skill: 'Listening',
        title: 'Bản đồ điểm an toàn Band 6.5 (≥ 28/40 câu)',
        stepsVi: [
          'Khóa chắc Part 1 (9–10/10) + Part 2 (7–8/10) + Part 3 (6/10) + Part 4 (6/10) = 28–30/40.',
          'Gắn file MP3 thật từ bộ Drive vào Phòng Thi để tai quen hoàn toàn giọng Anh–Úc–Mỹ.',
        ],
        trapVi: 'Mất 3–4 điểm oan chỉ vì thiếu "-s" số nhiều hoặc viết quá giới hạn số từ ("NO MORE THAN TWO WORDS").',
      },
    ],
  },
  {
    month: 9,
    stage: 4,
    weeksLabel: 'Tuần 33 – 36',
    targetBand: '6.5+ (All ≥ 6.0)',
    title: 'Nước rút Cambridge IELTS 20, Cứu kỹ năng yếu nhất & Playbook Phòng thi',
    summaryVi:
      'Tháng cuối cùng chốt hạ toàn bộ Cambridge IELTS 20 Academic, tập trung kéo kỹ năng thấp nhất vượt ngưỡng an toàn 6.0+, luyện sức bền 3 tiếng liên tiếp và rà soát Checklist 4 phút cuối.',
    driveKeywords: ['cambridge ielts 20', 'cam 20', 'practice-tests'],
    grammarRules: [
      {
        title: 'Checklist Soát Lỗi 4 Phút Cuối trước khi nộp Writing (Cứu 0.5 Band)',
        formula: '1. Chủ ngữ – Động từ (S–V) → 2. Thì (Quá khứ/Hiện tại) → 3. Mạo từ (a/an/the) & Số nhiều (-s) → 4. Chính tả & Số từ (≥150 / ≥250)',
        explanationVi: '4 phút cuối tuyệt đối KHÔNG viết thêm ý mới — chỉ quét đúng 4 loại lỗi này để giữ chắc GRA ≥ 6.5.',
        exampleEn: 'Checking articles, plural endings, and verb agreement in the final four minutes protects your band score.',
        exampleVi: 'Kiểm tra mạo từ, đuôi số nhiều và chia động từ trong 4 phút cuối bảo vệ điểm số của bạn.',
      },
    ],
    vocabBank: [
      { term: 'calibration', meaningVi: 'hiệu chuẩn độ chính xác theo chuẩn đề thật', paraphrase: 'fine-tuning', exampleEn: 'Week 36 focuses on final band calibration across all four skills.', topic: 'Final Sprint' },
      { term: 'overarching trend', meaningVi: 'xu hướng bao trùm tổng thể (Task 1 Overview)', paraphrase: 'main overall pattern', exampleEn: 'The overarching trend shows rapid adoption of clean energy.', topic: 'Writing Task 1' },
      { term: 'joint efforts', meaningVi: 'nỗ lực phối hợp chung (Kết bài Task 2)', paraphrase: 'coordinated action', exampleEn: 'Mitigating food waste requires joint efforts from retailers and households.', topic: 'Writing Task 2' },
      { term: 'indispensable', ipa: '/ˌɪn.dɪˈspen.sə.bəl/', meaningVi: 'không thể thiếu được', paraphrase: 'essential / vital', exampleEn: 'English proficiency has become indispensable for international postgraduate study.', topic: 'Study Abroad' },
    ],
    skillTactics: [
      {
        skill: 'Writing',
        title: 'Kỷ luật 60 phút Writing (20p Task 1 + 40p Task 2)',
        stepsVi: [
          'Đúng phút 20 dù Task 1 chưa hoàn hảo 100% cũng PHẢI chuyển sang Task 2 (vì Task 2 chiếm 2/3 điểm).',
          'Đảm bảo Task 1 có Overview rõ ràng (≥150 từ) và Task 2 có lập trường rõ + 2 đoạn PEEL (≥250 từ).',
        ],
        trapVi: 'Viết Task 1 quá 30 phút làm Task 2 thiếu kết bài hoặc dưới 250 từ.',
      },
      {
        skill: 'Speaking',
        title: 'Tâm lý & Nhịp độ phòng thi Speaking 15 phút',
        stepsVi: [
          'Nói rõ ràng, tốc độ vừa phải, ưu tiên tự nhiên và ít dừng im lặng hơn là cố nhồi từ khó rồi vấp.',
          'Tận dụng câu chuyện thật về ngành Thực phẩm, công việc và mục tiêu Du học để câu trả lời luôn có chiều sâu.',
        ],
        trapVi: 'Quá căng thẳng sợ sai ngữ pháp nhỏ khiến tốc độ nói bị đứt quãng (mất điểm Fluency).',
      },
    ],
  },
];
