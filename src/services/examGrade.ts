import type { ExamPackPart, ExamPackTest } from './packTypes';

const ALIAS = new Map([['t', 'true'], ['f', 'false'], ['ng', 'not given'], ['y', 'yes'], ['n', 'no']]);

/** Bỏ khác biệt không tính điểm: hoa thường, khoảng trắng, dấu câu ở đầu cuối, ký hiệu tiền, dấu phẩy trong số. */
export function normalizeAnswer(v: string): string {
  return v
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[£$€]/g, '')
    .replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/(\d):(\d)/g, '$1.$2')
    // Gạch nối trong từ ghép không tính, nhưng "30-40", "-10" và ".5" là số khác hẳn.
    .replace(/(\d)\s*[-–]\s*(?=\d)/g, '$1~')
    .replace(/^[\s,;:'"()]+/, '')
    .replace(/^[-–]\s*(?=[\d.])/, '~')
    .replace(/[-–]/g, ' ')
    .replace(/^(?:[\s,;:'"()]|\.(?!\d))+|[\s.,;:'"()]+$/g, '')
    .replace(/\s+/g, ' ');
}

const squash = (v: string) => normalizeAnswer(v).replace(/\s/g, '');
export function matches(user: string, accepted: string[]): boolean {
  const u = squash(user);
  if (!u) return false;
  return accepted.some((a) => {
    const k = squash(a);
    // T/F/NG viết tắt chỉ nhận khi đáp án đúng là loại đó, để đáp án chữ cái "F" không bị hiểu nhầm.
    // Số điện thoại, mã số dài: viết liền hay có gạch đều được.
    if (/^\d[\d~]*$/.test(k) && /^\d[\d~]*$/.test(u) && k.replace(/~/g, '').length >= 8 && k.replace(/~/g, '') === u.replace(/~/g, '')) return true;
    return k === u || (ALIAS.has(u) && squash(ALIAS.get(u)!) === k);
  });
}

export interface ExamResult { right: Record<number, boolean>; correct: number; total: number }

export function gradePart(test: ExamPackTest, skill: 'Listening' | 'Reading', from: number, to: number, answers: Record<number, string>): ExamResult {
  const key = test.answers[skill];
  const right: Record<number, boolean> = {};
  for (let n = from; n <= to; n++) right[n] = matches(answers[n] ?? '', key[n]);
  for (const group of test.swaps?.[skill] ?? []) {
    if (group.some((n) => n < from || n > to)) continue;
    // Ghép mỗi câu trả lời với một đáp án sao cho được nhiều câu đúng nhất, không phụ thuộc thứ tự viết.
    const owner = new Map<number, number>();
    const assign = (n: number, tried: Set<number>): boolean => group.some((k) => {
      if (tried.has(k) || !matches(answers[n] ?? '', key[k])) return false;
      tried.add(k);
      const other = owner.get(k);
      if (other !== undefined && !assign(other, tried)) return false;
      owner.set(k, n);
      return true;
    });
    for (const n of group) right[n] = assign(n, new Set());
  }
  const list = Object.values(right);
  return { right, correct: list.filter(Boolean).length, total: list.length };
}

export type AnswerKind = 'tfng' | 'ynng' | 'letter' | 'text';
/** Loại ô trả lời, suy từ khóa đáp án. Trang đề cũng ghi rõ loại câu nên không lộ đáp án. */
export function answerKinds(test: ExamPackTest, part: ExamPackPart): Record<number, AnswerKind> {
  const out: Record<number, AnswerKind> = {};
  const kindOf = (a: string): AnswerKind => (/^(TRUE|FALSE)$/.test(a) ? 'tfng' : /^(YES|NO)$/.test(a) ? 'ynng' : /^[A-J]$/.test(a) ? 'letter' : 'text');
  const raw = (n: number) => test.answers[part.skill][n][0];
  for (let n = part.from; n <= part.to; n++) {
    if (raw(n) !== 'NOT GIVEN') { out[n] = kindOf(raw(n)); continue; }
    // NOT GIVEN thuộc cùng nhóm với câu TRUE/FALSE hoặc YES/NO gần nhất.
    for (let d = 1; d < 14 && !out[n]; d++) for (const m of [n - d, n + d]) {
      if (m < part.from || m > part.to || raw(m) === 'NOT GIVEN') continue;
      const k = kindOf(raw(m));
      if (k === 'tfng' || k === 'ynng') { out[n] = k; break; }
    }
    out[n] ??= 'tfng';
  }
  return out;
}

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Đoán loại lỗi để ghi sổ, dùng đúng tên loại mà sổ lỗi đang có. */
export function guessErrorType(user: string, accepted: string[], kind: AnswerKind): string {
  const u = squash(user);
  if (!u) return 'Thiếu thời gian / Đọc lướt sót từ khóa';
  if (kind === 'tfng' || kind === 'ynng') return 'Suy diễn quá mức (T/F/NG - Y/N/NG)';
  if (kind === 'letter') return 'Distractor (Bẫy đổi ý / thông tin gây nhiễu)';
  if (accepted.some((a) => distance(u, squash(a)) <= 2)) return 'Spelling / Singular-Plural (Sai chính tả / số ít-nhiều)';
  return 'Paraphrase (Không nhận ra từ đồng nghĩa)';
}
