import { ExamPaper, ExamTier } from '../../types';

interface WritingSeed {
  num: number;
  tier: ExamTier;
  taskNumber: 1 | 2;
  subType: string;
  topic: string;
  title: string;
  sourceBook: string;
  prompt: string;
  chartSummary?: string;
}

const SEEDS: WritingSeed[] = [
  // 12 WRITING TASK 1 (Đề 56–67: Line, Bar, Pie, Table, Process, Map)
  {
    num: 56, tier: 2, taskNumber: 1, subType: 'Line Graph', topic: 'Organic vs Processed Food',
    title: 'Task 1 (Line Graph): Urban Organic vs Processed Snack Sales (2010–2025)',
    sourceBook: 'Collins Writing for IELTS (Tầng 2)',
    prompt: 'The line graph illustrates monthly per-capita spending (in USD) on organic produce and processed snacks in a major Asian city between 2010 and 2025. Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    chartSummary: 'Organic produce: 2010 ($18) → 2015 ($28) → 2020 ($46) → 2025 ($68). Processed snacks: 2010 ($44) → 2015 ($47) → 2020 ($39) → 2025 ($31). Crossover point: ~2019 ($42). Gợi ý Overview: Organic tăng vọt gấp gần 4 lần và vượt Processed snacks từ 2019; Processed snacks giảm đều sau 2015.',
  },
  {
    num: 57, tier: 2, taskNumber: 1, subType: 'Line Graph', topic: 'International Students',
    title: 'Task 1 (Line Graph): Postgraduate Enrollments Abroad (2012–2024)',
    sourceBook: 'Complete IELTS Band 5.0–6.5 (Tầng 2)',
    prompt: 'The graph shows the number of international postgraduate students (in thousands) enrolling in STEM, Business, and Humanities programs in three host countries from 2012 to 2024. Summarize the main features and make comparisons.',
    chartSummary: 'STEM: 2012 (85k) → 2018 (140k) → 2024 (210k). Business: 2012 (110k) → 2018 (135k) → 2024 (150k). Humanities: 2012 (60k) → 2018 (58k) → 2024 (52k). Gợi ý Overview: STEM tăng mạnh nhất và vượt Business sau 2018; Humanities giảm nhẹ.',
  },
  {
    num: 58, tier: 2, taskNumber: 1, subType: 'Bar Chart', topic: 'Food Exports',
    title: 'Task 1 (Bar Chart): Agricultural & Food Exports by Category (2020 vs 2024)',
    sourceBook: 'Collins Writing for IELTS (Tầng 2)',
    prompt: 'The bar chart compares export revenue (in billion USD) across five food categories (Seafood, Coffee, Rice, Fruit & Veg, Processed Dairy) in 2020 and 2024. Summarize the main features and make comparisons.',
    chartSummary: 'Seafood: $8.4B → $10.2B | Fruit & Veg: $3.3B → $7.1B (tăng hơn gấp đôi!) | Rice: $3.1B → $5.6B | Coffee: $2.7B → $5.4B | Processed Dairy: $1.2B → $1.9B. Gợi ý Overview: Cả 5 nhóm đều tăng; Seafood dẫn đầu cả 2 năm, Fruit & Veg tăng nhanh nhất.',
  },
  {
    num: 59, tier: 2, taskNumber: 1, subType: 'Bar Chart', topic: 'Commuting Modes',
    title: 'Task 1 (Bar Chart): Commuting Methods by Age Group',
    sourceBook: 'Complete IELTS Band 5.0–6.5 (Tầng 2)',
    prompt: 'The bar chart compares the percentage of commuters using public transit, motorbikes, cars, and bicycles across four age groups (18–29, 30–44, 45–59, 60+) in a metropolitan area.',
    chartSummary: '18–29: Public transit 45%, Motorbike 35%, Bike 12%, Car 8%. 30–44: Motorbike 42%, Car 30%, Public transit 22%, Bike 6%. 45–59: Car 46%, Motorbike 30%, Public transit 20%, Bike 4%. 60+: Public transit 52%, Car 32%, Bike 10%, Motorbike 6%. (Không có thời gian → dùng ngôn ngữ so sánh, KHÔNG dùng increase/decrease!).',
  },
  {
    num: 60, tier: 2, taskNumber: 1, subType: 'Pie Chart', topic: 'Household Budget',
    title: 'Task 1 (Pie Charts): Household Food Spending Breakdown (2005 vs 2025)',
    sourceBook: 'Collins Writing for IELTS (Tầng 2)',
    prompt: 'The two pie charts compare how urban households allocated their monthly food budget across five categories in 2005 and 2025. Summarize the main features and make comparisons.',
    chartSummary: '2005: Fresh produce 46%, Meat & Seafood 28%, Packaged goods 14%, Dining out 9%, Delivery apps 3%. 2025: Fresh produce 32%, Meat & Seafood 24%, Dining out 18%, Delivery apps 17%, Packaged goods 9%. Gợi ý: Đổi % sang phân số (nearly half, a third, almost a fifth).',
  },
  {
    num: 61, tier: 3, taskNumber: 1, subType: 'Pie Chart', topic: 'Electricity Generation',
    title: 'Task 1 (Pie Charts): Industrial Energy Sources in 2010 and 2025',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    prompt: 'The pie charts compare the proportion of industrial electricity generated from coal, natural gas, hydro, solar, and wind in a country in 2010 and 2025.',
    chartSummary: '2010: Coal 52%, Hydro 28%, Gas 16%, Solar 2%, Wind 2%. 2025: Coal 31%, Solar 22%, Hydro 21%, Gas 14%, Wind 12%. Gợi ý Overview: Than giảm mạnh nhưng vẫn lớn nhất; năng lượng tái tạo (Solar + Wind) tăng vọt từ 4% lên 34%.',
  },
  {
    num: 62, tier: 3, taskNumber: 1, subType: 'Table', topic: 'Global Food Waste',
    title: 'Task 1 (Table): Per-Capita Food Waste by Sector Across 5 Countries',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    prompt: 'The table provides data on annual food waste (kg per person) across Households, Retail, and Food Service in five countries in 2024. Summarize the main features and make comparisons.',
    chartSummary: 'Country A: Home 78, Retail 14, Service 28 (Total 120) | Country B: Home 64, Retail 12, Service 22 (Total 98) | Country C: Home 92, Retail 18, Service 35 (Total 145) | Country D: Home 54, Retail 9, Service 16 (Total 79) | Country E: Home 71, Retail 11, Service 19 (Total 101). Gợi ý: Households chiếm tỷ trọng lớn nhất ở cả 5 nước; Country C cao nhất, Country D thấp nhất.',
  },
  {
    num: 63, tier: 3, taskNumber: 1, subType: 'Table', topic: 'Postgraduate Tuition',
    title: 'Task 1 (Table): Average Annual Tuition & Living Costs for Study Abroad',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    prompt: 'The table compares average annual postgraduate tuition fees, living expenses, and post-study work visa duration (in years) across five popular study-abroad destinations.',
    chartSummary: 'USA: Tuition $38,000, Living $18,000, Visa 1–3 yrs | UK: Tuition $28,000, Living $16,000, Visa 2 yrs | Australia: Tuition $26,000, Living $17,000, Visa 2–4 yrs | Canada: Tuition $22,000, Living $14,000, Visa 3 yrs | Germany: Tuition $1,200, Living $12,000, Visa 1.5 yrs.',
  },
  {
    num: 64, tier: 3, taskNumber: 1, subType: 'Process', topic: 'Dairy Pasteurization',
    title: 'Task 1 (Process): Industrial Pasteurized Milk Production (8 Stages)',
    sourceBook: 'IELTS Advantage Writing Skills (Tầng 3)',
    prompt: 'The diagram illustrates the eight-stage industrial process by which raw milk is pasteurized, packaged, and distributed to supermarkets. Summarize the process clearly.',
    chartSummary: '8 bước (dùng Hiện tại đơn Bị động): 1. Raw milk collected by refrigerated tankers (4°C) → 2. Tested in quality lab → 3. Filtered & clarified → 4. Standardized for fat content → 5. Pasteurized at 72°C for 15 seconds → 6. Rapidly cooled to 4°C → 7. Sealed into sterile cartons → 8. Stored in cold warehouse & dispatched to retail.',
  },
  {
    num: 65, tier: 4, taskNumber: 1, subType: 'Process', topic: 'Instant Coffee Process',
    title: 'Task 1 (Process): Freeze-Dried Coffee Manufacturing Diagram',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    prompt: 'The diagram shows the linear process used to manufacture freeze-dried instant coffee from freshly harvested cherries. Summarize the main stages.',
    chartSummary: '9 bước: 1. Hand-picking ripe cherries → 2. Sun-drying → 3. Roasting beans → 4. Rapid cooling → 5. Grinding into coarse powder → 6. Brewing with hot water → 7. Freezing liquid extract (-40°C) → 8. Vacuum sublimation (removing ice crystals) → 9. Packing dry granules into airtight jars.',
  },
  {
    num: 66, tier: 3, taskNumber: 1, subType: 'Map', topic: 'Industrial Park Map',
    title: 'Task 1 (Map): Transformation of Riverside Food Industrial Park (2005 vs 2025)',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    prompt: 'The two maps show how the Riverside Food Industrial Park changed between 2005 and 2025. Summarize the main developments and make comparisons.',
    chartSummary: '2005: Phía Bắc là đồng trống & kho cũ; Trung tâm là 2 xưởng nhỏ; Phía Nam là bãi đỗ xe tải & bến sông. 2025: Kho cũ bị phá bỏ (demolished) thay bằng Phòng thí nghiệm R&D & Kho lạnh tự động; Trung tâm mở rộng thành dây chuyền hiện đại; Phía Đông thêm trạm xử lý nước thải & bãi pin mặt trời; Bến sông giữ nguyên (remained intact).',
  },
  {
    num: 67, tier: 4, taskNumber: 1, subType: 'Map', topic: 'University Campus Map',
    title: 'Task 1 (Map): Proposed Expansion of Science University Campus (Now vs 2030)',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    prompt: 'The maps compare the current layout of Greenvale University Campus with planned developments for 2030. Summarize the major changes.',
    chartSummary: 'Hiện tại: Bãi cỏ trung tâm, thư viện nhỏ phía Tây, bãi xe lớn phía Đông, 2 tòa giảng đường phía Bắc. Kế hoạch 2030 (dùng is planned/projected to be + V3): Bãi xe phía Đông chuyển thành Ký túc xá quốc tế & bãi xe ngầm; Thư viện mở rộng gấp đôi; Phía Nam xây Trung tâm Đổi mới Thực phẩm & Công nghệ sinh học; Bãi cỏ trung tâm giữ lại làm quảng trường đi bộ.',
  },
  // 13 WRITING TASK 2 (Đề 68–80: Opinion, Discussion, Adv/Disadv, Problem-Solution, Two-Part)
  {
    num: 68, tier: 2, taskNumber: 2, subType: 'Opinion (Agree/Disagree)', topic: 'Food Labeling Laws',
    title: 'Task 2 (Opinion): Mandatory Warning Labels on Ultra-Processed Foods',
    sourceBook: 'Collins Writing for IELTS (Tầng 2)',
    prompt: 'Governments should require clear warning labels on all ultra-processed foods high in sugar, salt, and saturated fat, just like tobacco products. To what extent do you agree or disagree? Write at least 250 words.',
  },
  {
    num: 69, tier: 2, taskNumber: 2, subType: 'Discussion (Both Views)', topic: 'Study Abroad vs Domestic',
    title: 'Task 2 (Discussion): Studying Abroad vs Gaining Local Work Experience',
    sourceBook: 'Complete IELTS Band 5.0–6.5 (Tầng 2)',
    prompt: 'Some people believe that pursuing a postgraduate degree abroad is the best way to advance one’s career, while others argue that gaining continuous local work experience is more valuable. Discuss both views and give your own opinion.',
  },
  {
    num: 70, tier: 2, taskNumber: 2, subType: 'Advantages & Disadvantages', topic: 'Food Delivery Apps',
    title: 'Task 2 (Adv/Disadv): Do Food Delivery Apps Do More Harm Than Good?',
    sourceBook: 'Collins Writing for IELTS (Tầng 2)',
    prompt: 'Online food delivery platforms have made meals more convenient than ever, yet critics worry about plastic waste and declining home cooking. Do the advantages of food delivery apps outweigh the disadvantages?',
  },
  {
    num: 71, tier: 2, taskNumber: 2, subType: 'Problem & Solution', topic: 'Global Food Waste',
    title: 'Task 2 (Problem & Solution): Reducing Household & Supermarket Food Waste',
    sourceBook: 'IELTS Advantage Writing Skills (Tầng 2–3)',
    prompt: 'A large proportion of edible food is thrown away every day by supermarkets and households worldwide. What are the main causes of this problem, and what practical solutions can governments and individuals adopt?',
  },
  {
    num: 72, tier: 3, taskNumber: 2, subType: 'Opinion (Agree/Disagree)', topic: 'Sugar Tax',
    title: 'Task 2 (Opinion): Taxing Sugary Beverages to Improve Public Health',
    sourceBook: 'Simon 24 Topics — Health (Tầng 3)',
    prompt: 'Imposing heavy taxes on sugary drinks and fast food is the most effective way to combat rising obesity rates. To what extent do you agree or disagree?',
  },
  {
    num: 73, tier: 3, taskNumber: 2, subType: 'Discussion (Both Views)', topic: 'Automation & Jobs',
    title: 'Task 2 (Discussion): Factory Automation vs Human Employment',
    sourceBook: 'Simon 24 Topics — Technology & Work (Tầng 3)',
    prompt: 'Some people argue that robotics and AI in manufacturing will create widespread unemployment, whereas others believe automation frees workers for higher-skilled roles. Discuss both views and give your opinion.',
  },
  {
    num: 74, tier: 3, taskNumber: 2, subType: 'Advantages & Disadvantages', topic: 'Imported Exotic Food',
    title: 'Task 2 (Adv/Disadv): Year-Round Availability of Imported Food',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    prompt: 'Supermarkets today import fruits and vegetables from across the globe so consumers can buy any product year-round. Do the advantages of this trend outweigh the disadvantages?',
  },
  {
    num: 75, tier: 3, taskNumber: 2, subType: 'Problem & Solution', topic: 'Plastic Packaging',
    title: 'Task 2 (Problem & Solution): Eliminating Single-Use Plastic Packaging',
    sourceBook: 'Simon 24 Topics — Environment (Tầng 3)',
    prompt: 'Plastic food packaging continues to pollute oceans and landfills despite recycling campaigns. Why is plastic packaging still so widely used, and how can societies transition to sustainable alternatives?',
  },
  {
    num: 76, tier: 3, taskNumber: 2, subType: 'Two-Part Question', topic: 'Working Adults Studying',
    title: 'Task 2 (Two-Part): Why More Working Adults Return to University',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    prompt: 'An increasing number of working professionals in their late twenties and thirties are choosing to return to university or study abroad. Why is this happening, and is it a positive or negative development?',
  },
  {
    num: 77, tier: 4, taskNumber: 2, subType: 'Opinion (Agree/Disagree)', topic: 'Scientific Research Funding',
    title: 'Task 2 (Opinion): Public Funding for Practical vs Pure Science',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    prompt: 'Government research budgets should prioritize practical fields such as food security and renewable energy rather than space exploration. To what extent do you agree or disagree?',
  },
  {
    num: 78, tier: 4, taskNumber: 2, subType: 'Discussion (Both Views)', topic: 'Remote & Hybrid Work',
    title: 'Task 2 (Discussion): Remote Work Flexibility vs Office Collaboration',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    prompt: 'Some employers believe allowing staff to work remotely boosts productivity and well-being, while others insist on-site presence is vital for teamwork and innovation. Discuss both views and give your opinion.',
  },
  {
    num: 79, tier: 4, taskNumber: 2, subType: 'Problem & Solution', topic: 'Work-Life Burnout',
    title: 'Task 2 (Problem & Solution): Long Working Hours & Employee Burnout',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    prompt: 'In many fast-growing cities, working adults suffer from chronic stress and poor sleep due to long commutes and overtime culture. What are the root causes of this issue, and what measures can mitigate it?',
  },
  {
    num: 80, tier: 4, taskNumber: 2, subType: 'Two-Part Question', topic: 'English as Global Lingua Franca',
    title: 'Task 2 (Two-Part): Dominance of English in Science and Global Careers',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    prompt: 'English has become the dominant language of international business, scientific research, and higher education. What challenges does this create for non-native professionals, and do the benefits outweigh the drawbacks?',
  },
];

export const WRITING_BANK_PAPERS: ExamPaper[] = SEEDS.map((s) => ({
  id: `bank-w-${String(s.num).padStart(2, '0')}`,
  title: `Đề ${String(s.num).padStart(2, '0')} — ${s.title}`,
  tier: s.tier,
  bandRange: s.tier === 2 ? '5.0 → 6.0' : s.tier === 3 ? '6.0 → 6.5' : '6.5+ Cam 20',
  sourceBook: s.sourceBook,
  description: `Writing Task ${s.taskNumber} (${s.subType} • ${s.topic}) — Có AI Gợi ý/Chấm Dàn Ý & Giám khảo AI chấm từng câu.`,
  writing: [
    {
      taskNumber: s.taskNumber,
      title: `Writing Task ${s.taskNumber} (${s.subType})`,
      prompt: s.prompt,
      minWords: s.taskNumber === 1 ? 150 : 250,
      recommendedMinutes: s.taskNumber === 1 ? 20 : 40,
      chartSummary: s.chartSummary,
    },
  ],
}));
