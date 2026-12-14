import { DuolingoLessonNode } from './duolingoPath';
import { fill, mcq, order, listenMcq, listenFill } from './week1Helpers';

const makeWeek12Day = (
  lessonNumber: number,
  subtitle: string,
  tip: string,
  topicTitle: string,
  p1: string,
  p2: string,
  p3: string,
  writingPrompt: string,
  vocabBank: [string, string, string, string][],
  grammarBank: { q: string; a: string; e: string }[],
  mcqBank: { q: string; o: string[]; c: number; e: string }[],
  listenBank: { q: string; audio: string; o: string[]; c: number; e: string }[],
  sectionIdPrefix: string
): DuolingoLessonNode => ({
  lessonNumber,
  stage: 2,
  unitTitle: 'Tuần 12 (Tháng 3) — Month 3 Checkpoint (Complete IELTS 5.0 → 5.5)',
  title: `LESSON ${lessonNumber}: ${subtitle} (~100 câu)`,
  sourceBook: 'Complete IELTS 5.0–6.5 + Collins Reading/Listening/Writing',
  sections: [
    {
      id: `${sectionIdPrefix}-g`,
      sectionLabel: 'SECTION 01: GRAMMAR (30 câu)',
      skill: 'Grammar',
      logicTips: [tip],
      exercises: [
        ...grammarBank.map((g) => fill(g.q, [g.a], g.e)),
        ...mcqBank.map((m) => mcq(m.q, m.o, m.c, m.e)),
        order('It is widely believed that education drives long-term prosperity.', 'Passive reporting.'),
        order('What matters most is balancing innovation with privacy.', 'What noun clause.'),
        order('The number of online learners has grown significantly.', 'The number of + số ít.'),
        order('AI automates routine tasks, which lowers operating costs.', ', which.'),
        order('By 2035, renewable energy will have doubled worldwide.', 'will have V3.'),
      ],
    },
    {
      id: `${sectionIdPrefix}-v`,
      sectionLabel: 'SECTION 02: VOCABULARY (20 câu)',
      skill: 'Vocab',
      logicTips: [`Từ vựng trọng tâm Tháng 3 — ${topicTitle}`],
      exercises: [
        ...vocabBank.slice(0, 10).map(([w, def, d1, d2]) =>
          mcq(`What does "${w}" mean?`, [d1, def, d2, 'None of these'], 1, `${w} = ${def}.`)
        ),
        ...vocabBank.slice(0, 8).map(([w, def]) =>
          fill(`Complete the word meaning "${def}": ___`, [w], `${w} = ${def}.`)
        ),
        order('Preventive healthcare tends to lower chronic illness rates.', 'S + V + O.'),
        order('Strong cybersecurity safeguards sensitive personal information.', 'S + V + O.'),
      ],
    },
    {
      id: `${sectionIdPrefix}-l`,
      sectionLabel: 'SECTION 03: LISTENING (20 câu)',
      skill: 'Listening',
      logicTips: ['IELTS Listening Part 2–3 Review: Bản đồ, số liệu, thảo luận học thuật & bẫy tự sửa.'],
      exercises: [
        ...listenBank.map((l) => listenMcq(l.q, l.audio, l.o, l.c, l.e)),
        ...vocabBank.slice(0, 10).map(([w]) =>
          listenFill(
            'Listen and fill in the missing academic word:',
            `In this lecture, experts discuss ${w} carefully.`,
            `In this lecture, experts discuss ___ carefully.`,
            [w],
            `Từ nghe được: ${w}.`
          )
        ),
      ],
    },
    {
      id: `${sectionIdPrefix}-r`,
      sectionLabel: 'SECTION 04: READING (20 câu)',
      skill: 'Reading',
      logicTips: ['Month 3 Reading Strategy: Matching Headings + Summary Completion + Matching Information + T/F/NG.'],
      readingPassage: {
        title: topicTitle,
        paragraphs: [p1, p2, p3],
      },
      exercises: [
        mcq('Which paragraph introduces the core issue?', ['Paragraph 1', 'Paragraph 2', 'Paragraph 3', 'None'], 0, 'Paragraph 1.'),
        mcq('Which paragraph provides supporting evidence or impacts?', ['Paragraph 1', 'Paragraph 2', 'Paragraph 3', 'None'], 1, 'Paragraph 2.'),
        mcq('Which paragraph highlights solutions or conclusions?', ['Paragraph 1', 'Paragraph 2', 'Paragraph 3', 'None'], 2, 'Paragraph 3.'),
        mcq('The author’s tone throughout the passage is best described as:', ['Sarcastic', 'Objective and analytical', 'Angry', 'Casual'], 1, 'Academic tone.'),
        mcq('True or False: The passage argues that simple single fixes solve everything.', ['True', 'False', 'Not Given'], 1, 'False.'),
        mcq('True or False: Balanced policy and awareness are emphasized.', ['True', 'False', 'Not Given'], 0, 'True.'),
        mcq('True or False: All governments already fully funded this in 2020.', ['True', 'False', 'Not Given'], 2, 'Not Given.'),
        ...vocabBank.slice(0, 8).map(([w, def]) =>
          fill(`Vocabulary in context — write the term for "${def}": ___`, [w], `${w}.`)
        ),
        order('Balanced policies address both short-term costs and long-term gains.', 'S + V + O.'),
        order('It is clear that evidence-based planning yields better outcomes.', 'Noun clause.'),
        order('Nevertheless, continuous monitoring remains essential for success.', 'nevertheless.'),
        fill('The trend is ___ (likely / like) to continue.', ['likely'], 'likely.'),
        fill('Experts advise ___ (verify) every data source.', ['verifying'], 'advise + V-ing / O to V.'),
      ],
    },
    {
      id: `${sectionIdPrefix}-sw`,
      sectionLabel: 'SECTION 05: SPEAKING & WRITING (10 câu)',
      skill: 'Speaking',
      logicTips: ['Dùng đồng hồ 20p (Task 1) / 40p (Task 2) và Cue Card 1p/2p (Speaking Part 2) ngay bên dưới!'],
      writingPrompt,
      exercises: [
        order('It is widely believed that prevention is wiser than cure.', 'Passive reporting.'),
        order('What matters most is striking a sustainable balance.', 'What clause.'),
        order('On the one hand, innovation boosts daily efficiency.', 'Discussion.'),
        order('On the other hand, unregulated growth invites serious risks.', 'Contrast.'),
        order('In conclusion, thoughtful policy benefits the entire society.', 'Conclusion.'),
        fill('The number of applicants ___ (have) risen.', ['has'], 'has.'),
        fill('Data ___ (collect) online must stay safe.', ['collected'], 'collected.'),
        fill('The speed ___ (at / on) which AI grows is huge.', ['at'], 'at which.'),
        mcq('Choose the correct academic hedging:', ['It always fails.', 'It tends to fail without oversight.', 'It fails 100%.', 'It never works.'], 1, 'tends to.'),
        mcq('Choose the correct Task 1 phrase:', ['There was a sharply rise.', 'There was a sharp rise.', 'Rise sharply there was.', 'A rise sharp was.'], 1, 'a sharp rise.'),
      ],
    },
  ],
});

