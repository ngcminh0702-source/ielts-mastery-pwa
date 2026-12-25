import MAP from '../data/enMap.json';

/**
 * Chữ tiếng Anh cho phần hiển thị. Dữ liệu gốc giữ nguyên tiếng Việt, vì tiến độ, danh sách câu sai
 * và sổ lỗi nhận diện câu theo đúng chữ gốc.
 */
export const en = (s: string): string => (MAP as Record<string, string>)[s]
  ?? s.replace(/^(Viết|Nói): (.*)$/, (_, k: string, t: string) => `${k === 'Viết' ? 'Writing' : 'Speaking'}: ${en(t)}`)
    .replace(/^Cụm tuần (\d+)$/, 'Phrase, week $1').replace(/^Cách nói khác: /, 'Other ways to say it: ')
    .replace(/, câu (\d+)$/, ', question $1').replace(/^Thi thử tuần (\d+), /, 'Mock test, week $1, ').replace(/, Viết$/, ', Writing').replace(/, Nói$/, ', Speaking')
    .replace(/^Trả lời "(.*)", đúng là "(.*)"$/, 'You wrote "$1". Correct answer: "$2"').replace(/^(\d+) từ$/, '$1 words').replace(/^Tự chấm$/, 'Self-marked')
    .replace(/, phần (\d+)$/, ', part $1').replace(/ Nghe( cả đề|(?=, part))/, ' Listening$1').replace(/ Đọc( cả đề|(?=, part))/, ' Reading$1').replace(/ cả đề$/, ', full test');

/** Chữ có dấu riêng của tiếng Việt. Không tính é, à, ç, vì café, Crèche cũng là tiếng Anh. */
export const VI = /[ăâđêôơưạảãáắằẳẵặấầẩẫậẻẽẹếềểễệìíỉĩịòỏõóọốồổỗộớờởỡợùủũúụứừửữựỳỷỹỵý]/i;
/** Bốn lựa chọn phải cùng một thứ tiếng. Câu hỏi nghĩa của từ thì giữ cả bốn là tiếng Việt. */
export const enOptions = (options: string[]): string[] => {
  const out = options.map(en);
  return out.some((o) => VI.test(o)) ? options : out;
};

/** 1 word, 2 words. */
export const pl = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;
