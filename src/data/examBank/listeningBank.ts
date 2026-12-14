import { ExamListeningLine, ExamPaper, ExamTier } from '../../types';

interface ListeningSeed {
  num: number;
  tier: ExamTier;
  partNumber: number;
  topic: string;
  title: string;
  sourceBook: string;
  lines: ExamListeningLine[];
  q1Prompt: string; q1Ans: string[]; q1Exp: string;
  q2Prompt: string; q2Ans: string[]; q2Exp: string;
  q3Prompt: string; q3Opts: string[]; q3Ans: string; q3Exp: string;
  q4Prompt: string; q4Opts: string[]; q4Ans: string; q4Exp: string;
  q5Prompt: string; q5Ans: string[]; q5Exp: string;
}

const SEEDS: ListeningSeed[] = [
  // TIER 1 (Đề 36–40: Part 1 Daily & Workplace Form Completion + Distractors)
  {
    num: 36, tier: 1, partNumber: 1, topic: 'Food Safety Workshop Booking', title: 'Registering for a Food Hygiene Certificate',
    sourceBook: 'Basic IELTS Listening (Tầng 1)',
    lines: [
      { speaker: 'Receptionist', voice: 'female', text: 'Good morning, Apex Training Centre. How can I help you?' },
      { speaker: 'Caller', voice: 'male', text: 'Hi, I would like to book the Level Two Food Hygiene workshop next month.' },
      { speaker: 'Receptionist', voice: 'female', text: 'Sure. The session was scheduled for Tuesday the 14th, oh sorry, we moved it to Thursday the 16th of May.' },
      { speaker: 'Caller', voice: 'male', text: 'Thursday the 16th works fine. What is the course fee?' },
      { speaker: 'Receptionist', voice: 'female', text: 'Standard registration is 85 pounds, but since your company is a partner, you pay 65 pounds including the printed manual.' },
      { speaker: 'Caller', voice: 'male', text: 'Great! Where is the seminar room located?' },
      { speaker: 'Receptionist', voice: 'female', text: 'Building B on Mercer Street, M E R C E R, right opposite the central station.' },
    ],
    q1Prompt: 'Workshop date: Thursday, _____ May. (NUMBER)', q1Ans: ['16', '16th'], q1Exp: 'Bẫy tự sửa ý: 14th → oh sorry, moved to 16th.',
    q2Prompt: 'Partner company fee: £_____ (NUMBER)', q2Ans: ['65'], q2Exp: 'Standard £85, nhưng công ty đối tác chỉ đóng £65.',
    q3Prompt: 'What is included in the fee?', q3Opts: ['Free lunch', 'Printed manual', 'Hotel room', 'Parking pass'], q3Ans: 'Printed manual', q3Exp: '"including the printed manual".',
    q4Prompt: 'Where is Building B located?', q4Opts: ['Next to the river', 'Opposite the central station', 'Inside the airport', 'Behind the library'], q4Ans: 'Opposite the central station', q4Exp: '"right opposite the central station".',
    q5Prompt: 'Street name: _____ Street. (ONE WORD)', q5Ans: ['Mercer', 'mercer'], q5Exp: 'Đánh vần M-E-R-C-E-R.',
  },
  {
    num: 37, tier: 1, partNumber: 1, topic: 'Student Accommodation', title: 'Booking a Room Near an Overseas University',
    sourceBook: 'Basic IELTS Listening (Tầng 1)',
    lines: [
      { speaker: 'Agent', voice: 'female', text: 'University Housing Office, Sarah speaking.' },
      { speaker: 'Student', voice: 'male', text: 'Hello, I am an incoming postgraduate student looking for a quiet studio near the science campus.' },
      { speaker: 'Agent', voice: 'female', text: 'We have a furnished room at Oakwood Hall for 190 pounds per week, utilities included.' },
      { speaker: 'Student', voice: 'male', text: 'Is there a refundable deposit?' },
      { speaker: 'Agent', voice: 'female', text: 'Yes, 400 pounds, payable by bank transfer before the 25th of August. Please avoid bringing electric heaters as they are prohibited.' },
      { speaker: 'Student', voice: 'male', text: 'Understood. How far is it from the main library?' },
      { speaker: 'Agent', voice: 'female', text: 'Just an eight-minute walk, or three minutes by bicycle.' },
    ],
    q1Prompt: 'Weekly rent (including utilities): £_____ (NUMBER)', q1Ans: ['190'], q1Exp: '190 pounds per week.',
    q2Prompt: 'Refundable deposit amount: £_____ (NUMBER)', q2Ans: ['400'], q2Exp: '400 pounds.',
    q3Prompt: 'Which item is NOT allowed in the room?', q3Opts: ['Bicycles', 'Electric heaters', 'Laptops', 'Kettles'], q3Ans: 'Electric heaters', q3Exp: '"electric heaters as they are prohibited".',
    q4Prompt: 'How long does it take to walk to the main library?', q4Opts: ['3 minutes', '8 minutes', '15 minutes', '25 minutes'], q4Ans: '8 minutes', q4Exp: '"eight-minute walk" (3 phút là đi xe đạp — bẫy!).',
    q5Prompt: 'Residence name: _____ Hall. (ONE WORD)', q5Ans: ['Oakwood', 'oakwood'], q5Exp: 'Oakwood Hall.',
  },
  {
    num: 38, tier: 1, partNumber: 1, topic: 'Delivery Complaint', title: 'Reporting a Delayed Cold-Chain Shipment',
    sourceBook: 'Basic IELTS Listening (Tầng 1)',
    lines: [
      { speaker: 'Support', voice: 'female', text: 'ColdExpress Logistics, how may I assist?' },
      { speaker: 'Manager', voice: 'male', text: 'Our morning dairy shipment, order code F D 4 8 2, arrived two hours late.' },
      { speaker: 'Support', voice: 'female', text: 'Let me check FD482. Ah, the driver faced roadworks on the ring road. Was the cargo temperature still safe?' },
      { speaker: 'Manager', voice: 'male', text: 'The thermometer read 3.5 degrees, which is fine, except three cartons of yogurt were crushed near the back door.' },
      { speaker: 'Support', voice: 'female', text: 'I apologize. We will dispatch a replacement van by 2:30 p.m. and issue a 15% credit on your monthly invoice.' },
    ],
    q1Prompt: 'Order code: _____ (LETTERS & NUMBERS)', q1Ans: ['FD482', 'fd482'], q1Exp: 'F-D-4-8-2.',
    q2Prompt: 'Number of damaged yogurt cartons: _____ (NUMBER)', q2Ans: ['3', 'three'], q2Exp: '"three cartons of yogurt were crushed".',
    q3Prompt: 'What caused the two-hour delay?', q3Opts: ['Broken cooling unit', 'Roadworks on the ring road', 'Wrong address', 'Heavy snow'], q3Ans: 'Roadworks on the ring road', q3Exp: '"faced roadworks on the ring road".',
    q4Prompt: 'How will ColdExpress compensate the client?', q4Opts: ['Full refund', 'Free truck rental', '15% credit on monthly invoice', 'Extra yogurt flavor'], q4Ans: '15% credit on monthly invoice', q4Exp: '"issue a 15% credit on your monthly invoice".',
    q5Prompt: 'Replacement van arrival time: _____ p.m. (TIME)', q5Ans: ['2:30', '2.30'], q5Exp: '2:30 p.m.',
  },
  {
    num: 39, tier: 1, partNumber: 1, topic: 'Gym Membership', title: 'Joining a Neighborhood Fitness Club',
    sourceBook: 'Basic IELTS Listening (Tầng 1)',
    lines: [
      { speaker: 'Staff', voice: 'male', text: 'Welcome to Harbour Fitness. Are you looking for an off-peak or full membership?' },
      { speaker: 'Client', voice: 'female', text: 'I work full-time, so I can only exercise after 6 p.m. on weekdays.' },
      { speaker: 'Staff', voice: 'male', text: 'Then you will need the full membership at 42 dollars a month. Off-peak ends at 4 p.m.' },
      { speaker: 'Client', voice: 'female', text: 'Does that include the swimming pool and sauna?' },
      { speaker: 'Staff', voice: 'male', text: 'The pool is included, yes, though personal coaching costs extra. Every new member gets one free fitness assessment on Saturday morning.' },
    ],
    q1Prompt: 'Monthly fee for full membership: $_____ (NUMBER)', q1Ans: ['42'], q1Exp: '42 dollars a month.',
    q2Prompt: 'Off-peak access ends at _____ p.m. (NUMBER)', q2Ans: ['4', '4:00'], q2Exp: '"Off-peak ends at 4 p.m.".',
    q3Prompt: 'Which facility costs extra?', q3Opts: ['Swimming pool', 'Personal coaching', 'Fitness assessment', 'Lockers'], q3Ans: 'Personal coaching', q3Exp: '"personal coaching costs extra".',
    q4Prompt: 'When is the free fitness assessment held?', q4Opts: ['Monday evening', 'Friday afternoon', 'Saturday morning', 'Sunday night'], q4Ans: 'Saturday morning', q4Exp: '"on Saturday morning".',
    q5Prompt: 'Client can work out on weekdays after _____ p.m. (NUMBER)', q5Ans: ['6', '6:00'], q5Exp: 'after 6 p.m.',
  },
  {
    num: 40, tier: 1, partNumber: 1, topic: 'English Course Inquiry', title: 'Enrolling in an Evening IELTS Prep Class',
    sourceBook: 'Basic IELTS Listening (Tầng 1)',
    lines: [
      { speaker: 'Advisor', voice: 'female', text: 'BrightPath Language Institute, how can I help?' },
      { speaker: 'Applicant', voice: 'male', text: 'I want to join the IELTS 6.5 evening track. How many students are in each class?' },
      { speaker: 'Advisor', voice: 'female', text: 'We cap each group at twelve learners so everyone gets individual Speaking feedback.' },
      { speaker: 'Applicant', voice: 'male', text: 'When do classes run?' },
      { speaker: 'Advisor', voice: 'female', text: 'Mondays and Wednesdays from 7:15 to 9:15 p.m., plus an optional mock test every Sunday morning in Room 304.' },
    ],
    q1Prompt: 'Maximum class size: _____ learners. (NUMBER)', q1Ans: ['12', 'twelve'], q1Exp: '"cap each group at twelve learners".',
    q2Prompt: 'Sunday mock test location: Room _____ (NUMBER)', q2Ans: ['304'], q2Exp: 'Room 304.',
    q3Prompt: 'Why is the class size limited?', q3Opts: ['Small classrooms', 'To give individual Speaking feedback', 'Shortage of textbooks', 'Parking limits'], q3Ans: 'To give individual Speaking feedback', q3Exp: '"so everyone gets individual Speaking feedback".',
    q4Prompt: 'Which evenings are classes held?', q4Opts: ['Tuesday & Thursday', 'Monday & Wednesday', 'Friday & Saturday', 'Wednesday & Friday'], q4Ans: 'Monday & Wednesday', q4Exp: '"Mondays and Wednesdays".',
    q5Prompt: 'Evening class start time: _____ p.m. (TIME)', q5Ans: ['7:15', '7.15'], q5Exp: '7:15 p.m.',
  },
  // TIER 2 (Đề 41–45: Part 2 Monologue, Tour & Workplace Induction — Collins 5.0–6.0)
  {
    num: 41, tier: 2, partNumber: 2, topic: 'Food Factory Tour', title: 'Safety Induction at a Dairy Processing Plant',
    sourceBook: 'Collins Listening for IELTS (Tầng 2)',
    lines: [
      { speaker: 'Guide', voice: 'male', text: 'Welcome everyone to Greenfield Dairy. Before entering the pasteurization hall, please remove all watches and rings and store them in the blue lockers beside reception.' },
      { speaker: 'Guide', voice: 'male', text: 'Everyone must wear a hairnet and white overshoes. Photography is permitted inside the visitor gallery upstairs, but strictly forbidden on the bottling floor.' },
      { speaker: 'Guide', voice: 'male', text: 'At 11:15 we will finish in the tasting lounge, where our chief food technologist will explain how we test milk fat content in under ninety seconds.' },
    ],
    q1Prompt: 'Visitors must store jewelry in the _____ lockers. (ONE WORD)', q1Ans: ['blue'], q1Exp: '"blue lockers beside reception".',
    q2Prompt: 'Milk fat testing takes under _____ seconds. (NUMBER)', q2Ans: ['90', 'ninety'], q2Exp: '"under ninety seconds".',
    q3Prompt: 'Where is photography allowed?', q3Opts: ['On the bottling floor', 'Inside the upstairs visitor gallery', 'In the locker room', 'Nowhere in the building'], q3Ans: 'Inside the upstairs visitor gallery', q3Exp: '"permitted inside the visitor gallery upstairs".',
    q4Prompt: 'Who will speak in the tasting lounge?', q4Opts: ['The factory driver', 'The chief food technologist', 'The marketing director', 'A local farmer'], q4Ans: 'The chief food technologist', q4Exp: '"our chief food technologist".',
    q5Prompt: 'Tour ends in the tasting lounge at _____ . (TIME)', q5Ans: ['11:15', '11.15'], q5Exp: '11:15.',
  },
  {
    num: 42, tier: 2, partNumber: 2, topic: 'Campus Orientation', title: 'Welcome Tour for International Postgraduates',
    sourceBook: 'Collins Listening for IELTS (Tầng 2)',
    lines: [
      { speaker: 'Coordinator', voice: 'female', text: 'Good morning, new postgraduates! First, please collect your student ID card from the West Wing before Friday, as you need it to enter the 24-hour study commons.' },
      { speaker: 'Coordinator', voice: 'female', text: 'Notice that the Engineering Library is under renovation until October, so all food-science journals have been temporarily relocated to Floor 3 of the Central Library.' },
      { speaker: 'Coordinator', voice: 'female', text: 'Finally, our Academic Writing Clinic offers free 30-minute consultations—just book online at least two days in advance.' },
    ],
    q1Prompt: 'Collect student ID cards from the _____ Wing. (ONE WORD)', q1Ans: ['West', 'west'], q1Exp: '"West Wing".',
    q2Prompt: 'Food-science journals are temporarily on Floor _____ of the Central Library. (NUMBER)', q2Ans: ['3', 'three'], q2Exp: '"Floor 3 of the Central Library".',
    q3Prompt: 'Why were the journals moved?', q3Opts: ['Flood damage', 'The Engineering Library is being renovated', 'Lack of students', 'New digital system'], q3Ans: 'The Engineering Library is being renovated', q3Exp: '"Engineering Library is under renovation until October".',
    q4Prompt: 'How far ahead should students book the Writing Clinic?', q4Opts: ['Same morning', 'At least two days ahead', 'One month ahead', 'No booking required'], q4Ans: 'At least two days ahead', q4Exp: '"at least two days in advance".',
    q5Prompt: 'Each free consultation lasts _____ minutes. (NUMBER)', q5Ans: ['30', 'thirty'], q5Exp: '30-minute consultations.',
  },
  {
    num: 43, tier: 2, partNumber: 2, topic: 'Organic Farmers Market', title: 'Radio Guide to the Riverside Weekend Market',
    sourceBook: 'Collins Listening for IELTS (Tầng 2)',
    lines: [
      { speaker: 'Host', voice: 'male', text: 'This Saturday marks the tenth anniversary of the Riverside Farmers Market. Over sixty local growers will set up stalls from 7 a.m. until 1 p.m.' },
      { speaker: 'Host', voice: 'male', text: 'Because parking along the riverbank fills up by 8:30, organizers run a free electric shuttle every ten minutes from the North Mall car park.' },
      { speaker: 'Host', voice: 'male', text: 'Do bring reusable cloth bags—single-use plastic bags were phased out two years ago, and visitors with their own containers get a 5% discount at the bakery zone.' },
    ],
    q1Prompt: 'Number of participating local growers: over _____ . (NUMBER)', q1Ans: ['60', 'sixty'], q1Exp: '"Over sixty local growers".',
    q2Prompt: 'Free shuttle departs every _____ minutes from North Mall. (NUMBER)', q2Ans: ['10', 'ten'], q2Exp: '"every ten minutes".',
    q3Prompt: 'How do shoppers receive a 5% discount at the bakery?', q3Opts: ['Arriving before 7 a.m.', 'Bringing their own containers', 'Paying by cash', 'Buying five loaves'], q3Ans: 'Bringing their own containers', q3Exp: '"visitors with their own containers get a 5% discount".',
    q4Prompt: 'Why is the electric shuttle recommended?', q4Opts: ['The road is closed', 'Riverbank parking fills up early by 8:30', 'Taxis are banned', 'It is faster than walking'], q4Ans: 'Riverbank parking fills up early by 8:30', q4Exp: '"parking along the riverbank fills up by 8:30".',
    q5Prompt: 'Market closes at _____ p.m. (NUMBER)', q5Ans: ['1', '1:00'], q5Exp: 'until 1 p.m.',
  },
  {
    num: 44, tier: 2, partNumber: 2, topic: 'Public Park Map', title: 'Changes to Botanical Gardens Visitor Map',
    sourceBook: 'Collins Listening for IELTS (Tầng 2)',
    lines: [
      { speaker: 'Ranger', voice: 'female', text: 'Welcome to the Botanical Gardens. As you enter through the South Gate, you will notice the old gift shop on your left has been converted into an interactive herb exhibition.' },
      { speaker: 'Ranger', voice: 'female', text: 'Walk straight past the central fountain to reach the Glasshouse, which houses rare tropical spice plants. To the right of the Glasshouse sits our brand-new eco-cafe overlooking the lily pond.' },
      { speaker: 'Ranger', voice: 'female', text: 'Guided spice walks depart from the fountain at 10 a.m. and 2 p.m. daily.' },
    ],
    q1Prompt: 'The former gift shop is now an interactive _____ exhibition. (ONE WORD)', q1Ans: ['herb'], q1Exp: '"interactive herb exhibition".',
    q2Prompt: 'Rare tropical _____ plants are kept inside the Glasshouse. (ONE WORD)', q2Ans: ['spice'], q2Exp: '"rare tropical spice plants".',
    q3Prompt: 'Where is the new eco-cafe located?', q3Opts: ['Left of the South Gate', 'Right of the Glasshouse overlooking the pond', 'Inside the fountain', 'Behind the car park'], q3Ans: 'Right of the Glasshouse overlooking the pond', q3Exp: '"To the right of the Glasshouse sits our brand-new eco-cafe".',
    q4Prompt: 'Where do guided spice walks begin?', q4Opts: ['South Gate', 'Central fountain', 'Eco-cafe', 'Herb exhibition'], q4Ans: 'Central fountain', q4Exp: '"depart from the fountain".',
    q5Prompt: 'Afternoon guided walk starts at _____ p.m. (NUMBER)', q5Ans: ['2', '2:00'], q5Exp: '2 p.m.',
  },
  {
    num: 45, tier: 2, partNumber: 2, topic: 'Employee Wellness Program', title: 'Company Health & Commuter Benefit Briefing',
    sourceBook: 'Collins Listening for IELTS (Tầng 2)',
    lines: [
      { speaker: 'HR Lead', voice: 'male', text: 'Starting next quarter, our company is expanding the staff wellness benefit. Every full-time employee can claim up to 300 dollars annually for gym classes, ergonomic chairs, or eye checkups.' },
      { speaker: 'HR Lead', voice: 'male', text: 'In addition, our cafeteria is introducing a low-sodium lunch menu designed by a registered dietitian, subsidized by 40% for all staff.' },
      { speaker: 'HR Lead', voice: 'male', text: 'Receipts must be uploaded to the HR portal within thirty days of purchase.' },
    ],
    q1Prompt: 'Annual wellness allowance per employee: $_____ (NUMBER)', q1Ans: ['300'], q1Exp: '300 dollars annually.',
    q2Prompt: 'Low-sodium cafeteria meals are subsidized by _____ percent. (NUMBER)', q2Ans: ['40', '40%'], q2Exp: '"subsidized by 40%".',
    q3Prompt: 'Who designed the new cafeteria menu?', q3Opts: ['The HR team', 'A registered dietitian', 'A celebrity chef', 'Local interns'], q3Ans: 'A registered dietitian', q3Exp: '"designed by a registered dietitian".',
    q4Prompt: 'How should staff submit reimbursement receipts?', q4Opts: ['Paper folder', 'Upload to the HR portal within 30 days', 'Email the CEO', 'Hand to security'], q4Ans: 'Upload to the HR portal within 30 days', q4Exp: '"uploaded to the HR portal within thirty days".',
    q5Prompt: 'Receipt submission deadline: within _____ days. (NUMBER)', q5Ans: ['30', 'thirty'], q5Exp: 'thirty days.',
  },
  // TIER 3 (Đề 46–50: Part 3 Academic Discussion — Official Cambridge Guide 6.0–6.5)
  {
    num: 46, tier: 3, partNumber: 3, topic: 'Packaging Research Project', title: 'Students Planning a Biodegradable Film Study',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    lines: [
      { speaker: 'Minh', voice: 'male', text: 'Anna, our food-packaging paper is due in three weeks. Should we test seaweed film against both plastic wrap and wax paper?' },
      { speaker: 'Anna', voice: 'female', text: 'Testing three materials would stretch our lab budget too thin. Let’s compare seaweed film strictly against standard polyethylene wrap so our moisture data is statistically solid.' },
      { speaker: 'Minh', voice: 'male', text: 'Good point. I thought we could run the humidity chamber for forty-eight hours, though Dr. Patel recommended seventy-two hours to capture mold onset.' },
      { speaker: 'Anna', voice: 'female', text: 'Let’s follow Dr. Patel’s advice—seventy-two hours gives cleaner curves. I will handle the tensile strength measurements while you tabulate the weight-loss figures.' },
    ],
    q1Prompt: 'Final agreed chamber test duration: _____ hours. (NUMBER)', q1Ans: ['72', 'seventy-two'], q1Exp: 'Bẫy: Minh đề xuất 48h, cuối cùng chốt 72h theo Dr. Patel.',
    q2Prompt: 'Paper submission deadline: in _____ weeks. (NUMBER/WORD)', q2Ans: ['3', 'three'], q2Exp: '"due in three weeks".',
    q3Prompt: 'Why do they drop wax paper from the experiment?', q3Opts: ['It is unavailable', 'Testing three materials exceeds their lab budget', 'Dr. Patel forbade it', 'It melts in water'], q3Ans: 'Testing three materials exceeds their lab budget', q3Exp: '"stretch our lab budget too thin".',
    q4Prompt: 'What is Minh responsible for measuring?', q4Opts: ['Tensile strength', 'Weight-loss figures', 'Plastic pricing', 'Slide design'], q4Ans: 'Weight-loss figures', q4Exp: '"while you tabulate the weight-loss figures".',
    q5Prompt: 'They compare seaweed film against standard _____ wrap. (ONE WORD)', q5Ans: ['polyethylene'], q5Exp: '"standard polyethylene wrap".',
  },
  {
    num: 47, tier: 3, partNumber: 3, topic: 'Consumer Survey Critique', title: 'Tutorial Feedback on a Sugar-Tax Survey',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    lines: [
      { speaker: 'Tutor', voice: 'female', text: 'David, your draft survey on sugary-drink taxes has a strong literature review, but your sample of forty university classmates is too narrow.' },
      { speaker: 'David', voice: 'male', text: 'I worried about that. Should I survey supermarket shoppers of all ages instead?' },
      { speaker: 'Tutor', voice: 'female', text: 'Yes—aim for at least one hundred and fifty respondents across three income brackets. Also, question six is leading because it calls the tax "unfair"; reword it neutrally.' },
      { speaker: 'David', voice: 'male', text: 'Got it. I will pilot the revised questionnaire with ten people before rolling it out.' },
    ],
    q1Prompt: 'Target minimum sample size: _____ respondents. (NUMBER)', q1Ans: ['150'], q1Exp: '"at least one hundred and fifty respondents".',
    q2Prompt: 'Number of people for the pilot test: _____ . (NUMBER)', q2Ans: ['10', 'ten'], q2Exp: '"pilot... with ten people".',
    q3Prompt: 'What is the main flaw in Question 6?', q3Opts: ['It is too long', 'It uses biased/leading wording ("unfair")', 'It lacks numbers', 'It is in the wrong font'], q3Ans: 'It uses biased/leading wording ("unfair")', q3Exp: '"question six is leading because it calls the tax unfair".',
    q4Prompt: 'Which part of David’s draft did the tutor praise?', q4Opts: ['Sample size', 'Literature review', 'Pie charts', 'Interview audio'], q4Ans: 'Literature review', q4Exp: '"strong literature review".',
    q5Prompt: 'Respondents should span three _____ brackets. (ONE WORD)', q5Ans: ['income'], q5Exp: '"three income brackets".',
  },
  {
    num: 48, tier: 3, partNumber: 3, topic: 'Internship Presentation', title: 'Preparing a Food Quality Audit Presentation',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    lines: [
      { speaker: 'Liam', voice: 'male', text: 'We only have twelve minutes for our HACCP audit presentation, so we must cut the twenty-five slides down to ten.' },
      { speaker: 'Mei', voice: 'female', text: 'Agreed. Let’s drop the detailed history of our host company and focus directly on the two critical control points where cooling delays happened.' },
      { speaker: 'Liam', voice: 'male', text: 'And instead of reading paragraphs off the screen, let’s display one clean temperature-curve graph and speak from note cards.' },
      { speaker: 'Mei', voice: 'female', text: 'Perfect—that leaves three full minutes for Q&A at the end.' },
    ],
    q1Prompt: 'Target reduced slide count: _____ slides. (NUMBER)', q1Ans: ['10', 'ten'], q1Exp: '"cut twenty-five slides down to ten".',
    q2Prompt: 'Time reserved for Q&A: _____ minutes. (NUMBER/WORD)', q2Ans: ['3', 'three'], q2Exp: '"leaves three full minutes for Q&A".',
    q3Prompt: 'Which section do they agree to remove?', q3Opts: ['Temperature graph', 'Detailed company history', 'Critical control points', 'Q&A session'], q3Ans: 'Detailed company history', q3Exp: '"drop the detailed history of our host company".',
    q4Prompt: 'How do they plan to deliver the talk naturally?', q4Opts: ['Read full paragraphs from slides', 'Speak from note cards with one clear graph', 'Play a 10-minute video', 'Skip visual aids'], q4Ans: 'Speak from note cards with one clear graph', q4Exp: '"display one clean temperature-curve graph and speak from note cards".',
    q5Prompt: 'Total presentation duration: _____ minutes. (NUMBER)', q5Ans: ['12', 'twelve'], q5Exp: 'twelve minutes.',
  },
  {
    num: 49, tier: 3, partNumber: 3, topic: 'Dissertation Topic', title: 'Choosing Between Two Master’s Research Topics',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    lines: [
      { speaker: 'Supervisor', voice: 'male', text: 'Between cold-pressed juice shelf life and consumer trust in QR food labels, which topic gives you easier access to primary data?' },
      { speaker: 'Linh', voice: 'female', text: 'Honestly, running microbiology lab tests on juice takes six months and expensive reagents, whereas I already have contacts at three supermarkets for QR label interviews.' },
      { speaker: 'Supervisor', voice: 'male', text: 'Then QR traceability is the smarter choice. Narrow it down to fresh seafood exports so your scope stays manageable within one semester.' },
    ],
    q1Prompt: 'Number of supermarkets where Linh has contacts: _____ . (NUMBER)', q1Ans: ['3', 'three'], q1Exp: '"three supermarkets".',
    q2Prompt: 'Juice lab testing would take _____ months. (NUMBER)', q2Ans: ['6', 'six'], q2Exp: '"takes six months".',
    q3Prompt: 'Why does the supervisor recommend QR traceability?', q3Opts: ['It requires no writing', 'Faster access to primary data and lower cost', 'Lab equipment is broken', 'Seafood is banned'], q3Ans: 'Faster access to primary data and lower cost', q3Exp: 'Linh đã có sẵn mối siêu thị, tránh tốn 6 tháng & hóa chất đắt.',
    q4Prompt: 'How will Linh narrow the dissertation scope?', q4Opts: ['Focus specifically on fresh seafood exports', 'Survey 10 countries', 'Cover all beverages', 'Study only history'], q4Ans: 'Focus specifically on fresh seafood exports', q4Exp: '"Narrow it down to fresh seafood exports".',
    q5Prompt: 'Research must be completed within one _____ . (ONE WORD)', q5Ans: ['semester'], q5Exp: '"within one semester".',
  },
  {
    num: 50, tier: 3, partNumber: 3, topic: 'Lab Safety Review', title: 'Reviewing Errors in a Sensory Tasting Panel',
    sourceBook: 'Official Cambridge Guide (Tầng 3)',
    lines: [
      { speaker: 'Student A', voice: 'female', text: 'Our blind coffee tasting had noisy scores because panelists could see the darker color of Sample B under bright white lights.' },
      { speaker: 'Student B', voice: 'male', text: 'Right—sensory labs normally use red lighting to mask color differences! Also, we forgot to provide plain crackers and water between cups to cleanse the palate.' },
      { speaker: 'Student A', voice: 'female', text: 'Let’s rerun the panel next Tuesday with thirty volunteers, randomized three-digit codes, and red booth lamps.' },
    ],
    q1Prompt: 'Number of volunteers for the rerun panel: _____ . (NUMBER)', q1Ans: ['30', 'thirty'], q1Exp: '"thirty volunteers".',
    q2Prompt: 'Samples will be labeled with randomized _____ -digit codes. (NUMBER/WORD)', q2Ans: ['3', 'three'], q2Exp: '"three-digit codes".',
    q3Prompt: 'Why do sensory labs use red lighting?', q3Opts: ['To save electricity', 'To hide visual color differences between samples', 'To keep coffee warm', 'To relax volunteers'], q3Ans: 'To hide visual color differences between samples', q3Exp: '"use red lighting to mask color differences".',
    q4Prompt: 'What was missing between tasting cups in the first trial?', q4Opts: ['Sugar packets', 'Plain crackers and water to cleanse the palate', 'Spoons', 'Score sheets'], q4Ans: 'Plain crackers and water to cleanse the palate', q4Exp: '"forgot to provide plain crackers and water".',
    q5Prompt: 'The rerun panel is scheduled for next _____ . (ONE WORD)', q5Ans: ['Tuesday', 'tuesday'], q5Exp: 'next Tuesday.',
  },
  // TIER 4 (Đề 51–55: Part 4 Academic Lecture — Cambridge 18–20 Style 6.5+)
  {
    num: 51, tier: 4, partNumber: 4, topic: 'Food History & Refrigeration', title: 'Lecture: How Mechanical Refrigeration Reshaped Cities',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    lines: [
      { speaker: 'Lecturer', voice: 'male', text: 'In today’s lecture, we trace how mechanical refrigeration transformed urban diets. Prior to the 1880s, cities depended on seasonal ice harvested from frozen lakes, which melted rapidly in transit.' },
      { speaker: 'Lecturer', voice: 'male', text: 'Turning now to global trade, refrigerated steamships enabled beef and butter from New Zealand and Argentina to reach London markets fresh, cutting urban meat prices by nearly 40%.' },
      { speaker: 'Lecturer', voice: 'male', text: 'However, an unintended consequence was the rapid decline of regional preservation crafts—such as salting and smoking—as year-round chilled produce became normalized.' },
    ],
    q1Prompt: 'Before the 1880s, cities relied on ice cut from frozen _____ . (ONE WORD)', q1Ans: ['lakes'], q1Exp: '"frozen lakes".',
    q2Prompt: 'Refrigerated ships lowered London meat prices by almost _____ percent. (NUMBER)', q2Ans: ['40', '40%'], q2Exp: '"nearly 40%".',
    q3Prompt: 'What unintended cultural effect did refrigeration cause?', q3Opts: ['Higher salt prices', 'Decline of traditional salting and smoking crafts', 'Shortage of ships', 'Closure of farms'], q3Ans: 'Decline of traditional salting and smoking crafts', q3Exp: '"rapid decline of regional preservation crafts—such as salting and smoking".',
    q4Prompt: 'Which two exporting countries are cited as examples?', q4Opts: ['Canada and Spain', 'New Zealand and Argentina', 'India and Japan', 'France and Brazil'], q4Ans: 'New Zealand and Argentina', q4Exp: '"New Zealand and Argentina".',
    q5Prompt: 'Mechanical refrigeration expanded globally after the _____ . (DECADE)', q5Ans: ['1880s'], q5Exp: 'Prior to the 1880s.',
  },
  {
    num: 52, tier: 4, partNumber: 4, topic: 'Agricultural Robotics', title: 'Lecture: Soft Robotics for Delicate Fruit Harvesting',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    lines: [
      { speaker: 'Lecturer', voice: 'female', text: 'While grain harvesters have been mechanized for over a century, picking soft fruit like strawberries and tomatoes remained stubbornly manual because rigid metal claws easily bruise delicate skin.' },
      { speaker: 'Lecturer', voice: 'female', text: 'Recent breakthroughs use pneumatic silicone grippers paired with stereo vision cameras. Each soft finger wraps gently around a ripe berry, adjusting grip pressure in real time.' },
      { speaker: 'Lecturer', voice: 'female', text: 'Currently, field robots harvest at roughly 70% the speed of experienced human pickers, yet their ability to work continuously at night under LED arrays makes them increasingly viable.' },
    ],
    q1Prompt: 'Rigid metal claws were unsuitable because they easily _____ soft fruit. (ONE WORD)', q1Ans: ['bruise'], q1Exp: '"easily bruise delicate skin".',
    q2Prompt: 'Modern soft grippers are made from pneumatic _____ . (ONE WORD)', q2Ans: ['silicone'], q2Exp: '"pneumatic silicone grippers".',
    q3Prompt: 'How fast do current fruit-picking robots work compared with skilled humans?', q3Opts: ['Twice as fast', 'Roughly 70% as fast', '10% as fast', 'Exactly the same speed'], q3Ans: 'Roughly 70% as fast', q3Exp: '"roughly 70% the speed of experienced human pickers".',
    q4Prompt: 'What operational advantage offsets their slower speed?', q4Opts: ['Zero electricity use', 'Ability to operate continuously at night', 'No maintenance needed', 'Ability to plant seeds'], q4Ans: 'Ability to operate continuously at night', q4Exp: '"work continuously at night under LED arrays".',
    q5Prompt: 'Robots detect ripe fruit using stereo _____ cameras. (ONE WORD)', q5Ans: ['vision'], q5Exp: '"stereo vision cameras".',
  },
  {
    num: 53, tier: 4, partNumber: 4, topic: 'Behavioral Sleep Science', title: 'Lecture: Chronotypes and Cognitive Performance',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    lines: [
      { speaker: 'Lecturer', voice: 'male', text: 'Today we examine human chronotypes—the biological tendency to feel most alert in the morning or evening. Roughly 25% of adults are strong morning types, 25% are evening types, and the remaining half fall in between.' },
      { speaker: 'Lecturer', voice: 'male', text: 'Crucially, analytical problem-solving peaks during your optimal circadian window, whereas creative brainstorming often improves slightly during off-peak hours when mental inhibition relaxes.' },
      { speaker: 'Lecturer', voice: 'male', text: 'Forward-thinking firms therefore schedule complex auditing tasks in core alignment hours rather than forcing identical 7 a.m. start times on every worker.' },
    ],
    q1Prompt: 'Proportion of adults who are strong evening types: roughly _____ percent. (NUMBER)', q1Ans: ['25', '25%'], q1Exp: '"25% are evening types".',
    q2Prompt: 'Analytical problem-solving peaks during one’s optimal _____ window. (ONE WORD)', q2Ans: ['circadian'], q2Exp: '"optimal circadian window".',
    q3Prompt: 'When does creative brainstorming sometimes improve?', q3Opts: ['Only at 5 a.m.', 'During off-peak hours when inhibition relaxes', 'After skipping sleep', 'Never'], q3Ans: 'During off-peak hours when inhibition relaxes', q3Exp: '"during off-peak hours when mental inhibition relaxes".',
    q4Prompt: 'What workplace policy does the lecturer highlight?', q4Opts: ['Mandatory 7 a.m. starts', 'Scheduling analytical work in aligned hours rather than rigid early starts', 'Banning night shifts', 'Eliminating breaks'], q4Ans: 'Scheduling analytical work in aligned hours rather than rigid early starts', q4Exp: '"schedule complex auditing tasks in core alignment hours".',
    q5Prompt: 'About _____ of adults fall between morning and evening extremes. (ONE WORD)', q5Ans: ['half', '50%'], q5Exp: '"the remaining half".',
  },
  {
    num: 54, tier: 4, partNumber: 4, topic: 'Marine Microplastics', title: 'Lecture: Filtering Microplastics in Coastal Waters',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    lines: [
      { speaker: 'Lecturer', voice: 'female', text: 'Microplastics—fragments smaller than five millimeters—enter coastal waters primarily through synthetic textile washing and tire wear rather than solely from discarded bottles.' },
      { speaker: 'Lecturer', voice: 'female', text: 'Moving on to mitigation, researchers discovered that installing simple mesh filters inside domestic washing machines captures up to 78% of shed polyester fibers before they reach sewage plants.' },
      { speaker: 'Lecturer', voice: 'female', text: 'At the municipal level, sand-biochar filtration beds show promising capture rates, though routine backwashing is needed to prevent clogging.' },
    ],
    q1Prompt: 'Microplastics are defined as plastic pieces smaller than _____ millimeters. (NUMBER)', q1Ans: ['5', 'five'], q1Exp: '"smaller than five millimeters".',
    q2Prompt: 'Washing-machine mesh filters trap up to _____ percent of polyester fibers. (NUMBER)', q2Ans: ['78', '78%'], q2Exp: '"up to 78%".',
    q3Prompt: 'Which two major sources of microplastics are emphasized?', q3Opts: ['Glass jars and paper', 'Synthetic textile washing and tire wear', 'Fishing nets only', 'Wood dust'], q3Ans: 'Synthetic textile washing and tire wear', q3Exp: '"synthetic textile washing and tire wear".',
    q4Prompt: 'What maintenance step do sand-biochar beds require?', q4Opts: ['Chemical bleaching', 'Routine backwashing to prevent clogging', 'Freezing overnight', 'Monthly replacement'], q4Ans: 'Routine backwashing to prevent clogging', q4Exp: '"routine backwashing is needed to prevent clogging".',
    q5Prompt: 'Municipal systems use sand-_____ filtration beds. (ONE WORD)', q5Ans: ['biochar'], q5Exp: '"sand-biochar".',
  },
  {
    num: 55, tier: 4, partNumber: 4, topic: 'Second-Language Listening', title: 'Lecture: Why Connected Speech Makes Native Audio Sound Fast',
    sourceBook: 'Cambridge IELTS 18–20 Style (Tầng 4)',
    lines: [
      { speaker: 'Lecturer', voice: 'male', text: 'Many intermediate English learners complain that native speakers talk too fast, yet acoustic measurements show English is not spoken faster in syllables per second than many other languages.' },
      { speaker: 'Lecturer', voice: 'male', text: 'The real obstacle is connected speech: speakers link final consonants to following vowels, drop weak "t" and "d" sounds, and compress unstressed function words like "to" and "for" into brief schwa vowels.' },
      { speaker: 'Lecturer', voice: 'male', text: 'Consequently, decoding short audio clips via dictation and shadowing aloud—even for ten minutes daily—retrains the auditory cortex far faster than passive background listening.' },
    ],
    q1Prompt: 'Unstressed function words are compressed into brief _____ vowels. (ONE WORD)', q1Ans: ['schwa'], q1Exp: '"brief schwa vowels".',
    q2Prompt: 'Daily dictation and shadowing for _____ minutes retrains listening rapidly. (NUMBER)', q2Ans: ['10', 'ten'], q2Exp: '"ten minutes daily".',
    q3Prompt: 'What is the TRUE main reason native English sounds difficult to intermediate learners?', q3Opts: ['Higher syllable speed than all languages', 'Connected speech linking, sound drops, and weak vowels', 'Louder volume', 'Longer sentences only'], q3Ans: 'Connected speech linking, sound drops, and weak vowels', q3Exp: '"The real obstacle is connected speech...".',
    q4Prompt: 'Which practice method outperforms passive background listening?', q4Opts: ['Reading silently only', 'Short dictation and shadowing aloud', 'Memorizing spelling lists', 'Turning off audio'], q4Ans: 'Short dictation and shadowing aloud', q4Exp: '"decoding short audio clips via dictation and shadowing aloud".',
    q5Prompt: 'Speakers often link final consonants to following _____ . (ONE WORD)', q5Ans: ['vowels'], q5Exp: '"link final consonants to following vowels".',
  },
];

