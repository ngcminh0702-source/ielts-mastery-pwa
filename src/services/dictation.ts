/** So câu người học gõ với lời thoại, theo từng từ. */
export type WordMark = 'ok' | 'near' | 'missed';
export interface DictationResult { marks: { word: string; mark: WordMark }[]; extras: string[]; heard: number; total: number }

const NUMBERS: Record<string, string> = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12', okay: 'ok', percent: '%' };

export function normalizeWord(raw: string): string {
  const w = raw.toLowerCase().replace(/[’']/g, '').replace(/^[^\p{L}\p{N}%£$€]+|[^\p{L}\p{N}%]+$/gu, '');
  return NUMBERS[w] ?? w;
}
export const splitWords = (text: string): string[] => text.split(/[\s\-–—/]+/).filter((w) => normalizeWord(w) !== '');

function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
/** Nghe đúng nhưng gõ sai một chữ cái: vẫn tính là nghe được. */
const isNear = (a: string, b: string) => a.length >= 5 && b.length >= 4 && !/\d/.test(a) && a.replace(/(s|ed|d)$/, '') !== b && b.replace(/(s|ed|d)$/, '') !== a && distance(a, b) === 1;

export function compareDictation(expected: string, typed: string): DictationResult {
  const exp = splitWords(expected);
  const got = splitWords(typed);
  const e = exp.map(normalizeWord);
  const g = got.map(normalizeWord);
  const cost = Array.from({ length: e.length + 1 }, () => new Array<number>(g.length + 1).fill(0));
  const pair = (i: number, j: number) => (e[i] === g[j] ? 0 : isNear(e[i], g[j]) ? 0.5 : 2);
  for (let i = e.length; i >= 0; i--) {
    for (let j = g.length; j >= 0; j--) {
      if (i === e.length) cost[i][j] = g.length - j;
      else if (j === g.length) cost[i][j] = e.length - i;
      else cost[i][j] = Math.min(cost[i + 1][j] + 1, cost[i][j + 1] + 1, cost[i + 1][j + 1] + pair(i, j));
    }
  }
  const marks: DictationResult['marks'] = [];
  const extras: string[] = [];
  let i = 0;
  let j = 0;
  while (i < e.length || j < g.length) {
    if (i < e.length && j < g.length && pair(i, j) < 2 && cost[i][j] === cost[i + 1][j + 1] + pair(i, j)) {
      marks.push({ word: exp[i], mark: pair(i, j) === 0 ? 'ok' : 'near' });
      i++; j++;
    } else if (i < e.length && cost[i][j] === cost[i + 1][j] + 1) {
      marks.push({ word: exp[i++], mark: 'missed' });
    } else if (j < g.length) {
      extras.push(got[j++]);
    } else {
      marks.push({ word: exp[i++], mark: 'missed' });
    }
  }
  return { marks, extras, heard: marks.filter((m) => m.mark !== 'missed').length, total: marks.length };
}