const W12_SHARED_GRAMMAR = [
  { q: 'It is clearly shown ___ (that / what) literacy boosts income.', a: 'that', e: 'that.' },
  { q: 'The number of graduates ___ (have) climbed steadily.', a: 'has', e: 'The number of → has.' },
  { q: 'A number of clinics ___ (offer) free check-ups.', a: 'offer', e: 'A number of → offer.' },
  { q: 'Sleep is known ___ (to / for) strengthen immunity.', a: 'to', e: 'known to V.' },
  { q: 'He is believed to ___ (have) left early.', a: 'have', e: 'to have V3.' },
  { q: 'She had her eyes ___ (test) yesterday.', a: 'tested', e: 'have + O + V3.' },
  { q: 'Obesity rose ___ (from / by) 12% to 25%.', a: 'from', e: 'from... to...' },
  { q: 'Rates fell ___ (by / at) 8%.', a: 'by', e: 'by 8%.' },
  { q: 'Costs peaked ___ (at / by) $400.', a: 'at', e: 'peak at.' },
  { q: 'AI, ___ (which / that) learns fast, cuts errors.', a: 'which', e: 'which.' },
  { q: 'The extent ___ (to / at) which apps track us matters.', a: 'to', e: 'to which.' },
  { q: 'Goods ___ (sell) online ship globally.', a: 'sold', e: 'sold.' },
  { q: 'Users ___ (shop) online want speed.', a: 'shopping', e: 'shopping.' },
  { q: 'By 2035, EVs will have ___ (replace) many petrol cars.', a: 'replaced', e: 'will have replaced.' },
  { q: 'It is costly; ___ (nevertheless / therefore), it helps.', a: 'nevertheless', e: 'nevertheless.' },
];

