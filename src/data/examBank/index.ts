import { ExamPaper, ExamSkill, ExamTier } from '../../types';
import { EXAM_PAPERS } from '../examPapers';

export type ExamPackKey =
  | 'core'
  | 'reading-t12'
  | 'reading-t34'
  | 'listening'
  | 'writing'
  | 'speaking';

export interface ExamCatalogEntry {
  id: string;
  code: string; // e.g., 'GỐC 01', 'Đề 01'..'Đề 100'
  title: string;
  tier: ExamTier;
  bandRange: string;
  skills: ExamSkill[];
  topic: string;
  sourceBook: string;
  description: string;
  packKey: ExamPackKey;
}

const packCache: Partial<Record<ExamPackKey, ExamPaper[]>> = {
  core: EXAM_PAPERS,
};

const CORE_CATALOG: ExamCatalogEntry[] = EXAM_PAPERS.map((p, i) => {
  const skills: ExamSkill[] = [];
  if (p.listening?.length) skills.push('Listening');
  if (p.reading?.length) skills.push('Reading');
  if (p.writing?.length) skills.push('Writing');
  if (p.speaking) skills.push('Speaking');
  return {
    id: p.id,
    code: `GỐC ${String(i + 1).padStart(2, '0')}`,
    title: p.title,
    tier: p.tier,
    bandRange: p.bandRange,
    skills,
    topic: 'Đề gốc Cambridge / Simon / Collins',
    sourceBook: p.sourceBook,
    description: p.description,
    packKey: 'core',
  };
});

const READING_T12_META: [number, ExamTier, string, string, string][] = [
  [1, 1, 'Food & Cold Chain', 'How Cold Storage Reduces Food Spoilage', 'Basic IELTS Reading / Complete IELTS 5.0'],
  [2, 1, 'Urban Agriculture', 'Vertical Farming in Compact Cities', 'Complete IELTS Band 5.0–6.5'],
  [3, 1, 'Food Science', 'The Everyday Science of Fermentation', 'Collins Reading for IELTS'],
  [4, 1, 'Nutrition & Labels', 'Reading Front-of-Pack Nutrition Labels', 'Complete IELTS Band 5.0–6.5'],
  [5, 1, 'Study Abroad', 'Preparing for Postgraduate Study Overseas', 'Complete IELTS Band 5.0–6.5'],
  [6, 1, 'Coffee Supply Chain', 'From Highland Farm to Morning Cup', 'Collins Reading for IELTS'],
  [7, 1, 'Packaging & Environment', 'Biodegradable Food Packaging Alternatives', 'Collins Reading for IELTS'],
  [8, 1, 'Workplace & Health', 'Ergonomics and Productivity for Working Adults', 'Complete IELTS Band 5.0–6.5'],
  [9, 1, 'Street Food & Hygiene', 'Modernizing Street Food Safety Standards', 'Basic IELTS Reading'],
  [10, 1, 'Adult E-Learning', 'Micro-Learning Habits for Busy Professionals', 'Complete IELTS Band 5.0–6.5'],
  [11, 2, 'Food Traceability', 'Blockchain and QR Traceability in Food Exports', 'Collins Reading for IELTS (5.0–6.0)'],
  [12, 2, 'Solar Refrigeration', 'Off-Grid Solar Cooling for Rural Harvests', 'Collins Reading for IELTS (5.0–6.0)'],
  [13, 2, 'Plant-Based Proteins', 'The Rise of Plant-Based Meat Alternatives', 'Complete IELTS Band 5.0–6.5'],
  [14, 2, 'Water Filtration', 'Membrane Filtration in Beverage Production', 'Collins Reading for IELTS (5.0–6.0)'],
  [15, 2, 'Urban Transport', 'Electric Cargo Vans in Last-Mile Food Delivery', 'Complete IELTS Band 5.0–6.5'],
  [16, 2, 'Sleep & Shift Work', 'Protecting Sleep Quality in Rotating Factory Shifts', 'Collins Reading for IELTS (5.0–6.0)'],
  [17, 2, 'Organic Certification', 'What Organic Certification Actually Guarantees', 'Complete IELTS Band 5.0–6.5'],
  [18, 2, 'Aquaculture', 'Sustainable Shrimp Farming in Coastal Deltas', 'Collins Reading for IELTS (5.0–6.0)'],
  [19, 2, 'Remote Work & Teamwork', 'Hybrid Collaboration Across Global Teams', 'Complete IELTS Band 5.0–6.5'],
  [20, 2, 'Food Waste Reduction', 'Dynamic Pricing Apps Fighting Supermarket Waste', 'Collins Reading for IELTS (5.0–6.0)'],
];

