import { MonthlyHandbookEntry } from './index';

export const MONTHS_1_TO_3_HANDBOOK: MonthlyHandbookEntry[] = [
  {
    month: 1,
    stage: 1,
    weeksLabel: 'Tuần 1 – 4',
    targetBand: 'B1 → 4.5–5.0',
    title: 'Vá gốc Ngữ pháp cốt lõi, Mở tai Số/Tên & Phản xạ A.R.E',
    summaryVi:
      'Tháng 1 xây móng chắc cho người khối A: làm chủ 4 nhóm ngữ pháp nền tảng (Hiện tại, Tương lai/Modals, Mạo từ & Đếm được, Điều kiện 0–3), mở tai nghe bắt số/giờ/bẫy tự sửa ý ở Part 1 và nạp bộ từ vựng/Phrasal Verbs gốc.',
    driveKeywords: ['grammar in use', 'basic ielts listening', 'phrasal verbs'],
    grammarRules: [
      {
        title: 'Hiện tại đơn vs Hiện tại tiếp diễn & Hòa hợp S–V',
        formula: 'S + V(s/es) [Sự thật/Quy trình]  ≠  S + am/is/are + V-ing [Đang diễn ra/Xu hướng tạm thời]',
        explanationVi: 'Chủ ngữ số ít hoặc không đếm được (Food safety, Quality control) bắt buộc chia động từ số ít. Không chia V-ing với động từ trạng thái (know, believe, contain, prefer).',
        exampleEn: 'Our food plant processes ten tonnes of fresh milk daily, and demand for organic dairy is rising.',
        exampleVi: 'Nhà máy thực phẩm của chúng tôi chế biến 10 tấn sữa tươi mỗi ngày, và nhu cầu sữa hữu cơ đang tăng.',
      },
      {
        title: 'Thì Tương lai & Động từ khuyết thiếu (Modals)',
        formula: 'be going to + V0 (kế hoạch) | will + V0 (dự đoán) | should/must/could/might + V0 (khuyên/giả định)',
        explanationVi: 'Modal Verbs không thêm "to" hay "-s". Trong IELTS Writing & Speaking, dùng "should / could / might" để đưa giải pháp khách quan thay vì khẳng định cứng nhắc.',
        exampleEn: 'Authorities should enforce stricter cold-chain standards across food distributors.',
        exampleVi: 'Nhà chức trách nên áp dụng tiêu chuẩn chuỗi lạnh nghiêm ngặt hơn với các nhà phân phối thực phẩm.',
      },
      {
        title: 'Mạo từ (a/an/the/Ø) & Danh từ Không đếm được',
        formula: 'Chưa xác định (số ít) → a/an | Đã xác định → the | Nói chung (số nhiều / không đếm được) → Ø',
        explanationVi: 'Tuyệt đối không thêm "-s" vào danh từ không đếm được kinh điển: information, equipment, advice, research, knowledge, traffic, furniture.',
        exampleEn: 'Food safety is vital. The equipment in our lab undergoes calibration every week.',
        exampleVi: 'An toàn thực phẩm (Ø) rất quan trọng. Thiết bị trong phòng lab của ta (The, không đếm được → undergoes) được hiệu chuẩn mỗi tuần.',
      },
      {
        title: 'Hệ thống Câu Điều kiện 0–1–2–3 & Đảo ngữ bỏ If',
        formula: 'L1: If S + V(hiện tại), S + will V0 | L2: If S + V2/were, S + would V0 | Đảo ngữ: Should S + V0 / Were S + to V',
        explanationVi: 'Tư duy giống lệnh if–else trong lập trình. Không bao giờ đặt "will" ngay trong mệnh đề If.',
        exampleEn: 'If companies invest in cold storage, food spoilage will drop dramatically.',
        exampleVi: 'Nếu doanh nghiệp đầu tư vào kho lạnh, tỷ lệ hỏng thực phẩm sẽ giảm mạnh.',
      },
    ],
    vocabBank: [
      { term: 'gist', ipa: '/dʒɪst/', meaningVi: 'ý chính tổng quát', paraphrase: 'general meaning / main idea', exampleEn: 'Skim the passage first to get the gist.', topic: 'Reading Skill' },
      { term: 'be aware of', meaningVi: 'nhận thức rõ về', paraphrase: 'be conscious of / realize', exampleEn: 'Shoppers are increasingly aware of food additives.', topic: 'Food & Health' },
      { term: 'look forward to + V-ing', meaningVi: 'mong chờ điều gì', paraphrase: 'anticipate eagerly', exampleEn: 'I look forward to studying abroad next year.', topic: 'Phrasal LOOK' },
      { term: 'come up with', meaningVi: 'nghĩ ra (ý tưởng/giải pháp)', paraphrase: 'devise / propose', exampleEn: 'Our team came up with a greener packaging design.', topic: 'Phrasal COME' },
      { term: 'bring about', meaningVi: 'mang lại, gây ra sự thay đổi', paraphrase: 'cause / trigger', exampleEn: 'Automation has brought about higher product consistency.', topic: 'Phrasal BRING' },
      { term: 'implement', ipa: '/ˈɪm.plɪ.ment/', meaningVi: 'triển khai, áp dụng', paraphrase: 'carry out / enforce', exampleEn: 'Factories must implement strict hygiene protocols.', topic: 'Workplace' },
      { term: 'affordable', ipa: '/əˈfɔː.də.bəl/', meaningVi: 'giá cả phải chăng', paraphrase: 'reasonably priced / economical', exampleEn: 'Nutritious meals should be affordable for busy workers.', topic: 'Daily Life' },
      { term: 'preserve', ipa: '/prɪˈzɜːv/', meaningVi: 'bảo quản (thực phẩm) / gìn giữ', paraphrase: 'maintain / keep fresh', exampleEn: 'Proper refrigeration helps preserve vitamins longer.', topic: 'Food Industry' },
      { term: 'substantial', ipa: '/səbˈstæn.ʃəl/', meaningVi: 'đáng kể, lớn', paraphrase: 'significant / considerable', exampleEn: 'There has been a substantial rise in organic exports.', topic: 'Academic' },
    ],
    skillTactics: [
      {
        skill: 'Listening',
        title: 'Làm chủ Part 1: Số, Giờ, Đánh vần & Bẫy tự sửa ý',
        stepsVi: [
          'Nhìn ô trống trước 20 giây để đoán loại từ (Số / Tên / Ngày / Phí).',
          'Phân biệt trọng âm "-teen" (15: fif-TEEN) vs "-ty" (50: FIF-ty).',
          'Tập Shadowing 5 phút/ngày ở tốc độ 0.85x → 1.0x để quen âm nối.',
        ],
        trapVi: 'Ghi ngay thông tin đầu tiên rồi bỏ lỡ tín hiệu bẻ lái ("oh sorry", "actually", "instead").',
      },
      {
        skill: 'Reading',
        title: 'Skimming – Scanning & Phân biệt T/F/NG cơ bản',
        stepsVi: [
          'Đọc lướt câu đầu mỗi đoạn để biết bố cục, quét tên riêng/con số để định vị.',
          'TRUE = khớp nghĩa Paraphrase | FALSE = trái ngược trực tiếp | NOT GIVEN = không đủ dữ kiện.',
        ],
        trapVi: 'Tự suy diễn bằng kiến thức cá nhân thay vì đối chiếu 100% với văn bản.',
      },
      {
        skill: 'Speaking',
        title: 'Phản xạ Part 1 theo khung A.R.E (3–4 câu/câu hỏi)',
        stepsVi: [
          'Answer (trả lời thẳng 1 câu) → Reason (Because...) → Example (For instance, at my job...).',
          'Mở loa nghe mẫu và thu âm tự kiểm tra âm cuối -s/-ed.',
        ],
        trapVi: 'Trả lời cụt 1 câu ("Yes, I do.") khiến giám khảo không đủ dữ liệu chấm ≥ 6.0.',
      },
      {
        skill: 'Writing',
        title: 'Xây câu đơn & câu ghép sạch lỗi (Chống Comma Splice)',
        stepsVi: [
          'Dùng chuẩn FANBOYS (for, and, nor, but, or, yet, so) khi nối 2 mệnh đề độc lập.',
          'Luôn kiểm tra S–V và mạo từ sau mỗi câu viết xong.',
        ],
        trapVi: 'Nối 2 mệnh đề độc lập chỉ bằng dấu phẩy mà thiếu liên từ.',
      },
    ],
  },
  {
    month: 2,
    stage: 1,
    weeksLabel: 'Tuần 5 – 8',
    targetBand: '4.5 → 5.0',
    title: 'Câu phức Nền tảng (Quan hệ, Nhượng bộ, V-ing/To-V) & Checkpoint GĐ 1',
    summaryVi:
      'Tháng 2 giúp bạn thoát hẳn lối viết câu đơn B1 bằng Mệnh đề Quan hệ, Rút gọn, So sánh kép, Although/Despite và V-ing/To-V; đồng thời chốt mục tiêu 75%+ trên Basic IELTS Listening.',
    driveKeywords: ['grammar in use', 'basic ielts listening', 'cambridge vocabulary'],
    grammarRules: [
      {
        title: 'Mệnh đề Quan hệ & Rút gọn (V-ing / V3-ed)',
        formula: 'who (người) | which (vật) | where (= in which) | Rút gọn: Chủ động → V-ing, Bị động → V3-ed',
        explanationVi: 'Ghép 2 câu rời rạc thành 1 câu phức mượt mà. Không dùng "that" sau dấu phẩy (mệnh đề không xác định).',
        exampleEn: 'Products containing natural ingredients attract health-conscious consumers.',
        exampleVi: 'Các sản phẩm chứa nguyên liệu tự nhiên (= which contain) thu hút người tiêu dùng quan tâm sức khỏe.',
      },
      {
        title: 'Nhượng bộ (Although vs Despite) & So sánh Kép',
        formula: 'Although + [S + V] ≠ Despite + [N / V-ing]  |  The + [so sánh hơn] S + V, the + [so sánh hơn] S + V',
        explanationVi: 'Phân biệt rạch ròi vế sau có động từ chia thì hay chỉ là cụm danh từ. Không bao giờ dùng cả "Although... but..." trong 1 câu.',
        exampleEn: 'Despite the higher retail cost, organic produce sales continue to climb.',
        exampleVi: 'Mặc dù giá bán lẻ cao hơn, doanh số nông sản hữu cơ vẫn tiếp tục tăng.',
      },
      {
        title: 'Danh động từ (V-ing), To-V & Phân biệt "used to"',
        formula: 'used to + V0 (đã từng) ≠ be/get used to + V-ing (quen với) | suggest + V-ing (KHÔNG dùng suggest sb to V)',
        explanationVi: 'Dùng V-ing làm chủ ngữ câu ("Eating fresh meals reduces...") giúp câu văn học thuật hơn nhiều.',
        exampleEn: 'I am getting used to speaking English aloud for twenty minutes every evening.',
        exampleVi: 'Tôi đang dần quen với việc nói tiếng Anh thành tiếng 20 phút mỗi tối.',
      },
    ],
    vocabBank: [
      { term: 'comply with', meaningVi: 'tuân thủ (quy định/tiêu chuẩn)', paraphrase: 'adhere to / abide by', exampleEn: 'Suppliers must comply with international safety standards.', topic: 'Food Safety' },
      { term: 'take into account', meaningVi: 'cân nhắc, tính đến', paraphrase: 'consider / factor in', exampleEn: 'Buyers take shelf life into account when choosing dairy.', topic: 'Phrasal TAKE' },
      { term: 'whereas', meaningVi: 'trong khi đó (đối lập 2 vế)', paraphrase: 'while / in contrast', exampleEn: 'Fresh food sales rose, whereas sugary snack intake fell.', topic: 'Contrast' },
      { term: 'outweigh', meaningVi: 'vượt trội hơn (lợi > hại)', paraphrase: 'surpass / be greater than', exampleEn: 'The career benefits of studying abroad outweigh the tuition cost.', topic: 'Writing Task 2' },
      { term: 'drawback', meaningVi: 'nhược điểm, bất lợi', paraphrase: 'disadvantage / pitfall', exampleEn: 'High electricity usage is a drawback of vertical farms.', topic: 'Writing Task 2' },
      { term: 'local cuisine', meaningVi: 'ẩm thực địa phương', paraphrase: 'regional dishes / traditional food', exampleEn: 'Sampling local cuisine helps travelers understand a new culture.', topic: 'Culture & Travel' },
      { term: 'broaden one’s horizons', meaningVi: 'mở rộng tầm nhìn', paraphrase: 'expand one’s perspective', exampleEn: 'Living overseas broadens your personal and professional horizons.', topic: 'Study Abroad' },
      { term: 'efficient', meaningVi: 'hiệu quả, tối ưu nguồn lực', paraphrase: 'streamlined / productive', exampleEn: 'Automated sorting makes food packaging far more efficient.', topic: 'Workplace' },
    ],
    skillTactics: [
      {
        skill: 'Listening',
        title: 'Nghe Bản đồ (Map) & Chốt tốc độ 1.0x không dừng băng',
        stepsVi: [
          'Xác định ngay điểm xuất phát ("You are here") và các mốc cố định (Main Gate, River).',
          'Nghe kỹ giới từ chỉ vị trí: opposite, adjacent to, across from, at the far end.',
        ],
        trapVi: 'Nhầm hướng trái/phải khi người nói xoay chiều di chuyển trên bản đồ.',
      },
      {
        skill: 'Reading',
        title: 'Nhận diện từ chỉ mức độ (Qualifiers) trong T/F/NG',
        stepsVi: [
          'Khoanh tròn ngay các từ tuyệt đối/mức độ: all, only, never, must, rarely, mainly.',
          'Đổi "may" trong bài thành "always" ở câu hỏi → lập tức là FALSE.',
        ],
        trapVi: 'Đọc lướt bỏ qua các từ nhỏ như "rarely", "not always", "solely".',
      },
    ],
  },
  {
    month: 3,
    stage: 2,
    weeksLabel: 'Tuần 9 – 12',
    targetBand: '5.0 → 5.5',
    title: 'Bước vào Tầng 2 (Complete IELTS): Noun Clauses, Passive Reporting & Matching Headings',
    summaryVi:
      'Tháng 3 chuyển từ nền tảng sang giải mã đề IELTS học thuật thật: Mệnh đề danh từ, Bị động khách quan, Matching Headings, Summary Completion và nghe hội thoại học thuật Part 3.',
    driveKeywords: ['complete ielts', 'cambridge vocabulary'],
    grammarRules: [
      {
        title: 'Mệnh đề Danh từ (Noun Clauses) làm Chủ ngữ',
        formula: '[What / Whether / The fact that + S + V] + V(số ít)...',
        explanationVi: 'Biến cả một mệnh đề thành chủ ngữ câu học thuật. Lưu ý động từ chính luôn chia SỐ ÍT.',
        exampleEn: 'What distinguishes top universities is their focus on hands-on laboratory research.',
        exampleVi: 'Điều tạo nên sự khác biệt của các đại học hàng đầu là việc chú trọng nghiên cứu thực hành.',
      },
      {
        title: 'Bị động Khách quan (Passive Reporting)',
        formula: 'It is widely believed/argued that + S + V  |  S + is/are thought + to V0 / to have V3',
        explanationVi: 'Tạo văn phong khách quan chuẩn Academic trong Writing Task 2 thay vì lặp "I think / People say".',
        exampleEn: 'Excessive sodium intake is widely believed to elevate blood pressure.',
        exampleVi: 'Việc nạp quá nhiều muối được tin rộng rãi là làm tăng huyết áp.',
      },
      {
        title: 'Mệnh đề Quan hệ nối cả câu (", which + V số ít")',
        formula: '[Mệnh đề Nguyên nhân], which + leads to / enables / reduces + [Hệ quả].',
        explanationVi: 'Một trong những cấu trúc ăn điểm nhất để nối Nguyên nhân → Hệ quả trong Writing Task 2.',
        exampleEn: 'Digital sensors monitor cold-chain trucks in real time, which drastically cuts spoilage.',
        exampleVi: 'Cảm biến số theo dõi xe lạnh theo thời gian thực, điều này cắt giảm mạnh hao hụt.',
      },
    ],
    vocabBank: [
      { term: 'curriculum', ipa: '/kəˈrɪk.jə.ləm/', meaningVi: 'chương trình giảng dạy', paraphrase: 'syllabus / course content', exampleEn: 'Food safety auditing should be integrated into the curriculum.', topic: 'Education' },
      { term: 'tuition fees', meaningVi: 'học phí', paraphrase: 'educational expenses', exampleEn: 'Scholarships help ease international tuition fees.', topic: 'Study Abroad' },
      { term: 'hands-on experience', meaningVi: 'kinh nghiệm thực tế', paraphrase: 'practical training', exampleEn: 'Employers value both degrees and hands-on experience.', topic: 'Career' },
      { term: 'nutritional value', meaningVi: 'giá trị dinh dưỡng', paraphrase: 'nutrient content', exampleEn: 'Overcooking vegetables lowers their nutritional value.', topic: 'Health & Food' },
      { term: 'sedentary lifestyle', meaningVi: 'lối sống ít vận động', paraphrase: 'physical inactivity', exampleEn: 'A sedentary lifestyle increases cardiovascular risks.', topic: 'Health' },
      { term: 'food preservatives', meaningVi: 'chất bảo quản thực phẩm', paraphrase: 'chemical additives', exampleEn: 'Many buyers prefer snacks without artificial preservatives.', topic: 'Food Science' },
      { term: 'preventive healthcare', meaningVi: 'y tế dự phòng', paraphrase: 'disease prevention', exampleEn: 'Balanced diets are the most affordable preventive healthcare.', topic: 'Health' },
    ],
    skillTactics: [
      {
        skill: 'Reading',
        title: 'Chiến thuật Matching Headings & Summary Completion',
        stepsVi: [
          'Matching Headings: Đọc câu đầu + câu cuối để bắt Ý CHÍNH, bỏ qua chi tiết nhỏ lẻ.',
          'Matching Information: Luôn để làm SAU CÙNG trong passage sau khi đã thuộc vị trí các đoạn.',
          'Summary Completion: Định vị đoạn gốc, đoán loại từ và chép đúng chính tả từ trong bài.',
        ],
        trapVi: 'Chọn Heading chỉ vì thấy 1 từ trùng mặt chữ nhưng thực tế chỉ là ví dụ phụ.',
      },
      {
        skill: 'Listening',
        title: 'Listening Part 3: Theo dõi Đồng thuận (Consensus) của 2–3 người',
        stepsVi: [
          'Nghe kỹ xem người thứ hai ĐỒNG Ý hay BÁC BỎ ý kiến người đầu tiên.',
          'Đáp án đúng thường nằm ở quyết định cuối cùng sau câu "Actually, let’s stick to...".',
        ],
        trapVi: 'Chọn ngay phương án được nhắc đến đầu tiên trước khi bị đối phương bác bỏ.',
      },
    ],
  },
];