const W12_SHARED_MCQ = [
  { q: 'Choose the correct indirect question:', o: ['Where is the hall?', 'Do you know where the hall is?', 'Do you know where is the hall?', 'Where the hall is?'], c: 1, e: 'Không đảo ngữ.' },
  { q: '___ matters most is consistency.', o: ['That', 'What', 'Whether', 'If'], c: 1, e: 'What.' },
  { q: 'Pool visits were twice as ___ as tennis.', o: ['high', 'higher', 'highest', 'more high'], c: 0, e: 'twice as high as.' },
  { q: 'Poor diet tends ___ increase chronic illness.', o: ['to', 'for', 'at', 'in'], c: 0, e: 'tend to V.' },
  { q: 'He cited six reports, most of ___ were new.', o: ['which', 'them', 'that', 'whom'], c: 0, e: 'most of which.' },
  { q: 'The colleagues with ___ I worked were kind.', o: ['who', 'whom', 'which', 'that'], c: 1, 'e': 'with whom.' },
  { q: 'Prices dropped; ___, sales doubled.', o: ['consequently', 'although', 'despite', 'whereas'], c: 0, e: 'consequently.' },
  { q: 'Good study requires focus, discipline, and ___.', o: ['consistent', 'consistency', 'consistently', 'consist'], c: 1, e: 'consistency.' },
  { q: 'There was a ___ drop in smoking.', o: ['sharp', 'sharply', 'sharpness', 'sharpen'], c: 0, e: 'sharp drop.' },
  { q: 'The figure ___ at 35% in 2020.', o: ['plateaued', 'overtook', 'plummeted', 'multiplied'], c: 0, e: 'plateaued.' },
];

const W12_SHARED_LISTEN = [
  { q: 'Where is the Main Library?', audio: 'Walk straight past the fountain; the Main Library is opposite the Science Building.', o: ['Near the gate', 'Opposite the Science Building', 'Behind the gym', 'West wing'], c: 1, e: 'Opposite the Science Building.' },
  { q: 'When is the revised essay due?', audio: 'The deadline was moved from Tuesday to Friday at four PM.', o: ['Tuesday', 'Thursday', 'Friday at 4 PM', 'Monday'], c: 2, e: 'Friday at 4 PM.' },
  { q: 'What did gym membership peak at?', audio: 'Memberships peaked at twenty-eight thousand in 2019.', o: ['12,000', '20,000', '28,000', '38,000'], c: 2, e: '28,000.' },
  { q: 'How long did the clinical trial last?', audio: 'The trial lasted eighteen months across twelve hospitals.', o: ['6m', '12m', '18m', '24m'], c: 2, e: '18 months.' },
  { q: 'How much did automation cut wait times?', audio: 'Automation cut waiting times by sixty percent.', o: ['20%', '40%', '60%', '80%'], c: 2, e: '60%.' },
  { q: 'How long may firms keep deleted data?', audio: 'Companies must erase deleted records within thirty days.', o: ['7d', '14d', '30d', '90d'], c: 2, e: '30 days.' },
  { q: 'What is the online return rate for clothes?', audio: 'Return rates average thirty percent online.', o: ['8%', '18%', '30%', '45%'], c: 2, e: '30%.' },
  { q: 'How much energy did smart lights save?', audio: 'LED street lights cut electricity use by fifty-five percent.', o: ['25%', '40%', '55%', '75%'], c: 2, e: '55%.' },
  { q: 'What share of budgets goes to space?', audio: 'Most space agencies receive less than one percent.', o: ['Under 1%', '5%', '10%', '20%'], c: 0, e: 'Under 1%.' },
  { q: 'What is the minimum GPA?', audio: 'Applicants must hold a minimum GPA of 3.5.', o: ['3.0', '3.2', '3.5', '3.8'], c: 2, e: '3.5.' },
];

