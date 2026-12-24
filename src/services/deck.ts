import type { SrsItem } from '../types';

export interface DeckEntry { w: string; p: string; m: string; e: string }
let deck: Promise<DeckEntry[]> | null = null;
/** 1.000 từ hay gặp nhất đứng đầu, sau đó là phần mở rộng gồm từ thông dụng và từ học thuật. */
export const loadDeck = (): Promise<DeckEntry[]> => {
  deck ??= Promise.all([import('../data/ngslDeck.json'), import('../data/wordDeck2.json')])
    .then(([a, b]) => [...(a.default as DeckEntry[]), ...(b.default as DeckEntry[])])
    .catch((err) => { deck = null; throw err; });
  return deck;
};
export const COMMON_WORDS = 1000;

/** Tra nghĩa trong bộ từ có sẵn, thử cả khi bỏ đuôi s/ed/ing. */
export async function lookupMeaning(word: string): Promise<string | undefined> {
  const list = await loadDeck().catch(() => [] as DeckEntry[]);
  const w = word.toLowerCase();
  const forms = [w, w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ies$/, 'y'), w.replace(/ed$/, ''), w.replace(/d$/, ''), w.replace(/ied$/, 'y'), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/ly$/, '')];
  for (const f of forms) { const hit = list.find((d) => d.w === f); if (hit) return hit.m; }
  return undefined;
}

/** Từ mới hôm nay: đi theo thứ tự hay gặp, bỏ qua từ đã có thẻ. */
export function pickNewWords(list: DeckEntry[], items: SrsItem[], count: number, heardInPacks: ReadonlySet<string> = new Set()): DeckEntry[] {
  const known = new Set(items.map((i) => i.front.toLowerCase()));
  const fresh = list.filter((d) => !known.has(d.w));
  // Từ có trong gói nghe học trước, vì sẽ gặp lại ngay khi luyện nghe.
  return [...fresh.filter((d) => heardInPacks.has(d.w)), ...fresh.filter((d) => !heardInPacks.has(d.w))].slice(0, Math.max(0, count));
}

/** Nghĩa quá giống nhau ("có lẽ", "có thể là") mà đứng cạnh nhau thì câu hỏi thành đánh đố. */
const tooClose = (a: string, b: string) => {
  const words = (s: string) => s.toLowerCase().split(/[\s,/()]+/).filter(Boolean);
  const x = words(a);
  const y = words(b);
  return x[0] === y[0] || x.some((w, i) => i + 1 < x.length && y.some((v, j) => v === w && y[j + 1] === x[i + 1]));
};

/** Bốn lựa chọn nghĩa, ưu tiên nghĩa cùng từ loại để không đoán mò được. */
export function buildChoices(answer: { front: string; back: string; pos?: string }, list: DeckEntry[], random: () => number = Math.random): string[] {
  const seen = new Set([answer.back.trim().toLowerCase()]);
  const pool = list.filter((d) => d.w !== answer.front.toLowerCase());
  const same = pool.filter((d) => d.p === answer.pos);
  const source = same.length >= 12 ? same : pool;
  const wrong: string[] = [];
  for (let tries = 0; wrong.length < 3 && tries < 200 && source.length; tries++) {
    const m = source[Math.floor(random() * source.length)].m;
    if (seen.has(m.toLowerCase()) || tooClose(m, answer.back)) continue;
    seen.add(m.toLowerCase());
    wrong.push(m);
  }
  const out = [...wrong];
  out.splice(Math.floor(random() * (out.length + 1)), 0, answer.back);
  return out;
}