const READING_T12_CATALOG: ExamCatalogEntry[] = READING_T12_META.map(
  ([num, tier, topic, title, sourceBook]) => ({
    id: `bank-r-${String(num).padStart(2, '0')}`,
    code: `Đề ${String(num).padStart(2, '0')}`,
    title: `Reading: ${title}`,
    tier,
    bandRange: tier === 1 ? 'B1 → 5.0' : '5.0 → 5.5',
    skills: ['Reading'],
    topic,
    sourceBook,
    description: `Reading Tầng ${tier} (${topic}) — T/F/NG, Multiple Choice & Completion kèm giải thích song ngữ.`,
    packKey: 'reading-t12',
  })
);

const READING_T34_META: [number, ExamTier, string, string, string][] = [
  [21, 3, 'Microbiome & Diet', 'Ultra-Processed Diets and the Human Gut Microbiome', 'Official Cambridge Guide (6.0–6.5)'],
  [22, 3, 'Precision Fermentation', 'Precision Fermentation and Animal-Free Dairy', 'Official Cambridge Guide (6.0–6.5)'],
  [23, 3, 'Urban Heat Islands', 'Cooling Megacities Through Reflective Architecture', 'Official Cambridge Guide (6.0–6.5)'],
  [24, 3, 'Cognitive Science', 'Bilingualism and Executive Function in Adult Learners', 'Official Cambridge Guide (6.0–6.5)'],
  [25, 3, 'Food Safety & AI', 'Hyperspectral Imaging in Automated Food Inspection', 'Official Cambridge Guide (6.0–6.5)'],
  [26, 3, 'Higher Education', 'Micro-Credentials vs Traditional University Degrees', 'Official Cambridge Guide (6.0–6.5)'],
  [27, 3, 'Circular Economy', 'Upcycling Food By-Products into High-Value Ingredients', 'Official Cambridge Guide (6.0–6.5)'],
  [28, 3, 'Behavioral Economics', 'Nudge Theory in Public Health and Cafeteria Design', 'Official Cambridge Guide (6.0–6.5)'],
  [29, 4, 'Climate & Crops', 'Salt-Tolerant Rice Varieties for Rising River Deltas', 'Cambridge IELTS 18–20 Style (6.5+)'],
  [30, 4, 'Sensory Science', 'How Sound and Color Shape Taste Perception', 'Cambridge IELTS 18–20 Style (6.5+)'],
  [31, 4, 'AI & Diagnostics', 'Artificial Intelligence as a Co-Pilot in Medical Imaging', 'Cambridge IELTS 18–20 Style (6.5+)'],
  [32, 4, 'Global Logistics', 'Reshoring vs Diversification in Post-Disruption Supply Chains', 'Cambridge IELTS 18–20 Style (6.5+)'],
  [33, 4, 'Food Preservation', 'High-Pressure Processing: Cold Pasteurization Without Heat', 'Cambridge IELTS 18–20 Style (6.5+)'],
  [34, 4, 'Economics of Attention', 'Deep Work and Digital Fragmentation in Knowledge Jobs', 'Cambridge IELTS 18–20 Style (6.5+)'],
  [35, 4, 'Demographic Shifts', 'Longevity Economics and Lifelong Career Redesign', 'Cambridge IELTS 18–20 Style (6.5+)'],
];

const READING_T34_CATALOG: ExamCatalogEntry[] = READING_T34_META.map(
  ([num, tier, topic, title, sourceBook]) => ({
    id: `bank-r-${String(num).padStart(2, '0')}`,
    code: `Đề ${String(num).padStart(2, '0')}`,
    title: `Academic Reading: ${title}`,
    tier,
    bandRange: tier === 3 ? '6.0 → 6.5' : '6.5+ Cam 20',
    skills: ['Reading'],
    topic,
    sourceBook,
    description: `Academic Reading Tầng ${tier} (${topic}) — Y/N/NG, Matching Headings, MCQ & Completion.`,
    packKey: 'reading-t34',
  })
);

