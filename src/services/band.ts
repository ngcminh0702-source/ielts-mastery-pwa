/** Quy đổi số câu đúng sang band Academic xấp xỉ. Đề ngắn hơn 40 câu thì quy theo tỉ lệ. */
const SCALE: Record<'Listening' | 'Reading', [number, number][]> = {
  Listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [6, 3.5], [4, 3]],
  Reading: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [6, 3.5], [4, 3]],
};

export function estimateIeltsBand(correct: number, total: number, skill: 'Listening' | 'Reading'): number {
  if (total <= 0) return 0;
  const scaled = total === 40 ? correct : Math.round((correct / total) * 40);
  return SCALE[skill].find(([min]) => scaled >= min)?.[1] ?? 2.5;
}

interface Scored { skill: string; correctCount?: number; totalCount?: number; estimatedBand: number }
const roundHalf = (n: number) => Math.round(n * 2) / 2;

/**
 * Band của một kỹ năng từ các lần thi, mới nhất đứng đầu.
 * Nghe và Đọc: gộp các bài gần nhất cho tới khi đủ 40 câu, để một bài 10 câu không kéo lệch cả con số.
 */
export function recentBand(attempts: Scored[], skill: 'Listening' | 'Reading' | 'Writing' | 'Speaking'): number | null {
  const mine = attempts.filter((a) => a.skill === skill);
  if (!mine.length) return null;
  if (skill === 'Listening' || skill === 'Reading') {
    let right = 0;
    let total = 0;
    for (const a of mine) {
      if (!a.totalCount) continue;
      right += a.correctCount ?? 0;
      total += a.totalCount;
      if (total >= 40) break;
    }
    if (total) return estimateIeltsBand(right, total, skill);
  }
  const last = mine.slice(0, 3);
  return roundHalf(last.reduce((a, b) => a + b.estimatedBand, 0) / last.length);
}
