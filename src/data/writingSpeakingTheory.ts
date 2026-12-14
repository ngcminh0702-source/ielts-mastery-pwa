export interface WritingGuideItem {
  id: string;
  task: 'task1' | 'task2';
  typeName: string;
  vietnameseTitle: string;
  frequency: string;
  formulaSteps: { step: string; en: string; vi: string }[];
  keyLanguage: { phrase: string; meaningVi: string }[];
  sampleEn: string;
  sampleVi: string;
  examTraps: string[];
}

export interface IdeaAngleItem {
  id: string;
  angle: string;
  vietnameseLabel: string;
  triggerQuestions: string[];
  collocations: { term: string; meaningVi: string }[];
  sampleEn: string;
  sampleVi: string;
}

export interface SpeakingFormulaItem {
  id: string;
  part: 'Part 1' | 'Part 2' | 'Part 3';
  formulaName: string;
  structure: string;
  explanationVi: string;
  fillers: string[];
  sampleQuestion: string;
  sampleAnswerEn: string;
  sampleAnswerVi: string;
  examTraps: string[];
}

export const WRITING_TASK1_GUIDES: WritingGuideItem[] = [
  {
    id: 'wt1-line',
    task: 'task1',
    typeName: 'Line Graph',
    vietnameseTitle: 'Biểu đồ đường (Xu hướng theo thời gian)',
    frequency: 'Rất hay ra',
    formulaSteps: [
      {
        step: '1. Intro (1 câu)',
        en: 'Paraphrase the question: The line graph illustrates/compares changes in [what] in [where] from [year] to [year].',
        vi: 'Viết lại đề bằng từ đồng nghĩa (không chép nguyên đề).',
      },
      {
        step: '2. Overview (2 câu — BẮT BUỘC)',
        en: 'Overall, [A] experienced an upward trend, whereas [B] declined steadily. Notably, [C] remained the highest figure throughout the period.',
        vi: 'Nêu 2 đặc điểm lớn nhất (xu hướng tăng/giảm + đối tượng cao nhất/thấp nhất). TUYỆT ĐỐI không ghi số liệu chi tiết ở Overview.',
      },
      {
        step: '3. Body 1 & Body 2 (mỗi đoạn 3–4 câu)',
        en: 'Group lines logically (e.g., increasing group vs decreasing group, or first half vs second half of the timeline).',
        vi: 'Gom nhóm theo xu hướng (nhóm tăng 1 đoạn, nhóm giảm 1 đoạn) và luôn có so sánh (higher than, double, whereas).',
      },
    ],
    keyLanguage: [
      { phrase: 'witness a steady rise / surge', meaningVi: 'chứng kiến sự tăng đều / tăng vọt' },
      { phrase: 'decline gradually / plummet', meaningVi: 'giảm dần / lao dốc mạnh' },
      { phrase: 'remain stable / plateau at', meaningVi: 'giữ ổn định / chững lại ở mức' },
      { phrase: 'reach a peak of / hit a low of', meaningVi: 'đạt đỉnh / chạm đáy ở mức' },
    ],
    sampleEn:
      'Overall, the consumption of organic food rose sharply between 2010 and 2025, whereas processed snack sales experienced a moderate decline. By the end of the period, organic produce had overtaken conventional packaged items.',
    sampleVi:
      'Nhìn chung, mức tiêu thụ thực phẩm hữu cơ tăng mạnh từ 2010 đến 2025, trong khi doanh số đồ ăn vặt chế biến sẵn giảm nhẹ. Đến cuối giai đoạn, thực phẩm hữu cơ đã vượt qua các mặt hàng đóng gói truyền thống.',
    examTraps: [
      'Quên viết đoạn Overview → điểm Task Achievement bị khóa ở mức 5.0.',
      'Liệt kê từng năm một cách máy móc mà không gom nhóm so sánh.',
      'Chia sai thì (dữ liệu quá khứ phải dùng Past Simple; dự báo tương lai dùng is projected/expected to).',
    ],
  },
  {
    id: 'wt1-bar',
    task: 'task1',
    typeName: 'Bar Chart',
    vietnameseTitle: 'Biểu đồ cột (So sánh đối tượng / có hoặc không có thời gian)',
    frequency: 'Rất hay ra',
    formulaSteps: [
      {
        step: '1. Intro',
        en: 'The bar chart compares the proportion/number of [X] across [categories] in [year/period].',
        vi: 'Giới thiệu đối tượng so sánh, đơn vị đo và mốc thời gian.',
      },
      {
        step: '2. Overview',
        en: 'Overall, [Category A] recorded the highest figures in almost all groups, while [Category B] lagged behind significantly.',
        vi: 'Chỉ ra nhóm dẫn đầu, nhóm thấp nhất và khoảng cách chênh lệch nổi bật.',
      },
      {
        step: '3. Body 1 & 2',
        en: 'Body 1: Top performers + exact data + multiples (twice as high as). Body 2: Mid/low performers + notable exceptions.',
        vi: 'Chia theo nhóm cao – nhóm thấp (hoặc theo trục X), dùng phép nhân/so sánh hơn kém thay vì chỉ liệt kê số.',
      },
    ],
    keyLanguage: [
      { phrase: 'account for / make up', meaningVi: 'chiếm tỷ lệ' },
      { phrase: 'twice / three times as high as', meaningVi: 'cao gấp đôi / gấp ba lần' },
      { phrase: 'followed closely by', meaningVi: 'theo sát phía sau là' },
      { phrase: 'in stark contrast to', meaningVi: 'trái ngược hoàn toàn với' },
    ],
    sampleEn:
      'In 2024, dairy products accounted for 38% of total food exports, which was nearly twice as high as the figure for frozen seafood (20%).',
    sampleVi:
      'Năm 2024, các sản phẩm từ sữa chiếm 38% tổng kim ngạch xuất khẩu thực phẩm, cao gần gấp đôi so với thủy sản đông lạnh (20%).',
    examTraps: [
      'Biểu đồ cột KHÔNG có thời gian nhưng lại dùng từ xu hướng (increase/decrease) — cực kỳ sai! Phải dùng ngôn ngữ so sánh.',
      'Nhầm đơn vị (%, nghìn tấn, triệu USD).',
    ],
  },
  {
    id: 'wt1-pie',
    task: 'task1',
    typeName: 'Pie Chart',
    vietnameseTitle: 'Biểu đồ tròn (Cơ cấu & Tỷ trọng %)',
    frequency: 'Thường gặp',
    formulaSteps: [
      {
        step: '1. Intro',
        en: 'The pie charts illustrate the breakdown of [X] into [N] main categories in [year 1] and [year 2].',
        vi: 'Paraphrase đề bằng từ "breakdown / distribution / proportion".',
      },
      {
        step: '2. Overview',
        en: 'Overall, [A] made up the largest share in both years, whereas the proportion of [B] shrank considerably.',
        vi: 'Nêu miếng bánh lớn nhất, nhỏ nhất và phần thay đổi mạnh nhất giữa 2 biểu đồ.',
      },
      {
        step: '3. Body 1 & 2',
        en: 'Convert percentages into fractions (25% = a quarter, 33% = a third, 50% = half) to boost Lexical Resource.',
        vi: 'Đổi linh hoạt % sang phân số (a quarter, a third, over half) để không lặp chữ "%".',
      },
    ],
    keyLanguage: [
      { phrase: 'constitute the largest share', meaningVi: 'chiếm thị phần/tỷ trọng lớn nhất' },
      { phrase: 'a quarter (25%) / a third (33%)', meaningVi: 'một phần tư / một phần ba' },
      { phrase: 'a negligible proportion', meaningVi: 'một tỷ lệ không đáng kể' },
      { phrase: 'the remaining X%', meaningVi: 'X% còn lại' },
    ],
    sampleEn:
      'Household spending on fresh ingredients constituted over a third of the monthly food budget (35%), while dining out represented just under a quarter (23%).',
    sampleVi:
      'Chi tiêu hộ gia đình cho nguyên liệu tươi sống chiếm hơn một phần ba ngân sách thực phẩm hàng tháng (35%), trong khi ăn ngoài chiếm gần một phần tư (23%).',
    examTraps: [
      'Cộng nhầm tổng % hoặc viết "35% of people was" thay vì "35% of people were" (số nhiều theo danh từ sau of).',
    ],
  },
  {
    id: 'wt1-table',
    task: 'task1',
    typeName: 'Table',
    vietnameseTitle: 'Bảng số liệu (Chọn lọc thông minh)',
    frequency: 'Thường gặp',
    formulaSteps: [
      {
        step: '1. Intro',
        en: 'The table provides data regarding [what] across [N] countries/sectors in [period].',
        vi: 'Nêu rõ bảng thống kê thông tin gì và phạm vi nào.',
      },
      {
        step: '2. Overview',
        en: 'Identify the highest row/column, lowest row/column, and any striking outlier.',
        vi: 'Chỉ chọn điểm cao nhất, thấp nhất và ngoại lệ rõ rệt — KHÔNG bao giờ chép hết mọi ô trong bảng.',
      },
      {
        step: '3. Body 1 & 2',
        en: 'Group by rows (e.g., top 2–3 countries vs bottom 2–3) or by columns (e.g., production vs consumption).',
        vi: 'Chia bảng thành 2 nửa logic (hàng trên/hàng dưới hoặc cột trái/cột phải) và so sánh ngang–dọc.',
      },
    ],
    keyLanguage: [
      { phrase: 'rank first / last in terms of', meaningVi: 'xếp thứ nhất / cuối cùng về mặt' },
      { phrase: 'outperform / surpass', meaningVi: 'vượt trội hơn / vượt qua' },
      { phrase: 'respectively', meaningVi: 'lần lượt là (rất tiện gom 2–3 số vào 1 câu)' },
      { phrase: 'a marked disparity between', meaningVi: 'sự chênh lệch rõ rệt giữa' },
    ],
    sampleEn:
      'Vietnam and Thailand led regional rice exports, recording 8.1 million and 7.5 million tonnes respectively, far surpassing neighboring markets.',
    sampleVi:
      'Việt Nam và Thái Lan dẫn đầu xuất khẩu gạo khu vực, đạt lần lượt 8,1 triệu và 7,5 triệu tấn, vượt xa các thị trường lân cận.',
    examTraps: [
      'Cố nhét 100% số liệu trong bảng vào bài khiến bài rối rắm và thiếu thời gian.',
    ],
  },
  {
    id: 'wt1-process',
    task: 'task1',
    typeName: 'Process / Diagram',
    vietnameseTitle: 'Quy trình sản xuất (Cực lợi thế cho dân Thực phẩm!)',
    frequency: 'Trung bình – Hay ra',
    formulaSteps: [
      {
        step: '1. Intro',
        en: 'The diagram illustrates the linear/cyclical process by which [product] is manufactured/produced.',
        vi: 'Nêu rõ quy trình tuyến tính (có điểm đầu–cuối) hay tuần hoàn (vòng lặp) để sản xuất sản phẩm gì.',
      },
      {
        step: '2. Overview',
        en: 'Overall, the process consists of [N] main stages, beginning with [Stage 1] and culminating in [Final stage].',
        vi: 'Đếm tổng số bước, chỉ rõ điểm bắt đầu (nguyên liệu thô) và điểm kết thúc (thành phẩm/phân phối).',
      },
      {
        step: '3. Body 1 & 2',
        en: 'Use Present Simple PASSIVE (is washed, is pasteurized, is packaged) + sequencing linkers (Subsequently, Once, Prior to).',
        vi: 'Chia đôi quy trình (ví dụ: sơ chế & xử lý nhiệt ở Body 1; đóng gói & kiểm định chất lượng ở Body 2). Dùng thì Hiện tại đơn BỊ ĐỘNG cho quy trình nhân tạo.',
      },
    ],
    keyLanguage: [
      { phrase: 'be harvested / sorted / washed', meaningVi: 'được thu hoạch / phân loại / rửa sạch' },
      { phrase: 'undergo pasteurization / fermentation', meaningVi: 'trải qua quá trình tiệt trùng / lên men' },
      { phrase: 'subsequently / following this', meaningVi: 'tiếp theo đó' },
      { phrase: 'prior to being packaged and distributed', meaningVi: 'trước khi được đóng gói và phân phối' },
    ],
    sampleEn:
      'Overall, the production of canned fruit comprises eight sequential stages, starting with hand-picking ripe produce and ending with sterilization and retail dispatch. Once the fruit has been peeled and sliced, it is sealed in airtight cans and heated to eliminate bacteria.',
    sampleVi:
      'Nhìn chung, quy trình sản xuất trái cây đóng hộp gồm 8 bước liên tiếp, bắt đầu từ thu hái quả chín bằng tay và kết thúc bằng tiệt trùng và xuất xưởng bán lẻ. Sau khi được gọt vỏ và cắt lát, trái cây được đóng kín vào hộp và gia nhiệt để diệt khuẩn.',
    examTraps: [
      'Dùng câu chủ động sai ngữ cảnh (quy trình công nghiệp ưu tiên Bị động: is heated, is filtered).',
      'Bỏ sót 1 bước trong sơ đồ → bị trừ nặng điểm Task Achievement.',
    ],
  },
  {
    id: 'wt1-map',
    task: 'task1',
    typeName: 'Map',
    vietnameseTitle: 'Bản đồ thay đổi theo thời gian',
    frequency: 'Trung bình',
    formulaSteps: [
      {
        step: '1. Intro',
        en: 'The two maps illustrate the transformation of [place] between [year 1] and [year 2].',
        vi: 'Giới thiệu địa điểm và hai mốc thời gian biến đổi.',
      },
      {
        step: '2. Overview',
        en: 'Overall, the area underwent significant modernization/urbanization, with green spaces replaced by commercial and transport facilities.',
        vi: 'Nêu xu hướng biến đổi lớn nhất (đô thị hóa, hiện đại hóa, mở rộng hạ tầng, thu hẹp mảng xanh).',
      },
      {
        step: '3. Body 1 & 2',
        en: 'Describe by zones (North/South or West/East) using passive verbs (was demolished, was converted into, was constructed).',
        vi: 'Chia khu vực theo hướng la bàn (Bắc–Nam hoặc Đông–Tây), kết hợp động từ phá bỏ / xây mới / cải tạo.',
      },
    ],
    keyLanguage: [
      { phrase: 'be demolished / knocked down to make way for', meaningVi: 'bị phá bỏ để nhường chỗ cho' },
      { phrase: 'be converted / transformed into', meaningVi: 'được chuyển đổi thành' },
      { phrase: 'be expanded / relocated to the north-east', meaningVi: 'được mở rộng / di dời sang phía đông bắc' },
      { phrase: 'remain unchanged / intact', meaningVi: 'giữ nguyên không thay đổi' },
    ],
    sampleEn:
      'In the northern section, the old food warehouse was demolished to make way for a modern research laboratory, while the main access road remained unchanged.',
    sampleVi:
      'Ở khu vực phía bắc, nhà kho thực phẩm cũ đã bị phá bỏ để nhường chỗ cho phòng thí nghiệm nghiên cứu hiện đại, trong khi tuyến đường chính vẫn giữ nguyên.',
    examTraps: [
      'Nhầm giới từ vị trí: "to the north of" (nằm ngoài, phía bắc của) khác "in the north of" (nằm bên trong, ở phía bắc của).',
    ],
  },
];