export const LISTENING_BANK_PAPERS: ExamPaper[] = SEEDS.map((s) => ({
  id: `bank-l-${String(s.num).padStart(2, '0')}`,
  title: `Đề ${String(s.num).padStart(2, '0')} — Listening Part ${s.partNumber}: ${s.title}`,
  tier: s.tier,
  bandRange: s.tier === 1 ? 'B1 → 5.0' : s.tier === 2 ? '5.0 → 5.5' : s.tier === 3 ? '6.0 → 6.5' : '6.5+ Cam 20',
  sourceBook: s.sourceBook,
  description: `Listening Part ${s.partNumber} (${s.topic}) — Hỗ trợ gắn file MP3 thật, Shadowing & giải thích bẫy Distractor.`,
  listening: [
    {
      partNumber: s.partNumber,
      title: `Part ${s.partNumber}: ${s.title}`,
      instruction: 'Nghe kỹ (có thể gắn MP3 thật từ máy hoặc dùng tốc độ 0.85x → 1.0x) và điền/chọn đáp án chính xác.',
      lines: s.lines,
      questions: [
        { id: `l${s.num}-q1`, number: 1, questionType: 'Form/Note Completion', prompt: s.q1Prompt, correctAnswer: s.q1Ans, explanation: s.q1Exp },
        { id: `l${s.num}-q2`, number: 2, questionType: 'Form/Note Completion', prompt: s.q2Prompt, correctAnswer: s.q2Ans, explanation: s.q2Exp },
        { id: `l${s.num}-q3`, number: 3, questionType: 'Multiple Choice', prompt: s.q3Prompt, options: s.q3Opts, correctAnswer: s.q3Ans, explanation: s.q3Exp },
        { id: `l${s.num}-q4`, number: 4, questionType: 'Multiple Choice', prompt: s.q4Prompt, options: s.q4Opts, correctAnswer: s.q4Ans, explanation: s.q4Exp },
        { id: `l${s.num}-q5`, number: 5, questionType: 'Form/Note Completion', prompt: s.q5Prompt, correctAnswer: s.q5Ans, explanation: s.q5Exp },
      ],
    },
  ],
}));
