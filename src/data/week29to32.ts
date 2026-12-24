import { buildWeekLessons, WeekDayContent } from './weekFactory';

const makeMockWeek = (
  weekNumber: number,
  startLesson: number,
  bookName: string,
  focusTag: string,
  days: [string, string, string, string, string, string, string],
  prompts: [string, string, string, string, string, string, string]
) =>
  buildWeekLessons({
    weekNumber,
    startLesson,
    stage: 4,
    unitTitle: `Tuần ${weekNumber} (Tháng 8) — ${bookName} (${focusTag})`,
    sourceBook: `${bookName} + Error Log Review`,
    grammarTip: `Chiến thuật phòng thi ${bookName}: Soát lỗi chính tả, mạo từ (a/an/the), số ít/số nhiều, chia thì & giới từ trong 5 phút cuối.`,
    grammarFills: [
      ['Not only ___ (does / do) timing boost scores, it calms nerves.', ['does'], 'does.'],
      ['It is error analysis ___ (that / what) turns 6.0 into 6.5+.', ['that'], 'It-cleft.'],
      ['___ (Faced / Facing) with hard questions, skip and return.', ['Faced'], 'Faced with.'],
      ['The number of careless slips ___ (have) dropped.', ['has'], 'has.'],
      ['Spend 15, 20, and 25 minutes ___ (respectively / combined).', ['respectively'], 'respectively.'],
      ['By Test 4, accuracy will have ___ (rise).', ['risen'], 'will have risen.'],
      ['Never ___ (have / has) careful reading paid off more.', ['have'], 'Never inversion.'],
      ['___ (Unless / Provided) you track traps, errors repeat.', ['Unless'], 'Unless.'],
      ['Only by timing strictly ___ (can / do) endurance grow.', ['can'], 'Only by.'],
      ['Good Task 2 essays ___ (chứng minh bằng dẫn chứng, s...) every claim.', ['substantiate'], 'substantiate.'],
      ['Figures peaked ___ (at / by) their maximum.', ['at'], 'peak at.'],
      ['Housing accounted ___ (for / at) 38%.', ['for'], 'account for.'],
      ['The old site was ___ (demolish) in 2018.', ['demolished'], 'demolished.'],
      ['Listening audio plays ___ (once / twice) only.', ['once'], 'once.'],
      ['___ (What / That) matters most is balanced 4-skill scores.', ['What'], 'What.'],
    ],
    grammarMcqs: [
      ['Optimal Reading pacing (60m / 3 passages):', ['30-20-10', '15-20-25', '20-10-30', '60 on P1'], 1, '15-20-25 min.'],
      ['Listening rule if you miss 1 answer:', ['Freeze & panic', 'Move on immediately to protect next answers', 'Stop audio', 'Guess all 40'], 1, 'Move on immediately.'],
      ['Task 2 share of Writing band:', ['1/3', '1/2', '2/3', '1/4'], 2, 'Two-thirds.'],
      ['Extra transfer time in paper Reading?', ['10m', '5m', '0m (none)', '2m'], 2, 'No extra time.'],
      ['Band 6.5 target rule (no skill below):', ['5.0', '5.5', '6.0', '7.0'], 2, 'All ≥ 6.0.'],
      ['Best proofread target:', ['Add new thesis', 'Spelling, plural -s, articles, S–V', 'Erase intro', 'Count words only'], 1, 'Precision check.'],
      ['Best Overview rule:', ['List every number', 'Main trends only without raw detail', 'Repeat title', '1 sentence of digits'], 1, 'Main trends only.'],
      ['Word limit trap "NO MORE THAN TWO WORDS":', ['Write 3 words', 'Write 1 or 2 words strictly', 'Write a sentence', 'Add "the" extra'], 1, 'Strictly ≤ 2 words.'],
      ['Y/N/NG tests:', ['Writer’s opinion/claim', 'Spelling only', 'Math', 'Audio speed'], 0, 'Writer’s opinion.'],
      ['T/F/NG tests:', ['Factual info in the text', 'Personal guess', 'Opinion essay', 'Jokes'], 0, 'Factual statements.'],
    ],
    grammarOrders: [
      ['Timing every mock strictly builds calm exam-day stamina.', 'V-ing subject.'],
      ['It is reviewing every mistake in the Error Log that raises bands.', 'It-cleft.'],
      ['Never freeze after missing a single rapid listening answer.', 'Imperative.'],
      ['Allocate fifteen, twenty, and twenty-five minutes across the three passages.', 'Pacing.'],
      ['By Test 4, consistent correction yields balanced six-five performance.', 'Outcome.'],
    ],
    vocabTip: `Exam Precision Vocab (${bookName}): synonym, paraphrase, distractor, quantifier, inference, constraint, accuracy, pacing, endurance, review.`,
    vocabBank: [
      ['distractor', 'wrong option designed to trick test-takers', 'answer', 'clue'],
      ['paraphrase', 'restate meaning using different words', 'copy', 'delete'],
      ['quantifier', 'word like all/some/most/only', 'verb', 'name'],
      ['inference', 'logical conclusion drawn from clues', 'typo', 'quote'],
      ['constraint', 'limit such as word count or time', 'bonus', 'gift'],
      ['pacing', 'managing speed evenly across a test', 'panic', 'nap'],
      ['endurance', 'stamina to sustain focus over 3 hours', 'fatigue', 'rush'],
      ['precision', 'exactness in spelling and grammar', 'guess', 'slang'],
      ['fluctuate', 'move up and down irregularly', 'freeze', 'stop'],
      ['substantiate', 'back up a claim with examples', 'hide', 'skip'],
    ],
    vocabOrders: [
      ['Spotting clever distractors separates Band 6.5 from Band 5.5.', 'V-ing subject.'],
      ['Checking word-count constraints avoids losing easy Listening marks.', 'V-ing subject.'],
    ],
    listenTip: `Exam Simulation (${bookName}): Nghe 1 lần duy nhất, gạch chân từ khóa & kiểm tra chính tả số nhiều -s.`,
    listenMcqs: [
      ['Which distractor trap occurs in Part 1?', 'Speakers often state an initial time or price before correcting themselves.', ['Silence', 'Self-correction of time/price', 'Singing', 'Fast spelling'], 1, 'Self-correction.'],
      ['How long is Listening audio?', 'Approximately thirty minutes of recordings.', ['15m', '30m', '45m', '60m'], 1, '30 minutes.'],
      ['How many questions in Listening?', 'Forty questions across four escalating parts.', ['20', '30', '40', '50'], 2, '40 questions.'],
      ['What distinguishes Part 4?', 'An uninterrupted academic lecture on one topic.', ['2-person chat', 'Uninterrupted academic lecture', 'Phone booking', 'Map only'], 1, 'Academic lecture.'],
      ['What lowers scores unexpectedly?', 'Careless spelling slips and missing plural -s endings.', ['Neat handwriting', 'Spelling slips & missing -s', 'Calm breathing', 'Reading ahead'], 1, 'Spelling & plural -s.'],
      ['When should you read questions ahead?', 'During the short pauses before each recording begins.', ['After exam', 'During pauses before audio starts', 'Never', 'In Writing'], 1, 'During pauses.'],
      ['Band 6.5 Listening raw score?', 'Aim for roughly twenty-seven to twenty-nine correct out of forty.', ['15/40', '20/40', '27–29/40', '39/40'], 2, '27–29/40.'],
      ['Band 6.5 Reading raw score (Academic)?', 'Roughly twenty-seven to twenty-nine correct out of forty.', ['12/40', '18/40', '27–29/40', '40/40'], 2, '27–29/40.'],
      ['Best post-mock habit?', 'Log the exact reason for every missed question into your Error Log.', ['Hide score', 'Record mistake cause in Error Log', 'Skip review', 'Panic'], 1, 'Error Log analysis.'],
      ['Total L+R+W exam length?', 'Nearly two hours and forty-five minutes continuously.', ['1h', '2h45m', '4h', '5h'], 1, '~2h45m.'],
    ],
    listenFills: [
      ['Spot clever exam distractors.', 'Spot clever exam ___.', ['distractors'], 'distractors.'],
      ['Always check plural precision.', 'Always check plural ___.', ['precision'], 'precision.'],
      ['Track exact word constraints.', 'Track exact word ___.', ['constraints'], 'constraints.'],
      ['Maintain steady test pacing.', 'Maintain steady test ___.', ['pacing'], 'pacing.'],
      ['Build three-hour focus endurance.', 'Build three-hour focus ___.', ['endurance'], 'endurance.'],
      ['Notice absolute quantifier traps.', 'Notice absolute ___ traps.', ['quantifier'], 'quantifier.'],
      ['Paraphrase cues signal answers.', '___ cues signal answers.', ['Paraphrase', 'paraphrase'], 'Paraphrase.'],
      ['Check spelling before moving on.', 'Check ___ before moving on.', ['spelling'], 'spelling.'],
      ['Read ahead during short pauses.', 'Read ahead during short ___.', ['pauses'], 'pauses.'],
      ['Review mistakes calmly tonight.', 'Review ___ calmly tonight.', ['mistakes'], 'mistakes.'],
    ],
    swTip: `Bấm giờ chuẩn phòng thi (${bookName}): Task 1 (20p) | Task 2 (40p) | Speaking Part 2 (1p/2p).`,
    swFills: [
      ['Target raw score for 6.5 L/R: ___ / 40.', ['27', '28', '29'], '27–29/40.'],
      ['Reading pacing: 15–20–___ min.', ['25'], '25 min.'],
      ['Task 2 carries two-___ of Writing.', ['thirds'], 'thirds.'],
    ],
    swMcqs: [
      ['Correct word-count check:', ['Ignore count', 'Verify ≥150w T1 and ≥250w T2', 'Write 90w', 'Write 600w'], 1, '150 / 250 min.'],
      ['Best mindset for Cam 15–17:', ['Panic on errors', 'Analyze every trap calmly to never repeat it', 'Skip review', 'Rush'], 1, 'Calm trap analysis.'],
    ],
    days: days.map((subtitle, i): WeekDayContent => ({
      subtitle,
      readingTitle: `${bookName} — Drill ${i + 1}: ${subtitle}`,
      readingParagraphs: [
        `During ${bookName} preparation, high-scoring candidates treat every passage like a precision puzzle: skim for structure, scan for anchors, and verify exact paraphrases before committing an answer.`,
        `Distractors frequently echo words copied verbatim from the text while subtly twisting quantifiers (all vs some), tense, or cause-and-effect direction.`,
        `Logging each error type—T/F/NG trap, synonym miss, spelling slip, or time pressure—converts every mock session into measurable Band 6.5+ growth.`,
      ],
      readingMcqs: [
        ['Best first step on a new Reading passage:', ['Read every word aloud', 'Skim headings/first sentences (2 min)', 'Guess immediately', 'Skip Q1–Q10'], 1, 'Skim structure first.'],
        ['What flags a likely distractor?', ['Exact repeated word with twisted quantifier/meaning', 'Natural synonym', 'Clear topic sentence', 'Simple date'], 0, 'Repeated word + twisted meaning.'],
        ['T/F/NG: "Every mock mistake should be logged by category."', ['TRUE', 'FALSE', 'NOT GIVEN'], 0, 'TRUE.'],
        ['T/F/NG: "No transfer time is given in paper Reading."', ['TRUE', 'FALSE', 'NOT GIVEN'], 0, 'TRUE.'],
        ['T/F/NG: "Audio plays twice in Cambridge 15–17."', ['TRUE', 'FALSE', 'NOT GIVEN'], 1, 'FALSE — once only.'],
        ['Synonym of "verbatim":', ['Paraphrased', 'Word-for-word identical', 'Hidden', 'Short'], 1, 'Nguyên văn từng chữ.'],
        ['Ideal time on Passage 3:', ['10 min', '15 min', '25 min', '40 min'], 2, '25 minutes.'],
      ],
      readingFills: [
        ['Skim passages for overall ___ (cấu trúc).', ['structure'], 'structure.'],
        ['Verify exact ___ (diễn đạt lại).', ['paraphrases'], 'paraphrases.'],
        ['Watch twisted ___ (lượng từ).', ['quantifiers'], 'quantifiers.'],
        ['Check exact ___ (chính tả) carefully.', ['spelling'], 'spelling.'],
        ['Follow strict ___ (phân bổ thời gian).', ['pacing'], 'pacing.'],
        ['Log every trap in your ___ Log.', ['Error', 'error'], 'Error Log.'],
        ['Distractors repeat words ___ (nguyên văn).', ['verbatim'], 'verbatim.'],
        ['Consistent review drives ___ (đo lường được) growth.', ['measurable'], 'measurable.'],
      ],
      writingPrompt: prompts[i],
      swOrders: [
        ['Timing every mock test strictly mirrors real exam pressure.', 'Point.'],
        ['Scanning for paraphrases defeats deceptive verbatim distractors.', 'Strategy.'],
        ['Logging every mistake transforms weak spots into reliable strengths.', 'Error Log.'],
        ['Checking spelling and plurals recovers easy Listening points.', 'Precision.'],
        ['Steady execution across all four skills secures Band 6.5+.', 'Goal.'],
      ],
    })) as [WeekDayContent, WeekDayContent, WeekDayContent, WeekDayContent, WeekDayContent, WeekDayContent, WeekDayContent],
  });