export const WEEK_12_DAY_1 = makeWeek12Day(
  78,
  'Checkpoint: Education & Noun Clauses Synthesis',
  'Tổng hợp Noun Clauses + Reported Speech + Subject–Verb Agreement + Parallel Structure.',
  'Modern Education Reform',
  'Paragraph 1: Universities worldwide face pressure to modernize curricula. What employers seek today is not merely memorized theory, but critical thinking, digital literacy, and adaptability.',
  'Paragraph 2: Studies demonstrate that blended learning increases flexibility while preserving vital face-to-face mentoring and laboratory teamwork.',
  'Paragraph 3: Ultimately, equitable scholarships and continuous teacher training ensure that prestigious education remains accessible to talented applicants from all backgrounds.',
  'Month 3 Checkpoint Writing (150–180 words): Should university education prioritize practical job skills or academic theory? Use Noun Clauses + Parallel Structure.',
  [
    ['curriculum', 'subjects studied in a course', 'bus route', 'library fine'],
    ['scholarship', 'merit-based financial aid', 'penalty', 'textbook'],
    ['plagiarism', 'copying work without credit', 'speed reading', 'group study'],
    ['compulsory', 'required by rule or law', 'optional', 'free'],
    ['reskill', 'learn new skills for another job', 'retire', 'forget'],
    ['proficiency', 'high degree of skill', 'error', 'delay'],
    ['empathy', 'understanding others’ feelings', 'anger', 'wealth'],
    ['resilience', 'ability to recover from hardship', 'laziness', 'fear'],
    ['criteria', 'standards for judging', 'rooms', 'fees'],
    ['autonomy', 'self-direction and independence', 'dependence', 'panic'],
  ],
  W12_SHARED_GRAMMAR,
  W12_SHARED_MCQ,
  W12_SHARED_LISTEN,
  'w12-d1'
);

export const WEEK_12_DAY_2 = makeWeek12Day(
  79,
  'Checkpoint: Health, Passive Reporting & Task 1',
  'Tổng hợp Passive Reporting + Causative + Task 1 Trends + Hedging.',
  'Preventive Public Health',
  'Paragraph 1: Chronic illnesses such as obesity and diabetes have surged alongside sedentary desk work and heavily processed diets.',
  'Paragraph 2: Public health data indicates that accessible parks, cycling lanes, and clear food labeling tend to lower long-term hospitalization rates.',
  'Paragraph 3: Although preventive programs require initial funding, economists estimate every dollar invested yields roughly three dollars in healthcare savings.',
  'Task 1 Full Practice (150 words, 20 min timer): Between 2005 and 2025, gym attendance rose from 15% to 42%, cycling climbed from 8% to 30%, while smoking fell from 28% to 12%. Write Intro + Overview + 2 Body paragraphs.',
  [
    ['sedentary', 'involving much sitting and little activity', 'athletic', 'fast'],
    ['chronic', 'persisting for a long time', 'brief', 'instant'],
    ['burnout', 'exhaustion from prolonged stress', 'sunburn', 'cold'],
    ['stigma', 'negative stereotype or shame', 'prize', 'clinic'],
    ['alleviate', 'make pain or stress less severe', 'worsen', 'ignore'],
    ['detrimental', 'tending to cause harm', 'helpful', 'cheap'],
    ['diagnosis', 'identifying an illness', 'receipt', 'vacation'],
    ['longevity', 'long life span', 'shortness', 'cost'],
    ['plummet', 'fall very steeply', 'rise slightly', 'plateau'],
    ['overtake', 'pass in amount or level', 'fall behind', 'stop'],
  ],
  W12_SHARED_GRAMMAR,
  W12_SHARED_MCQ,
  W12_SHARED_LISTEN,
  'w12-d2'
);