export const WRITING_TASK2_GUIDES: WritingGuideItem[] = [
  {
    id: 'wt2-opinion',
    task: 'task2',
    typeName: 'Opinion (Agree / Disagree)',
    vietnameseTitle: 'Dạng 1: Đồng ý hay Không đồng ý (To what extent...?)',
    frequency: 'Rất hay ra',
    formulaSteps: [
      {
        step: 'Intro (2 câu)',
        en: 'Sentence 1: Paraphrase the topic. Sentence 2 (Thesis): Clearly state your position (I completely agree / partly agree that...).',
        vi: 'Câu 1: Viết lại đề. Câu 2: Nêu rõ lập trường ngay từ đầu (đồng ý hoàn toàn hay 1 phần) và nhá 2 lý do.',
      },
      {
        step: 'Body 1 (PEEL — Lý do 1)',
        en: 'Point (Luận điểm 1) → Explain (Tại sao? Cơ chế?) → Example (Ví dụ cụ thể) → Link (Chốt lại câu hỏi đề).',
        vi: 'Áp dụng chặt công thức khối A: 1 đoạn = 1 ý chính đào sâu tới tận gốc, không liệt kê 4–5 ý hời hợt.',
      },
      {
        step: 'Body 2 (PEEL — Lý do 2 hoặc Phản biện)',
        en: 'Either develop Reason 2 OR concede the opposite view briefly ("Admittedly...") then refute it ("However...").',
        vi: 'Triển khai lý do 2 (hoặc thừa nhận ngắn mặt kia rồi bẻ ngược về lập trường của mình).',
      },
      {
        step: 'Conclusion (2 câu)',
        en: 'In conclusion, I firmly believe that [restate thesis] because of [Reason 1] and [Reason 2].',
        vi: 'Khẳng định lại lập trường bằng từ ngữ khác. KHÔNG đưa thêm ý mới ở kết bài.',
      },
    ],
    keyLanguage: [
      { phrase: 'I firmly contend that...', meaningVi: 'Tôi tin chắc rằng...' },
      { phrase: 'A primary justification for this is that...', meaningVi: 'Một lý do chính cho điều này là...' },
      { phrase: 'Admittedly, ...; however, ...', meaningVi: 'Phải thừa nhận rằng..., tuy nhiên...' },
      { phrase: 'This directly translates into...', meaningVi: 'Điều này dẫn trực tiếp đến...' },
    ],
    sampleEn:
      'I firmly agree that governments should impose stricter labeling laws on processed food. Firstly, clear nutritional information empowers consumers to make healthier dietary choices, which directly reduces diet-related illnesses such as diabetes.',
    sampleVi:
      'Tôi hoàn toàn đồng ý rằng chính phủ nên áp dụng luật ghi nhãn chặt chẽ hơn với thực phẩm chế biến sẵn. Trước hết, thông tin dinh dưỡng rõ ràng giúp người tiêu dùng chọn chế độ ăn lành mạnh hơn, từ đó giảm trực tiếp các bệnh liên quan đến ăn uống như tiểu đường.',
    examTraps: [
      'Nửa nạc nửa mỡ (Body 1 khen, Body 2 chê nhưng không chốt rõ nghiêng về bên nào) → mất điểm Task Response.',
    ],
  },
  {
    id: 'wt2-discussion',
    task: 'task2',
    typeName: 'Discussion (Both Views + Opinion)',
    vietnameseTitle: 'Dạng 2: Thảo luận 2 quan điểm & Đưa ý kiến cá nhân',
    frequency: 'Rất hay ra',
    formulaSteps: [
      {
        step: 'Intro',
        en: 'Paraphrase both views + state which view you support (While some argue A, I align more closely with B).',
        vi: 'Nêu cả 2 luồng ý kiến và khẳng định rõ bạn nghiêng về phía nào ngay ở Mở bài.',
      },
      {
        step: 'Body 1 (Quan điểm bạn KHÔNG nghiêng về)',
        en: 'On the one hand, proponents of [View A] argue that... (Explain + Example objectively).',
        vi: 'Phân tích khách quan lý do của phía kia (dùng "Proponents argue / It is often claimed").',
      },
      {
        step: 'Body 2 (Quan điểm BẠN ủng hộ)',
        en: 'On the other hand, I am convinced that [View B] is more compelling because... (PEEL mạnh hơn).',
        vi: 'Phân tích sâu quan điểm bạn chọn, đưa ví dụ thuyết phục hơn để thể hiện rõ lập trường.',
      },
      {
        step: 'Conclusion',
        en: 'Restate both perspectives briefly and reaffirm your chosen view.',
        vi: 'Tóm tắt lại 2 chiều và chốt lại quan điểm cá nhân.',
      },
    ],
    keyLanguage: [
      { phrase: 'Proponents of this view maintain that...', meaningVi: 'Những người ủng hộ quan điểm này cho rằng...' },
      { phrase: 'From my perspective, a more compelling argument is...', meaningVi: 'Theo góc nhìn của tôi, lập luận thuyết phục hơn là...' },
      { phrase: 'While [A] has merit, [B] carries greater weight.', meaningVi: 'Dù A có phần hợp lý, B vẫn có sức nặng hơn.' },
    ],
    sampleEn:
      'While some people prefer studying domestically to save on living costs, I believe pursuing higher education abroad offers superior long-term career prospects due to international exposure and cross-cultural adaptability.',
    sampleVi:
      'Trong khi một số người thích học trong nước để tiết kiệm chi phí sinh hoạt, tôi tin rằng du học mang lại triển vọng nghề nghiệp dài hạn tốt hơn nhờ môi trường quốc tế và khả năng thích nghi đa văn hóa.',
    examTraps: [
      'Chỉ viết về 2 quan điểm mà QUÊN nêu quan điểm cá nhân (hoặc chỉ viết 1 câu ở kết bài) → bị kẹt ở Band 5.5–6.0.',
    ],
  },
  {
    id: 'wt2-adv-disadv',
    task: 'task2',
    typeName: 'Advantages & Disadvantages',
    vietnameseTitle: 'Dạng 3: Lợi ích & Bất lợi (Có vượt trội hơn không?)',
    frequency: 'Hay ra',
    formulaSteps: [
      {
        step: 'Intro',
        en: 'Paraphrase topic. If the prompt asks "Do advantages outweigh disadvantages?", answer YES/NO clearly in the thesis.',
        vi: 'Nếu đề có chữ "outweigh", bắt buộc phải chốt rõ Lợi nhiều hơn Hại (hoặc ngược lại) ngay ở Mở bài.',
      },
      {
        step: 'Body 1 (Mặt yếu hơn — 1 đến 2 ý)',
        en: 'Admittedly, [topic] brings certain drawbacks / benefits, notably...',
        vi: 'Đưa mặt ít trọng lượng hơn lên Body 1.',
      },
      {
        step: 'Body 2 (Mặt mạnh hơn — 2 ý sâu)',
        en: 'Nevertheless, these downsides are far outweighed by the substantial benefits, namely...',
        vi: 'Đưa mặt bạn chọn xuống Body 2 để tạo cao trào thuyết phục.',
      },
      {
        step: 'Conclusion',
        en: 'Summarize both sides and clearly restate which side outweighs the other.',
        vi: 'Chốt lại bên nào vượt trội hơn.',
      },
    ],
    keyLanguage: [
      { phrase: 'The benefits far outweigh the drawbacks', meaningVi: 'Lợi ích vượt xa những bất lợi' },
      { phrase: 'A notable downside / pitfall is that...', meaningVi: 'Một hạn chế đáng chú ý là...' },
      { phrase: 'Conversely, a major advantage lies in...', meaningVi: 'Ngược lại, một ưu điểm lớn nằm ở...' },
    ],
    sampleEn:
      'Although importing exotic foods increases carbon emissions from air freight, this drawback is outweighed by year-round nutritional variety and economic support for exporting farmers.',
    sampleVi:
      'Dù việc nhập khẩu thực phẩm ngoại làm tăng phát thải carbon từ vận tải hàng không, bất lợi này vẫn nhỏ hơn so với sự đa dạng dinh dưỡng quanh năm và nguồn thu hỗ trợ nông dân xuất khẩu.',
    examTraps: [
      'Đề hỏi "Do advantages outweigh disadvantages?" nhưng lại không so sánh 2 vế mà chỉ liệt kê lợi và hại ngang nhau.',
    ],
  },
  {
    id: 'wt2-problem-solution',
    task: 'task2',
    typeName: 'Causes / Problems & Solutions',
    vietnameseTitle: 'Dạng 4: Nguyên nhân / Vấn đề & Giải pháp',
    frequency: 'Hay ra',
    formulaSteps: [
      {
        step: 'Intro',
        en: 'Paraphrase the problem + state that it stems from several key factors and requires coordinated solutions.',
        vi: 'Nêu lại thực trạng + khẳng định có nguyên nhân rõ ràng và giải pháp khả thi.',
      },
      {
        step: 'Body 1 (2 Nguyên nhân / Vấn đề rõ ràng)',
        en: 'Cause 1 (macro/government/industry level) + Cause 2 (individual/lifestyle level).',
        vi: 'Tách 2 tầng nguyên nhân (vĩ mô: chính phủ/doanh nghiệp + vi mô: thói quen cá nhân) để không bị trùng ý.',
      },
      {
        step: 'Body 2 (2 Giải pháp KHỚP 1-1 với Body 1)',
        en: 'Solution 1 directly fixes Cause 1; Solution 2 directly fixes Cause 2 (chặt chẽ kiểu khối A!).',
        vi: 'Giải pháp 1 giải quyết thẳng Nguyên nhân 1; Giải pháp 2 giải quyết thẳng Nguyên nhân 2.',
      },
      {
        step: 'Conclusion',
        en: 'Reiterate the root causes and emphasize that joint efforts from authorities and individuals can mitigate the issue.',
        vi: 'Nhắc lại nguyên nhân gốc và nhấn mạnh cần phối hợp nhà nước + cá nhân.',
      },
    ],
    keyLanguage: [
      { phrase: 'stem from / be attributed to', meaningVi: 'bắt nguồn từ / do nguyên nhân từ' },
      { phrase: 'exacerbate the issue', meaningVi: 'làm vấn đề trầm trọng thêm' },
      { phrase: 'a viable measure to mitigate this is...', meaningVi: 'một biện pháp khả thi để giảm nhẹ điều này là...' },
      { phrase: 'require joint efforts from governments and citizens', meaningVi: 'đòi hỏi nỗ lực chung từ chính phủ và người dân' },
    ],
    sampleEn:
      'Global food waste stems largely from overly strict cosmetic standards in supermarkets and poor meal planning among households. To address this, retailers should discount imperfect produce, while public campaigns can teach families proper food storage.',
    sampleVi:
      'Lãng phí thực phẩm toàn cầu phần lớn bắt nguồn từ tiêu chuẩn ngoại hình quá khắt khe ở siêu thị và việc lên kế hoạch bữa ăn kém ở hộ gia đình. Để xử lý, nhà bán lẻ nên giảm giá nông sản xấu mã, đồng thời chiến dịch cộng đồng cần hướng dẫn cách bảo quản thực phẩm đúng chuẩn.',
    examTraps: [
      'Đề hỏi "Causes & Solutions" nhưng lại viết "Effects" (hệ quả) — đọc thật kỹ từ khóa đề bài!',
      'Giải pháp ở Body 2 không liên quan tới Nguyên nhân đã nêu ở Body 1.',
    ],
  },
  {
    id: 'wt2-two-part',
    task: 'task2',
    typeName: 'Two-Part Question',
    vietnameseTitle: 'Dạng 5: Câu hỏi 2 phần (Direct Questions)',
    frequency: 'Trung bình',
    formulaSteps: [
      {
        step: 'Intro',
        en: 'Paraphrase the context + briefly answer BOTH questions directly in 1–2 sentences.',
        vi: 'Viết lại bối cảnh + trả lời ngắn gọn CẢ HAI câu hỏi ngay tại Mở bài.',
      },
      {
        step: 'Body 1 → Trả lời trọn vẹn Câu hỏi 1',
        en: 'Develop 2 clear points answering Question 1 with explanations and examples.',
        vi: 'Dành nguyên Body 1 cho Câu hỏi 1 (không trộn lẫn).',
      },
      {
        step: 'Body 2 → Trả lời trọn vẹn Câu hỏi 2',
        en: 'Develop 2 clear points answering Question 2 cleanly.',
        vi: 'Dành nguyên Body 2 cho Câu hỏi 2.',
      },
      {
        step: 'Conclusion',
        en: 'Summarize your direct answers to both questions.',
        vi: 'Chốt lại ngắn gọn câu trả lời cho cả 2 câu hỏi.',
      },
    ],
    keyLanguage: [
      { phrase: 'Regarding the first question, ...', meaningVi: 'Về câu hỏi đầu tiên, ...' },
      { phrase: 'Turning to whether this is a positive development, ...', meaningVi: 'Chuyển sang việc đây có phải xu hướng tích cực hay không, ...' },
      { phrase: 'This trend is largely driven by...', meaningVi: 'Xu hướng này phần lớn được thúc đẩy bởi...' },
    ],
    sampleEn:
      'This essay will examine why remote work has gained popularity among young professionals and explain why this shift is largely a positive development.',
    sampleVi:
      'Bài viết này sẽ phân tích lý do làm việc từ xa ngày càng phổ biến trong giới trẻ đi làm và giải thích vì sao sự dịch chuyển này nhìn chung là một bước tiến tích cực.',
    examTraps: [
      'Trả lời quá dài cho câu hỏi 1 khiến câu hỏi 2 chỉ còn 2–3 dòng → mất cân bằng bố cục.',
    ],
  },
];

