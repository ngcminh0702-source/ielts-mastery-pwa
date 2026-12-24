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
    from: 1, to: 8, title: 'Lấy lại gốc',
    books: [
      { title: 'Essential Grammar in Use', use: 'Đọc đúng bài ngữ pháp trùng với bài trong web, làm trang bài tập bên phải. Không cần học từ đầu tới cuối.', drive: 'essential grammar in use' },
      { title: 'Basic IELTS Listening', use: 'Sách nghe chính của giai đoạn này. Nhập gói vào Luyện nghe, mỗi ngày một đoạn.', drive: 'basic-ielts-listening.pdf', tab: 'listen' },
    ],
    free: [
      { title: 'ELLLO', use: 'Nghe người thật nói chuyện, có lời thoại. Bắt đầu từ trình độ thấp nhất.', url: 'https://elllo.org/' },
      { title: 'British Council LearnEnglish', use: 'Bài nghe chia theo trình độ, chọn A2 rồi lên B1.', url: 'https://learnenglish.britishcouncil.org/free-resources/listening' },
      { title: 'Oxford 3000', use: 'Tra xem một từ có đáng học không. Có trong danh sách thì học, không có thì bỏ qua.', url: 'https://www.oxfordlearnersdictionaries.com/wordlists/oxford3000-5000' },
    ],
  },
  {
    from: 9, to: 20, title: 'Tăng tốc',
    books: [
      { title: 'Complete IELTS 5.0–6.5', use: 'Giáo trình chính. Mỗi tuần một unit, học cách làm từng dạng câu.', drive: 'complete ielts' },
      { title: 'Collins Listening for IELTS', use: 'Luyện từng dạng bài nghe, sau khi xong Basic IELTS Listening.', drive: 'listening_for_ielts' },
      { title: 'Collins Reading for IELTS', use: 'Luyện từng dạng bài đọc.', drive: 'reading_for_ielts' },
      { title: 'Collins Vocabulary for IELTS', use: 'Từ theo chủ đề, gặp từ lạ thì thêm vào Từ vựng.', drive: 'collins_vocabulary' },
      { title: 'Cambridge IELTS 11 đến 14', use: 'Từ tuần 17 mới làm, đúng ngày làm đề. Cam 11 có gói chạy trong web, Cam 12 đến 14 làm bằng sách rồi ghi điểm vào Thi thử.', tab: 'exam' },
    ],
    free: [
      { title: 'BBC 6 Minute English', use: 'Nghe một lượt không nhìn chữ, rồi nghe lại kèm lời thoại.', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english' },
    ],
  },
  {
    from: 21, to: 32, title: 'Vào đề',
    books: [
      { title: 'Cambridge IELTS 15 đến 19', use: 'Mỗi ngày làm đề chọn một phần Nghe hoặc Đọc. Cam 17 có gói chạy trong web, còn lại làm bằng sách rồi ghi điểm.', tab: 'exam' },
      { title: 'Collins Writing for IELTS', use: 'Học cách dựng bài viết từng bước.', drive: 'writing_for_ielts' },
      { title: 'Collins Speaking for IELTS', use: 'Tập trả lời dài hơn, có audio kèm sách.', drive: 'speaking_ielts.pdf' },
      { title: 'Ý tưởng Task 2 của Simon', use: 'Lấy ý và cách diễn đạt gọn. Mỗi tuần viết 2 bài.', drive: 'idea for writing' },
    ],
    free: [
      { title: 'IELTS Liz', use: 'Mẹo từng dạng câu và bài mẫu Viết, Nói.', url: 'https://ieltsliz.com/' },
      { title: 'IELTS Simon', use: 'Bài mẫu band cao, câu đơn giản, dễ học theo.', url: 'https://ielts-simon.com/' },
    ],
  },
  {
    from: 33, to: 36, title: 'Nước rút',
    books: [
      { title: 'Cambridge IELTS 20', use: 'Để dành tới giờ mới làm, làm cả đề và bấm giờ như thi thật. Phần Đọc có gói trong web, phần Nghe làm bằng sách và audio.', drive: 'cam 20 reading', tab: 'exam' },
    ],
    free: [
      { title: 'Đề thử của British Council', use: 'Làm một đề đủ để quen giao diện trước ngày thi.', url: 'https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests' },
    ],
  },
];
export const stageOfWeek = (week: number): StudyStage => STUDY_STAGES.find((s) => week <= s.to) ?? STUDY_STAGES[STUDY_STAGES.length - 1];
