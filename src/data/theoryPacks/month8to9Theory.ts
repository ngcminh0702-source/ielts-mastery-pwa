import { WeekSkillTheoryMap } from './month1Theory';

const sprintTheory = (weekNum: number, focus: string) => ({
  Grammar: {
    title: `Tuần ${weekNum} — Chiến thuật Độ chính xác Ngữ pháp (Band 6.5+ Proofreading)`,
    bilingualSummary: {
      en: `Focus (${focus}): In the final 2 months, stop chasing obscure grammar—eliminate avoidable slips (articles, plural -s, S–V agreement) and deploy 2 clean complex patterns per essay.`,
      vi: `Trọng tâm (${focus}): Giai đoạn nước rút không cần nhồi ngữ pháp hiếm; chỉ cần quét sạch lỗi vặt (a/an/the, số nhiều -s, chia thì) trong 4 phút cuối là GRA tự động ổn định 6.5–7.0.`,
    },
    examTraps: [
      'Viết xong không dành 3–4 phút đọc lại khiến mất 0.5 band oan vì lỗi chính tả & mạo từ.',
    ],
  },
  Listening: {
    title: `Tuần ${weekNum} — Thực chiến Listening 1.0x (Mục tiêu ≥ 28/40 = Band 6.5)`,
    bilingualSummary: {
      en: 'Play audio ONCE at 1.0x speed in Exam Mode. Use the 30-second previews to underline keywords and predict word types.',
      vi: 'Bật Chế độ Thi thật (nghe 1 lần duy nhất tốc độ 1.0x). Mục tiêu chốt an toàn: Part 1 (9/10) + Part 2 (7/10) + Part 3 (6/10) + Part 4 (6/10) = 28/40 (Band 6.5).',
    },
    examTraps: [
      'Chững lại ở 1 câu nghe hụt dẫn tới hiệu ứng domino mất cả 3–4 câu sau.',
    ],
  },
  Reading: {
    title: `Tuần ${weekNum} — Thực chiến Reading 60 phút (Công thức 15 – 20 – 25)`,
    bilingualSummary: {
      en: 'Stick strictly to 15 minutes for Passage 1, 20 minutes for Passage 2, and 25 minutes for Passage 3 so you never leave easy final questions blank.',
      vi: 'Bám chặt đồng hồ 15p – 20p – 25p. Câu nào quá 90 giây chưa ra → đánh dấu bỏ qua làm câu khác rồi quay lại sau, tuyệt đối không sa lầy.',
    },
  },
  Writing: {
    title: `Tuần ${weekNum} — Thực chiến Writing 60 phút (20p Task 1 + 40p Task 2)`,
    bilingualSummary: {
      en: 'Always secure Task 1 Overview + accurate comparisons (150+ words) and Task 2 clear thesis + 2 deep PEEL paragraphs (250+ words), then run AI sentence-by-sentence grading.',
      vi: 'Giữ kỷ luật thép: đúng phút 20 chuyển sang Task 2 (vì Task 2 chiếm 2/3 điểm). Viết xong bấm AI Giám khảo chấm từng câu và chép lỗi vào Error Log.',
    },
  },
  Speaking: {
    title: `Tuần ${weekNum} — Thực chiến Speaking 15 phút (Tự tin giao tiếp & Du học)`,
    bilingualSummary: {
      en: 'Speak aloud with clear energy and steady rhythm using A.R.E (Part 1), P.P.F (Part 2), and O.R.E.C (Part 3).',
      vi: 'Mở loa, bấm thu âm trọn 3 phần liên tiếp. Ưu tiên nói trôi chảy, rõ âm cuối và dùng trải nghiệm thật (ngành thực phẩm, công việc, kế hoạch du học) để câu trả lời tự nhiên nhất.',
    },
  },
});

export const MONTH_8_TO_9_THEORY: WeekSkillTheoryMap = {
  29: sprintTheory(29, 'Cambridge 15–17 Mock Foundation'),
  30: sprintTheory(30, 'Cambridge 15–17 Error Pattern Fix'),
  31: sprintTheory(31, 'Cambridge 18–19 Speed & Accuracy'),
  32: sprintTheory(32, 'Month 8 Checkpoint — All Skills ≥ 6.0'),
  33: sprintTheory(33, 'Cambridge IELTS 20 Tests 1 & 2'),
  34: sprintTheory(34, 'Cambridge IELTS 20 Tests 3 & 4 + Weakest-Skill Rescue'),
  35: sprintTheory(35, 'Official Cambridge Guide & Collins 3-Hour Stamina'),
  36: sprintTheory(36, 'Final Band 6.5+ Calibration & Exam-Day Playbook'),
};