export const WEEK_12_DAY_3 = makeWeek12Day(
  80,
  'Checkpoint: Technology, Privacy & Relative Clauses',
  'Tổng hợp Non-defining Relative Clauses + Preposition+which + Reduced Clauses.',
  'Responsible Digital Innovation',
  'Paragraph 1: Cutting-edge technologies—AI assistants, cloud platforms, and smart sensors—streamline daily commerce and medical diagnostics worldwide.',
  'Paragraph 2: Nevertheless, unregulated data collection exposes citizens to intrusive surveillance, data breaches, and polarized echo chambers.',
  'Paragraph 3: Balancing progress with safety demands robust encryption, transparent laws, and widespread media literacy training.',
  'Task 2 Discussion Essay (160–200 words, 40 min timer): Some think AI brings mainly benefits to society, while others believe the risks are greater. Discuss both views and give your opinion.',
  [
    ['encryption', 'encoding data for privacy', 'deleting', 'printing'],
    ['algorithm', 'step-by-step problem-solving rule', 'cable', 'virus'],
    ['ubiquitous', 'present everywhere at once', 'rare', 'ancient'],
    ['streamline', 'make more efficient and simple', 'complicate', 'halt'],
    ['surveillance', 'close monitoring of activity', 'shopping', 'cooking'],
    ['anonymous', 'without revealing identity', 'famous', 'public'],
    ['safeguard', 'protect against harm', 'expose', 'delete'],
    ['misinformation', 'false info spread online', 'fact', 'report'],
    ['credibility', 'trustworthiness and believability', 'humor', 'price'],
    ['feasible', 'practical and possible', 'impossible', 'old'],
  ],
  W12_SHARED_GRAMMAR,
  W12_SHARED_MCQ,
  W12_SHARED_LISTEN,
  'w12-d3'
);

export const WEEK_12_DAY_4 = makeWeek12Day(
  81,
  'Checkpoint: Reading Strategy — Headings, Summary & Matching',
  'Luyện chuyển hóa nhanh giữa Matching Headings, Summary Completion & Matching Information.',
  'Smart Transit & Urban Equity',
  'Paragraph 1: Rapid urbanization forces cities to rethink transportation. Private car dominance causes severe congestion and toxic exhaust.',
  'Paragraph 2: Metro expansions and electric bus networks provide affordable mobility, connecting low-income neighborhoods with jobs and universities.',
  'Paragraph 3: When paired with protected cycling infrastructure, integrated public transit delivers cleaner air, shorter commutes, and healthier residents.',
  'Write one complete Introduction + Overview + Body paragraph (130–160 words) comparing private cars and integrated public transit in modern cities.',
  [
    ['congestion', 'traffic jam or overcrowding', 'empty road', 'clean air'],
    ['infrastructure', 'basic systems like roads and power', 'menu', 'ticket'],
    ['autonomous', 'self-operating without human driver', 'manual', 'broken'],
    ['optimize', 'make as effective as possible', 'worsen', 'stop'],
    ['efficiency', 'high output with low waste', 'waste', 'delay'],
    ['deploy', 'put into active use', 'hide', 'cancel'],
    ['logistics', 'managing flow and delivery of goods', 'ads', 'cooking'],
    ['packaging', 'wrapping materials for goods', 'refund', 'tax'],
    ['excessive', 'more than reasonable', 'balanced', 'tiny'],
    ['integrate', 'combine into one unified system', 'separate', 'break'],
  ],
  W12_SHARED_GRAMMAR,
  W12_SHARED_MCQ,
  W12_SHARED_LISTEN,
  'w12-d4'
);