const LISTENING_META: [number, ExamTier, number, string, string, string][] = [
  [36, 1, 1, 'Food Safety Workshop', 'Registering for a Food Hygiene Certificate', 'Basic IELTS Listening'],
  [37, 1, 1, 'Student Accommodation', 'Booking a Room Near an Overseas University', 'Basic IELTS Listening'],
  [38, 1, 1, 'Delivery Complaint', 'Reporting a Delayed Cold-Chain Shipment', 'Basic IELTS Listening'],
  [39, 1, 1, 'Gym Membership', 'Joining a Neighborhood Fitness Club', 'Basic IELTS Listening'],
  [40, 1, 1, 'English Course Inquiry', 'Enrolling in an Evening IELTS Prep Class', 'Basic IELTS Listening'],
  [41, 2, 2, 'Food Factory Tour', 'Safety Induction at a Dairy Processing Plant', 'Collins Listening for IELTS'],
  [42, 2, 2, 'Campus Orientation', 'Welcome Tour for International Postgraduates', 'Collins Listening for IELTS'],
  [43, 2, 2, 'Farmers Market', 'Radio Guide to the Riverside Weekend Market', 'Collins Listening for IELTS'],
  [44, 2, 2, 'Botanical Gardens Map', 'Changes to Botanical Gardens Visitor Map', 'Collins Listening for IELTS'],
  [45, 2, 2, 'Workplace Wellness', 'Company Health & Commuter Benefit Briefing', 'Collins Listening for IELTS'],
  [46, 3, 3, 'Packaging Research', 'Students Planning a Biodegradable Film Study', 'Official Cambridge Guide'],
  [47, 3, 3, 'Sugar-Tax Survey', 'Tutorial Feedback on a Sugar-Tax Survey', 'Official Cambridge Guide'],
  [48, 3, 3, 'HACCP Audit Talk', 'Preparing a Food Quality Audit Presentation', 'Official Cambridge Guide'],
  [49, 3, 3, 'Dissertation Scope', 'Choosing Between Two Master’s Research Topics', 'Official Cambridge Guide'],
  [50, 3, 3, 'Sensory Panel Review', 'Reviewing Errors in a Sensory Tasting Panel', 'Official Cambridge Guide'],
  [51, 4, 4, 'Refrigeration History', 'Lecture: How Mechanical Refrigeration Reshaped Cities', 'Cambridge IELTS 18–20 Style'],
  [52, 4, 4, 'Agri-Robotics', 'Lecture: Soft Robotics for Delicate Fruit Harvesting', 'Cambridge IELTS 18–20 Style'],
  [53, 4, 4, 'Sleep Chronotypes', 'Lecture: Chronotypes and Cognitive Performance', 'Cambridge IELTS 18–20 Style'],
  [54, 4, 4, 'Microplastics', 'Lecture: Filtering Microplastics in Coastal Waters', 'Cambridge IELTS 18–20 Style'],
  [55, 4, 4, 'Connected Speech', 'Lecture: Why Connected Speech Makes Native Audio Sound Fast', 'Cambridge IELTS 18–20 Style'],
];

const LISTENING_CATALOG: ExamCatalogEntry[] = LISTENING_META.map(
  ([num, tier, partNum, topic, title, sourceBook]) => ({
    id: `bank-l-${String(num).padStart(2, '0')}`,
    code: `Đề ${String(num).padStart(2, '0')}`,
    title: `Listening Part ${partNum}: ${title}`,
    tier,
    bandRange: tier === 1 ? 'B1 → 5.0' : tier === 2 ? '5.0 → 5.5' : tier === 3 ? '6.0 → 6.5' : '6.5+ Cam 20',
    skills: ['Listening'],
    topic,
    sourceBook,
    description: `Listening Part ${partNum} Tầng ${tier} (${topic}) — Hỗ trợ gắn MP3 thật, Shadowing & giải thích bẫy.`,
    packKey: 'listening',
  })
);

