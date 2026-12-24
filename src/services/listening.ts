import type { ListeningPack, PackClip, PackQuestion, PackSentence, PackTrack } from './packTypes';
import { hashString } from './exercise';
import { normalizeWord, splitWords } from './dictation';

export const LISTEN_KEY = 'ielts_v2_listen';
export interface ClipProgress { done?: string; relistenOn?: string; relistened?: string; heardPct?: number; wpm?: number }
export interface ClipRef { pack: ListeningPack; track: PackTrack; clip: PackClip; key: string }

export function readClipProgress(): Record<string, ClipProgress> {
  try {
    const v = JSON.parse(localStorage.getItem(LISTEN_KEY) || '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
export function saveClipProgress(key: string, patch: ClipProgress): void {
  const all = readClipProgress();
  localStorage.setItem(LISTEN_KEY, JSON.stringify({ ...all, [key]: { ...all[key], ...patch } }));
}

export const clipSentences = (track: PackTrack, clip: PackClip): PackSentence[] => clip.sentenceIds.map((id) => track.sentences[id]);

/** Câu hỏi có đáp án nằm trong đúng đoạn này, tối đa 5 câu, theo thứ tự nghe. */
export const clipQuestions = (track: PackTrack, clip: PackClip, max = 5): PackQuestion[] =>
  (track.questions ?? []).filter((q) => clip.sentenceIds.includes(q.sentence)).slice(0, max);

/** Câu dặn dò của băng đề và đoạn quá ít lời thì không đem ra luyện. */
const INSTRUCTION = /you will hear|questions? \d+|now listen|check your answers|end of (section|part)|some time to (look|read)|turn to (section|part)|answer sheet|all rights reserved|copyright|^(now )?(listen (to|and|again)|look at|write (down|the)|repeat|complete|choose) |^(unit|exercise|activity|section|part|track|chapter|test) (\d|one|two|three|four|five|six|seven|eight|nine|ten)/i;
/** Đọc đánh vần (E-D-I-N…) hoặc dãy số thì không phải câu để luyện. */
const isSpeech = (s: PackSentence) => splitWords(s.text).filter((w) => /[a-z]{2,}/i.test(w)).length >= 4;
export const isInstruction = (text: string): boolean => INSTRUCTION.test(text.trim());

export function isUsableClip(track: PackTrack, clip: PackClip): boolean {
  const good = clipSentences(track, clip).filter((s) => !isInstruction(s.text) && isSpeech(s));
  // Đủ lời để luyện: vài câu trọn vẹn và ít nhất 40 từ, không phải đoạn đọc danh sách.
  return good.length >= 3 && good.reduce((n, s) => n + s.words.length, 0) >= 40;
}

export function listClips(pack: ListeningPack): ClipRef[] {
  return pack.tracks.flatMap((track) => track.clips.filter((c) => isUsableClip(track, c)).map((clip) => ({ pack, track, clip, key: `${pack.id}/${clip.id}` })));
}

/** Audio của đề Cambridge: nghe luyện trước là lộ đề, nên xếp sau cùng. */
export const isExamAudio = (pack: ListeningPack): boolean => pack.id.startsWith('cam');

/** Tên bài cho người đọc: "IELTS11_Test1_Section2" thành "Test 1, phần 2", "04" thành "Bài 4". */
export function trackName(title: string): string {
  const exam = title.match(/(?:^|[_\s])t(?:est)?\s*(\d+)[_\s]+(?:section|audio|part)\s*(\d+)/i);
  return exam ? `Test ${exam[1]}, phần ${exam[2]}` : `Bài ${title.replace(/^0+(?=\d)/, '')}`;
}

export function nextClip(pack: ListeningPack, progress: Record<string, ClipProgress>): ClipRef | null {
  return listClips(pack).find((c) => !progress[c.key]?.done) ?? null;
}
export function dueRelisten(packs: ListeningPack[], progress: Record<string, ClipProgress>, today: string): ClipRef[] {
  return packs.flatMap(listClips).filter((c) => {
    const p = progress[c.key];
    return !!p?.relistenOn && !p.relistened && p.relistenOn <= today;
  });
}

/** Chọn vài câu vừa sức để chép: 4 đến 14 từ, máy nhận dạng chắc chắn, rải đều trong đoạn. */
export function pickDictation(sentences: PackSentence[], max = 5): PackSentence[] {
  const prob = (s: PackSentence) => s.words.reduce((a, w) => a + w.p, 0) / s.words.length;
  const speech = sentences.filter((s) => isSpeech(s) && !isInstruction(s.text));
  const fit = speech.filter((s) => s.words.length <= 14 && prob(s) >= 0.7);
  // Đoạn toàn câu dài: vẫn phải có câu để chép, lấy 3 câu ngắn nhất.
  if (!fit.length) {
    const shortest = [...speech].sort((a, b) => a.words.length - b.words.length).slice(0, 3);
    return speech.filter((s) => shortest.includes(s));
  }
  if (fit.length <= max) return fit;
  const step = (fit.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => fit[Math.round(i * step)]);
}

const COMMON = new Set('the a an and or but of to in on at for from with by is are was were be been am do does did have has had will would can could should may might must not no yes i you he she it we they me him her us them my your his its our their this that these those there here what which who when where why how all some any very so just well right really about up out if then than as into over also got get'.split(' '));
export const isContentWord = (w: string): boolean => w.length >= 4 && !COMMON.has(w) && !/\d/.test(w);

function contentWords(sentences: PackSentence[]): string[] {
  const seen = new Set<string>();
  for (const s of sentences) {
    s.words.forEach((x) => {
      // Bỏ mọi từ viết hoa: đầu câu cũng hay là tên riêng (Belfast, Bradford), mất vài từ thường không sao.
      if (/^[A-Z]/.test(x.w)) return;
      for (const part of splitWords(x.w)) { const n = normalizeWord(part); if (isContentWord(n) && x.p >= 0.6) seen.add(n); }
    });
  }
  return [...seen];
}

/** Bước bắt ý: 4 từ có trong đoạn và 4 từ lấy từ đoạn khác. */
export function gistWords(ref: ClipRef): { word: string; inClip: boolean }[] {
  const here = clipSentences(ref.track, ref.clip);
  const all = new Set(here.flatMap((s) => s.words.flatMap((w) => splitWords(w.w).map(normalizeWord))));
  const by = (a: string, b: string) => hashString(ref.key + a) - hashString(ref.key + b);
  const inside = contentWords(here).sort(by).slice(0, 4);
  const stem = (w: string) => w.slice(0, 5);
  const stems = new Set([...all].map(stem));
  const elsewhere = ref.pack.tracks.filter((t) => t.id !== ref.track.id).flatMap((t) => contentWords(t.sentences));
  const outside = [...new Set(elsewhere)].filter((w) => !stems.has(stem(w))).sort(by).slice(0, inside.length);
  return [...inside.map((word) => ({ word, inClip: true })), ...outside.map((word) => ({ word, inClip: false }))].sort((a, b) => by(`#${a.word}`, `#${b.word}`));
}

export function wordsPerMinute(sentences: PackSentence[]): number {
  const words = sentences.reduce((a, s) => a + s.words.length, 0);
  const sec = sentences.reduce((a, s) => a + (s.end - s.start), 0);
  return sec > 0 ? Math.round((words / sec) * 60) : 0;
}