export const FIVE_ANGLE_IDEA_MATRIX: IdeaAngleItem[] = [
  {
    id: 'angle-econ',
    angle: '1. Economic / Financial (Kinh tế & Chi phí)',
    vietnameseLabel: 'Chi phí, thu nhập, năng suất, ngân sách, việc làm',
    triggerQuestions: [
      'Cái này tốn tiền hay giúp tiết kiệm chi phí cho cá nhân / doanh nghiệp / chính phủ?',
      'Nó có tạo thêm việc làm, tăng năng suất lao động hay gây gánh nặng tài chính không?',
    ],
    collocations: [
      { term: 'cost-effective solution', meaningVi: 'giải pháp tối ưu chi phí' },
      { term: 'alleviate financial burden', meaningVi: 'giảm bớt gánh nặng tài chính' },
      { term: 'boost labor productivity', meaningVi: 'thúc đẩy năng suất lao động' },
      { term: 'stimulate economic growth', meaningVi: 'kích thích tăng trưởng kinh tế' },
    ],
    sampleEn:
      'Investing in automated food quality inspection is cost-effective in the long run because it minimizes product recalls and boosts productivity.',
    sampleVi:
      'Đầu tư vào kiểm định chất lượng thực phẩm tự động rất tối ưu chi phí về dài hạn vì nó giảm thiểu việc thu hồi sản phẩm và tăng năng suất.',
  },
  {
    id: 'angle-health',
    angle: '2. Health & Food Safety (Sức khỏe & Thực phẩm)',
    vietnameseLabel: 'Dinh dưỡng, vệ sinh an toàn thực phẩm, sức khỏe thể chất & tinh thần',
    triggerQuestions: [
      'Nó tác động thế nào đến thể chất (béo phì, bệnh mạn tính) hoặc tinh thần (stress, kiệt sức)?',
      'Chất lượng thực phẩm, nguồn nước, lối sống vận động có bị ảnh hưởng không?',
    ],
    collocations: [
      { term: 'nutritional value', meaningVi: 'giá trị dinh dưỡng' },
      { term: 'food safety regulations', meaningVi: 'quy định an toàn thực phẩm' },
      { term: 'sedentary lifestyle', meaningVi: 'lối sống ít vận động' },
      { term: 'mental well-being', meaningVi: 'sức khỏe tinh thần' },
    ],
    sampleEn:
      'Relying heavily on ultra-processed meals deprives busy workers of essential nutrients and increases the risk of chronic diseases.',
    sampleVi:
      'Phụ thuộc quá nhiều vào bữa ăn siêu chế biến khiến người đi làm bận rộn thiếu dưỡng chất thiết yếu và tăng nguy cơ mắc bệnh mạn tính.',
  },
  {
    id: 'angle-env',
    angle: '3. Environment & Sustainability (Môi trường & Bền vững)',
    vietnameseLabel: 'Phát thải carbon, rác thải bao bì, tài nguyên, biến đổi khí hậu',
    triggerQuestions: [
      'Hoạt động này có làm tăng rác thải nhựa, khí thải vận chuyển hay ô nhiễm nguồn nước không?',
      'Có giải pháp thay thế bền vững (tái chế, năng lượng sạch, chuỗi cung ứng địa phương) không?',
    ],
    collocations: [
      { term: 'reduce carbon footprint', meaningVi: 'giảm dấu chân carbon' },
      { term: 'biodegradable packaging', meaningVi: 'bao bì phân hủy sinh học' },
      { term: 'environmental degradation', meaningVi: 'suy thoái môi trường' },
      { term: 'sustainable supply chain', meaningVi: 'chuỗi cung ứng bền vững' },
    ],
    sampleEn:
      'Switching to biodegradable food packaging can significantly reduce plastic waste in landfills and protect marine ecosystems.',
    sampleVi:
      'Chuyển sang bao bì thực phẩm phân hủy sinh học có thể giảm đáng kể rác thải nhựa tại bãi rác và bảo vệ hệ sinh thái biển.',
  },
  {
    id: 'angle-society',
    angle: '4. Society & Career (Xã hội, Gia đình & Sự nghiệp)',
    vietnameseLabel: 'Gắn kết gia đình, kỹ năng mềm, bình đẳng cơ hội, cân bằng công việc',
    triggerQuestions: [
      'Nó ảnh hưởng thế nào đến thời gian cho gia đình, giao tiếp xã hội hoặc cơ hội thăng tiến?',
      'Có tạo ra khoảng cách giàu nghèo hay bất bình đẳng giữa thành thị – nông thôn không?',
    ],
    collocations: [
      { term: 'work-life balance', meaningVi: 'cân bằng công việc và cuộc sống' },
      { term: 'strengthen social cohesion', meaningVi: 'củng cố sự gắn kết xã hội' },
      { term: 'career advancement', meaningVi: 'thăng tiến sự nghiệp' },
      { term: 'bridge the gap between', meaningVi: 'thu hẹp khoảng cách giữa' },
    ],
    sampleEn:
      'Flexible working hours allow employees to maintain a healthier work-life balance, which strengthens family bonds and reduces turnover.',
    sampleVi:
      'Giờ làm việc linh hoạt giúp nhân viên duy trì cân bằng công việc – cuộc sống tốt hơn, từ đó gắn kết gia đình và giảm tỷ lệ nghỉ việc.',
  },
  {
    id: 'angle-tech-edu',
    angle: '5. Technology & Education (Công nghệ, Giáo dục & Du học)',
    vietnameseLabel: 'Tự động hóa, AI, kỹ năng số, tiếp cận tri thức toàn cầu',
    triggerQuestions: [
      'Công nghệ giúp tự động hóa / học nhanh hơn, hay làm con người lệ thuộc và mất kỹ năng giao tiếp?',
      'Giáo dục / du học giúp mở mang tư duy và năng lực cạnh tranh quốc tế ra sao?',
    ],
    collocations: [
      { term: 'cutting-edge technology', meaningVi: 'công nghệ tiên tiến nhất' },
      { term: 'broaden one’s horizons', meaningVi: 'mở rộng tầm nhìn' },
      { term: 'cross-cultural competence', meaningVi: 'năng lực giao tiếp đa văn hóa' },
      { term: 'equip learners with practical skills', meaningVi: 'trang bị cho người học kỹ năng thực tiễn' },
    ],
    sampleEn:
      'Studying abroad equips professionals with cross-cultural competence and exposes them to cutting-edge international research standards.',
    sampleVi:
      'Du học trang bị cho người đi làm năng lực giao tiếp đa văn hóa và giúp họ tiếp cận các tiêu chuẩn nghiên cứu quốc tế tiên tiến nhất.',
  },
];

