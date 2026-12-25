/** Sách và nguồn học thêm theo giai đoạn. Chỉ có tên và link: nội dung sách nằm trên máy, không đưa vào web. */
export interface StudyResource {
  title: string;
  /** Dùng để làm gì, dùng thế nào. */
  use: string;
  /** Tên trong danh sách tài liệu Drive, để gắn link mở sách. */
  drive?: string;
  /** Trang miễn phí. */
  url?: string;
  /** Có gói chạy thẳng trong web thì dẫn tới đó. */
  tab?: 'listen' | 'exam';
}
export interface StudyStage { from: number; to: number; title: string; books: StudyResource[]; free: StudyResource[] }

export const STUDY_STAGES: StudyStage[] = [
  {
    from: 1, to: 8, title: 'Back to basics',
    books: [
      { title: 'Essential Grammar in Use', use: 'Read the unit that matches your lesson here and do the exercises. You do not need to read the whole book.', drive: 'essential grammar in use' },
      { title: 'Basic IELTS Listening', use: 'Your main listening book now. Import its packs in Listening and do one part a day.', drive: 'basic-ielts-listening.pdf', tab: 'listen' },
    ],
    free: [
      { title: 'ELLLO', use: 'More listening if you have time. Today already links the right lesson for each week.', url: 'https://elllo.org/book/A1/index.html' },
      { title: 'Oxford 3000', use: 'Check if a word is worth learning. If it is on the list, learn it.', url: 'https://www.oxfordlearnersdictionaries.com/wordlists/oxford3000-5000' },
    ],
  },
  {
    from: 9, to: 20, title: 'Speed up',
    books: [
      { title: 'Complete IELTS 5.0–6.5', use: 'Your main course book. One unit a week, one question type at a time.', drive: 'complete ielts' },
      { title: 'Collins Listening for IELTS', use: 'Listening question types, after Basic IELTS Listening.', drive: 'listening_for_ielts' },
      { title: 'Collins Reading for IELTS', use: 'Reading question types.', drive: 'reading_for_ielts' },
      { title: 'Collins Vocabulary for IELTS', use: 'Words by topic. Add new ones in Vocabulary.', drive: 'collins_vocabulary' },
      { title: 'Cambridge IELTS 11 to 14', use: 'Start in week 17, on test days. Import the test packs once and do them here.', tab: 'exam' },
    ],
    free: [
      { title: 'BBC 6 Minute English', use: 'Listen once without the script, then again with it.', url: 'https://www.bbc.co.uk/learningenglish/features/6-minute-english' },
    ],
  },
  {
    from: 21, to: 32, title: 'Real tests',
    books: [
      { title: 'Cambridge IELTS 15 to 19', use: 'The app picks the next part on test days. Cam 19 is saved for mock tests.', tab: 'exam' },
      { title: 'Collins Writing for IELTS', use: 'Learn to build an essay step by step.', drive: 'writing_for_ielts' },
      { title: 'Collins Speaking for IELTS', use: 'Practise longer answers. Audio is included.', drive: 'speaking_ielts.pdf' },
      { title: 'Task 2 ideas by Simon', use: 'Ideas in simple English. Write 2 essays a week.', drive: 'idea for writing' },
    ],
    free: [
      { title: 'IELTS Liz', use: 'Tips for each question type, with Writing and Speaking samples.', url: 'https://ieltsliz.com/' },
      { title: 'IELTS Simon', use: 'High band samples in simple sentences.', url: 'https://ielts-simon.com/' },
    ],
  },
  {
    from: 33, to: 36, title: 'Final push',
    books: [
      { title: 'Cambridge IELTS 20', use: 'Saved for the end. Do full tests with a timer. Reading is in the test pack. Use the book and audio for Listening.', drive: 'cam 20 reading', tab: 'exam' },
    ],
    free: [
      { title: 'Sample tests on ielts.org', use: 'Do one to get used to the screen before test day.', url: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions' },
    ],
  },
];
export const stageOfWeek = (week: number): StudyStage => STUDY_STAGES.find((s) => week <= s.to) ?? STUDY_STAGES[STUDY_STAGES.length - 1];