export const WEEK_29_LESSONS = makeMockWeek(
  29, 197, 'Cambridge IELTS 15', 'Tests 1–2 & Error Log',
  ['Cam 15 Test 1 — Listening P1–4 Sprint', 'Cam 15 Test 1 — Reading 15-20-25p', 'Cam 15 Test 1 — Writing T1 + T2', 'Cam 15 Test 2 — Listening Traps', 'Cam 15 Test 2 — Reading T/F/NG & Headings', 'Cam 15 Test 2 — Writing & Speaking P2–3', 'Week 29 Error Log Deep Review'],
  [
    'Cam 15 T1 — Task 1 (150w, 20m): Write a clear Intro + Overview + 2 Body paragraphs summarizing a dynamic line/bar trend.',
    'Cam 15 T1 — Task 2 (250w, 40m): Some think modern entertainment reduces creativity in children. Agree or disagree?',
    'Cam 15 T1 — Full Combo Check: Review your Task 1 Overview + Task 2 Thesis for clarity and zero grammar slips.',
    'Cam 15 T2 — Task 1 (150w, 20m): Describe a Map transformation (demolished / converted / expanded / relocated).',
    'Cam 15 T2 — Task 2 (250w, 40m): In the future, nobody will buy printed newspapers or books. To what extent do you agree?',
    'Cam 15 T2 — Speaking Part 2 Cue Card (1m prep / 2m talk): Describe an important decision you made recently.',
    'Week 29 Reflection (150w): Summarize your top 3 recurring Reading/Listening traps from Cam 15 and write concrete fix rules.',
  ]
);