const WRITING_META: [number, ExamTier, 1 | 2, string, string, string, string][] = [
  [56, 2, 1, 'Line Graph', 'Organic vs Processed Food', 'Urban Organic vs Processed Snack Sales (2010–2025)', 'Collins Writing for IELTS'],
  [57, 2, 1, 'Line Graph', 'International Students', 'Postgraduate Enrollments Abroad (2012–2024)', 'Complete IELTS 5.0–6.5'],
  [58, 2, 1, 'Bar Chart', 'Food Exports', 'Agricultural & Food Exports by Category (2020 vs 2024)', 'Collins Writing for IELTS'],
  [59, 2, 1, 'Bar Chart', 'Commuting Modes', 'Commuting Methods by Age Group', 'Complete IELTS 5.0–6.5'],
  [60, 2, 1, 'Pie Chart', 'Household Budget', 'Household Food Spending Breakdown (2005 vs 2025)', 'Collins Writing for IELTS'],
  [61, 3, 1, 'Pie Chart', 'Electricity Generation', 'Industrial Energy Sources in 2010 and 2025', 'Official Cambridge Guide'],
  [62, 3, 1, 'Table', 'Global Food Waste', 'Per-Capita Food Waste by Sector Across 5 Countries', 'Official Cambridge Guide'],
  [63, 3, 1, 'Table', 'Postgraduate Tuition', 'Average Annual Tuition & Living Costs for Study Abroad', 'Official Cambridge Guide'],
  [64, 3, 1, 'Process', 'Dairy Pasteurization', 'Industrial Pasteurized Milk Production (8 Stages)', 'IELTS Advantage Writing'],
  [65, 4, 1, 'Process', 'Instant Coffee Process', 'Freeze-Dried Coffee Manufacturing Diagram', 'Cambridge IELTS 18–20 Style'],
  [66, 3, 1, 'Map', 'Industrial Park Map', 'Transformation of Riverside Food Industrial Park', 'Official Cambridge Guide'],
  [67, 4, 1, 'Map', 'University Campus Map', 'Proposed Expansion of Science University Campus', 'Cambridge IELTS 18–20 Style'],
  [68, 2, 2, 'Opinion', 'Food Labeling Laws', 'Mandatory Warning Labels on Ultra-Processed Foods', 'Collins Writing for IELTS'],
  [69, 2, 2, 'Discussion', 'Study Abroad vs Domestic', 'Studying Abroad vs Gaining Local Work Experience', 'Complete IELTS 5.0–6.5'],
  [70, 2, 2, 'Adv/Disadv', 'Food Delivery Apps', 'Do Food Delivery Apps Do More Harm Than Good?', 'Collins Writing for IELTS'],
  [71, 2, 2, 'Problem/Solution', 'Global Food Waste', 'Reducing Household & Supermarket Food Waste', 'IELTS Advantage Writing'],
  [72, 3, 2, 'Opinion', 'Sugar Tax', 'Taxing Sugary Beverages to Improve Public Health', 'Simon 24 — Health'],
  [73, 3, 2, 'Discussion', 'Automation & Jobs', 'Factory Automation vs Human Employment', 'Simon 24 — Tech & Work'],
  [74, 3, 2, 'Adv/Disadv', 'Imported Exotic Food', 'Year-Round Availability of Imported Food', 'Official Cambridge Guide'],
  [75, 3, 2, 'Problem/Solution', 'Plastic Packaging', 'Eliminating Single-Use Plastic Packaging', 'Simon 24 — Environment'],
  [76, 3, 2, 'Two-Part', 'Working Adults Studying', 'Why More Working Adults Return to University', 'Official Cambridge Guide'],
  [77, 4, 2, 'Opinion', 'Research Funding', 'Public Funding for Practical vs Pure Science', 'Cambridge IELTS 18–20 Style'],
  [78, 4, 2, 'Discussion', 'Remote & Hybrid Work', 'Remote Work Flexibility vs Office Collaboration', 'Cambridge IELTS 18–20 Style'],
  [79, 4, 2, 'Problem/Solution', 'Work-Life Burnout', 'Long Working Hours & Employee Burnout', 'Cambridge IELTS 18–20 Style'],
  [80, 4, 2, 'Two-Part', 'Global English', 'Dominance of English in Science and Global Careers', 'Cambridge IELTS 18–20 Style'],
];

const WRITING_CATALOG: ExamCatalogEntry[] = WRITING_META.map(
  ([num, tier, taskNum, subType, topic, title, sourceBook]) => ({
    id: `bank-w-${String(num).padStart(2, '0')}`,
    code: `Đề ${String(num).padStart(2, '0')}`,
    title: `Writing Task ${taskNum} (${subType}): ${title}`,
    tier,
    bandRange: tier === 2 ? '5.0 → 6.0' : tier === 3 ? '6.0 → 6.5' : '6.5+ Cam 20',
    skills: ['Writing'],
    topic,
    sourceBook,
    description: `Writing Task ${taskNum} (${subType} • ${topic}) — AI chấm từng câu & Gợi ý dàn ý khối A.`,
    packKey: 'writing',
  })
);