export const SPEAKING_FORMULAS: SpeakingFormulaItem[] = [
  {
    id: 'spk-p1-are',
    part: 'Part 1',
    formulaName: 'Công thức A.R.E (Answer → Reason → Example)',
    structure: '[Trả lời thẳng 1 câu] + [Vì sao: Because / Mainly since...] + [Ví dụ thực tế: For instance, at my job...]',
    explanationVi:
      'Part 1 kéo dài 4–5 phút (câu hỏi quen thuộc: công việc, đồ ăn, quê hương, kế hoạch). Đừng trả lời 1 câu cụt lủn; hãy nói đúng 3–4 câu theo khung A.R.E (khoảng 15–20 giây/câu).',
    fillers: ['Actually, ...', 'To be honest, ...', 'I would say that...', 'For instance, ...'],
    sampleQuestion: 'What do you do for a living, and do you enjoy your job?',
    sampleAnswerEn:
      'I currently work in the food industry, focusing on quality and operations. To be honest, I really enjoy it because food is something everyone relies on every single day, so the work feels very practical and meaningful. For instance, ensuring that our products meet strict safety standards gives me a real sense of responsibility.',
    sampleAnswerVi:
      'Hiện tôi làm việc trong ngành thực phẩm, tập trung vào chất lượng và vận hành. Thật lòng tôi rất thích công việc này vì thực phẩm là thứ ai cũng cần mỗi ngày, nên công việc rất thực tế và có ý nghĩa. Ví dụ, việc đảm bảo sản phẩm đạt tiêu chuẩn an toàn nghiêm ngặt mang lại cho tôi cảm giác trách nhiệm rõ rệt.',
    examTraps: [
      'Trả lời quá ngắn ("Yes, I like food.") hoặc nói dài lan man như Part 2.',
      'Học thuộc lòng câu trả lời mẫu khiến ngữ điệu bị đơ — chỉ cần nhớ khung A.R.E rồi điền trải nghiệm thật của bạn.',
    ],
  },
  {
    id: 'spk-p2-ppf',
    part: 'Part 2',
    formulaName: 'Công thức P.P.F (Past → Present → Future) cho Cue Card 2 phút',
    structure: 'Mở bài (15s) → Quá khứ / Bối cảnh (35s) → Hiện tại / Chi tiết chính (45s) → Cảm nhận & Tương lai (25s)',
    explanationVi:
      'Bạn có 1 phút chuẩn bị và nói 1.5–2 phút. Khi bị bí ở phút thứ 1, công thức P.P.F giúp bạn tự động có thêm 2–3 thì (Past Simple, Present Perfect, Future) — ăn điểm cực mạnh tiêu chí Grammatical Range!',
    fillers: [
      'I’d like to talk about...',
      'Looking back, it all started when...',
      'What makes it stand out to me now is...',
      'In the near future, I hope to...',
    ],
    sampleQuestion: 'Describe a goal you want to achieve in the near future (e.g., studying abroad).',
    sampleAnswerEn:
      'I’d like to talk about my goal of pursuing a postgraduate program abroad within the next year or two. Looking back, this ambition started when I began working in the food sector and realized how fast international food technology is evolving. Right now, I am dedicating every evening to improving my English so I can achieve an IELTS score of 6.5 with no skill below 6.0. Once I complete my degree overseas, I hope to bring modern food safety and innovation practices back to my career.',
    sampleAnswerVi:
      'Tôi muốn nói về mục tiêu đi du học bậc sau đại học trong 1–2 năm tới. Nhìn lại, mong muốn này bắt đầu khi tôi đi làm trong ngành thực phẩm và nhận ra công nghệ thực phẩm quốc tế phát triển nhanh thế nào. Hiện tại, tối nào tôi cũng dành thời gian nâng cấp tiếng Anh để đạt IELTS 6.5 không kỹ năng nào dưới 6.0. Sau khi hoàn thành chương trình ở nước ngoài, tôi hy vọng mang các tiêu chuẩn an toàn và đổi mới thực phẩm hiện đại về áp dụng cho sự nghiệp.',
    examTraps: [
      'Trong 1 phút chuẩn bị lại cố viết cả câu đầy đủ → hết giờ. Chỉ viết 6–8 từ khóa theo 3 cột P – P – F.',
      'Dừng nói sớm dưới 1 phút 15 giây.',
    ],
  },
  {
    id: 'spk-p3-orec',
    part: 'Part 3',
    formulaName: 'Công thức O.R.E.C (Opinion → Reason → Example → Contrast)',
    structure: '[Quan điểm khái quát] + [Lý do logic] + [Ví dụ xã hội] + [Mặt đối lập: On the other hand / However...]',
    explanationVi:
      'Part 3 là phiên bản nói của Writing Task 2: giám khảo hỏi về xã hội, xu hướng, chính phủ (KHÔNG hỏi cá nhân nữa). Dùng Ma trận 5 góc nhìn (Kinh tế – Sức khỏe – Môi trường – Xã hội – Công nghệ) để không bao giờ đứng hình.',
    fillers: [
      'That’s a really interesting question...',
      'Broadly speaking, I think...',
      'From an economic standpoint, ...',
      'On the flip side, however, ...',
    ],
    sampleQuestion: 'How have people’s eating habits changed compared to the past?',
    sampleAnswerEn:
      'That’s an interesting question. Broadly speaking, modern eating habits have become much more convenience-driven than in the past. Because urban professionals work longer hours, they often rely on food delivery apps or pre-packaged meals instead of cooking from scratch. On the flip side, however, younger generations are also becoming far more health-conscious, so there is growing demand for clean labels and organic ingredients.',
    sampleAnswerVi:
      'Đó là một câu hỏi rất thú vị. Nói chung, thói quen ăn uống hiện đại thiên về sự tiện lợi nhiều hơn nhiều so với trước đây. Vì người đi làm ở thành thị làm việc nhiều giờ hơn, họ thường dựa vào ứng dụng giao đồ ăn hoặc bữa ăn đóng gói sẵn thay vì nấu từ đầu. Tuy nhiên ở chiều ngược lại, thế hệ trẻ cũng ngày càng quan tâm đến sức khỏe, nên nhu cầu về nhãn sạch và nguyên liệu hữu cơ đang tăng mạnh.',
    examTraps: [
      'Im lặng quá 3 giây khi gặp câu khó → hãy dùng ngay câu đệm ("That’s a tricky question, let me think for a second...") để mua thêm thời gian suy nghĩ.',
      'Chỉ nói về bản thân ("I like eating...") thay vì nói ở góc độ xã hội ("People in general / Urban consumers...").',
    ],
  },
];