export const WEEK_30_LESSONS = makeMockWeek(
  30, 204, 'Cambridge IELTS 16', 'Tests 1–2 & Timed Stamina',
  ['Cam 16 Test 1 — Listening Full Drill', 'Cam 16 Test 1 — Reading 60m Strict', 'Cam 16 Test 1 — Writing T1 (Process) + T2', 'Cam 16 Test 2 — Listening P3–4 Notes', 'Cam 16 Test 2 — Reading Y/N/NG & Summary', 'Cam 16 Test 2 — Writing & Speaking Lab', 'Week 30 Error Log & Weak-Skill Patch'],
  [
    'Cam 16 T1 — Task 1 Process (150w, 20m): Describe a multi-stage manufacturing or recycling loop using Present Simple Passive.',
    'Cam 16 T1 — Task 2 (250w, 40m): Some prefer taking risks in life/career; others favor safety. Discuss both views and give your opinion.',
    'Cam 16 T1 — Proofread Challenge (150w): Rewrite one weak body paragraph upgrading linking words and Band 7.0 grammar.',
    'Cam 16 T2 — Task 1 Table/Pie (150w, 20m): Compare percentages using fractions, multipliers, and respectively.',
    'Cam 16 T2 — Task 2 (250w, 40m): Many people argue governments should focus on green transit over wider highways. Agree or disagree?',
    'Cam 16 T2 — Speaking Part 2 Cue Card (1m/2m): Describe a place in your city that has changed dramatically.',
    'Week 30 Reflection (150w): List your raw scores (L/R) from Cam 16 and pick your #1 skill target for Week 31.',
  ]
);