const SPEAKING_META: [number, ExamTier, string, string, string][] = [
  [81, 1, 'Work & Food Industry', 'Your Job & Food Quality', 'Collins Speaking for IELTS'],
  [82, 1, 'Food & Cooking', 'Eating Habits & Home Cooking', 'Collins Speaking for IELTS'],
  [83, 1, 'Study Abroad & Goals', 'Ambitions & Studying Overseas', 'Collins Speaking for IELTS'],
  [84, 1, 'Hometown & Street Food', 'Hometown & Local Culture', 'Complete IELTS 5.0–6.5'],
  [85, 1, 'Daily Habits & Time', 'Time Management & Evening Study', 'Complete IELTS 5.0–6.5'],
  [86, 2, 'Communication & English', 'Learning a Foreign Language', 'Collins Speaking for IELTS'],
  [87, 2, 'Technology at Work', 'Useful Apps & Workplace Tech', 'Collins Speaking for IELTS'],
  [88, 2, 'Environment & Packaging', 'Recycling & Reducing Plastic Waste', 'Collins Speaking for IELTS'],
  [89, 2, 'Health & Exercise', 'Staying Healthy While Working Full-Time', 'Complete IELTS 5.0–6.5'],
  [90, 2, 'Teamwork & Problem Solving', 'Solving a Difficult Problem at Work', 'Collins Speaking for IELTS'],
  [91, 3, 'Science & Innovation', 'A Scientific Discovery That Changed Daily Life', 'Official Cambridge Guide'],
  [92, 3, 'Shopping & Consumer Habits', 'Quality vs Price in Everyday Purchases', 'Official Cambridge Guide'],
  [93, 3, 'Travel & Cultural Exchange', 'Visiting a New Place & Cultural Adaptation', 'Official Cambridge Guide'],
  [94, 3, 'Decision Making', 'Making an Important Career or Life Decision', 'Official Cambridge Guide'],
  [95, 3, 'Urban Living & Transport', 'Commuting & Improving Modern Cities', 'Official Cambridge Guide'],
  [96, 4, 'Lifelong Learning', 'Returning to Study as an Adult', 'Cambridge IELTS 18–20 Style'],
  [97, 4, 'Food Security & Agriculture', 'The Future of Food Production', 'Cambridge IELTS 18–20 Style'],
  [98, 4, 'Media & Information', 'Evaluating News & Reliable Sources', 'Cambridge IELTS 18–20 Style'],
  [99, 4, 'Work Culture & Leadership', 'Inspiring Colleagues & Work Ethics', 'Cambridge IELTS 18–20 Style'],
  [100, 4, 'Global Citizenship & Future', 'Cross-Cultural Confidence & Future Vision', 'Cambridge IELTS 18–20 Style'],
];

const SPEAKING_CATALOG: ExamCatalogEntry[] = SPEAKING_META.map(
  ([num, tier, topic, title, sourceBook]) => ({
    id: `bank-s-${String(num).padStart(2, '0')}`,
    code: `Đề ${String(num).padStart(2, '0')}`,
    title: `Speaking Full 3 Parts: ${title}`,
    tier,
    bandRange: tier === 1 ? 'B1 → 5.0' : tier === 2 ? '5.0 → 5.5' : tier === 3 ? '6.0 → 6.5' : '6.5+ Cam 20',
    skills: ['Speaking'],
    topic,
    sourceBook,
    description: `Speaking Full 3 Parts Tầng ${tier} (${topic}) — Khung A.R.E / P.P.F / O.R.E.C + Thu âm.`,
    packKey: 'speaking',
  })
);

export function getAllExamCatalog(): ExamCatalogEntry[] {
  return [
    ...CORE_CATALOG,
    ...READING_T12_CATALOG,
    ...READING_T34_CATALOG,
    ...LISTENING_CATALOG,
    ...WRITING_CATALOG,
    ...SPEAKING_CATALOG,
  ];
}

export async function loadExamPack(packKey: ExamPackKey): Promise<ExamPaper[]> {
  if (packCache[packKey]) return packCache[packKey]!;
  if (packKey === 'reading-t12') {
    const mod = await import('./readingTier12');
    packCache[packKey] = mod.READING_TIER12_PAPERS;
    return mod.READING_TIER12_PAPERS;
  }
  if (packKey === 'reading-t34') {
    const mod = await import('./readingTier34');
    packCache[packKey] = mod.READING_TIER34_PAPERS;
    return mod.READING_TIER34_PAPERS;
  }
  if (packKey === 'listening') {
    const mod = await import('./listeningBank');
    packCache[packKey] = mod.LISTENING_BANK_PAPERS;
    return mod.LISTENING_BANK_PAPERS;
  }
  if (packKey === 'writing') {
    const mod = await import('./writingBank');
    packCache[packKey] = mod.WRITING_BANK_PAPERS;
    return mod.WRITING_BANK_PAPERS;
  }
  if (packKey === 'speaking') {
    const mod = await import('./speakingBank');
    packCache[packKey] = mod.SPEAKING_BANK_PAPERS;
    return mod.SPEAKING_BANK_PAPERS;
  }
  return [];
}

export async function loadExamPaperById(
  id: string,
  packKey: ExamPackKey
): Promise<ExamPaper | null> {
  const pack = await loadExamPack(packKey);
  return pack.find((p) => p.id === id) || null;
}