export const WEEK_31_LESSONS = makeMockWeek(
  31, 211, 'Cambridge IELTS 17', 'Tests 1–2 & Band 6.5 Lock',
  ['Cam 17 Test 1 — Listening Speed Drill', 'Cam 17 Test 1 — Reading Matching Info', 'Cam 17 Test 1 — Writing T1 + T2 Timed', 'Cam 17 Test 2 — Listening Academic P4', 'Cam 17 Test 2 — Reading Full 40Q Sprint', 'Cam 17 Test 2 — Speaking P1–3 Full Sim', 'Week 31 Error Log & Precision Audit'],
  [
    'Cam 17 T1 — Task 1 Map (150w, 20m): Compare a town/harbor before and after modernization.',
    'Cam 17 T1 — Task 2 (250w, 40m): Taking risks in professional and personal life brings more advantages than disadvantages.',
    'Cam 17 T1 — Self-Audit (150w): Check Task 2 for thesis clarity, 2 PEEL bodies, and zero comma splices.',
    'Cam 17 T2 — Task 1 Mixed Charts (150w, 20m): Combine Pie + Bar trends seamlessly into one cohesive report.',
    'Cam 17 T2 — Task 2 (250w, 40m): Some believe children should learn strictly practical skills; others favor broad academic subjects. Discuss both views.',
    'Cam 17 T2 — Speaking Part 2 Cue Card (1m/2m): Describe a memorable outdoor experience or trip.',
    'Week 31 Reflection (150w): Compare Cam 15 → 16 → 17 accuracy gains and refine your exam-day pacing checklist.',
  ]
);

export const WEEK_32_LESSONS = makeMockWeek(
  32, 218, 'Month 8 Final Checkpoint', 'Full Band 6.5+ Readiness (Cam 15–17)',
  ['Mock Review: Listening Part 1–2 Zero-Slip', 'Mock Review: Listening Part 3–4 Academic', 'Mock Review: Reading 15-20-25p Lock', 'Mock Review: Task 1 All 4 Formats', 'Mock Review: Task 2 All 5 Essay Types', 'Mock Review: Speaking Part 1–2–3 Sim', 'MONTH 8 FINAL: Full Exam Readiness Check'],
  [
    'Final Task 1 Speed Drill (150w, 20m): Pick any chart/map/process from Cam 15–17 and write a flawless timed report.',
    'Final Task 2 Opinion (250w, 40m): Write a polished 4-paragraph Opinion essay using Inversion + Cleft + Concession.',
    'Final Task 2 Discussion (250w, 40m): Write a balanced Discussion essay covering both sides fairly with a clear stance.',
    'Final Task 2 Adv/Disadv (250w, 40m): Clearly state which side outweighs the other in both Intro and Conclusion.',
    'Final Task 2 Problem/Solution (250w, 40m): Pair crisp root causes with realistic, actionable policies.',
    'Final Speaking Full Sim (1m/2m Cue Card + Part 3 notes): Record and review fluency, intonation, and paraphrasing.',
    'CONGRATULATIONS — WEEK 32 COMPLETE (224 Lessons)! Write a 150-word final plan for Month 9 (Cambridge IELTS 18–20 final sprint to 6.5+!).',
  ]
);
