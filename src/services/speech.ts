/** Giọng máy: chỉ dùng khi không có audio thật. Tự chọn giọng nghe tự nhiên nhất đang có trên máy. */
const PREFERRED = [/natural/i, /google uk english/i, /google us english/i, /siri|samantha|daniel|serena/i, /online/i];

export function rankVoice(voice: Pick<SpeechSynthesisVoice, 'name' | 'lang'>): number {
  if (!voice.lang.toLowerCase().startsWith('en')) return -1;
  const quality = PREFERRED.findIndex((re) => re.test(voice.name));
  const accent = /en[-_](gb|au|us)/i.test(voice.lang) ? 1 : 0;
  return (quality < 0 ? 0 : (PREFERRED.length - quality) * 10) + accent;
}

export type VoiceGender = 'male' | 'female';
const MALE = /\b(male|david|mark|george|daniel|ryan|guy|thomas|james|william|christopher|eric|brian|andrew|roger|steffan|liam|mitchell|connor|arthur|oliver)\b/i;
const FEMALE = /female|zira|hazel|susan|samantha|serena|sonia|libby|maisie|jenny|aria|ana|michelle|emma|ava|natasha|clara|molly|kate|karen|moira|tessa/i;
export const voiceGender = (name: string): VoiceGender | null => (FEMALE.test(name) ? 'female' : MALE.test(name) ? 'male' : null);

export function pickVoice(gender?: VoiceGender): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices().filter((v) => rankVoice(v) >= 0);
  voices.sort((a, b) => rankVoice(b) - rankVoice(a));
  return (gender && voices.find((v) => voiceGender(v.name) === gender)) || voices[0] || null;
}

let dialogueStop: (() => void) | null = null;
export function stopSpeaking(): void {
  const stop = dialogueStop;
  dialogueStop = null;
  stop?.();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

/** Lời thoại ghi "A: ... B: ..." thì tách ra để mỗi người một giọng và không đọc chữ A, B. */
export function splitDialogue(text: string): { text: string; voice: VoiceGender }[] | null {
  if (!/^\s*[AB]: /.test(text)) return null;
  return text.split(/(?:^|\s)(?=[AB]: )/).filter((p) => p.trim()).map((p) => ({ text: p.trim().slice(3), voice: p.trim()[0] === 'A' ? 'female' : 'male' }));
}

export function speak(text: string, options: { rate?: number; gender?: VoiceGender; onEnd?: () => void } = {}): void {
  const turns = splitDialogue(text);
  if (turns) {
    dialogueStop?.();
    dialogueStop = speakLines(turns, { rate: options.rate, onEnd: options.onEnd });
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return;
  }
  stopSpeaking();
  speakOne(text, options);
}

function speakOne(text: string, options: { rate?: number; gender?: VoiceGender; onEnd?: () => void }): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) { options.onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(options.gender);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'en-GB';
  u.rate = options.rate ?? 1;
  u.onend = () => options.onEnd?.();
  u.onerror = () => options.onEnd?.();
  window.speechSynthesis.speak(u);
}

/** Đọc lần lượt nhiều câu, mỗi người nói một giọng. Trả về hàm dừng. */
export function speakLines(lines: { text: string; voice?: VoiceGender }[], options: { rate?: number; onLine?: (i: number) => void; onEnd?: () => void } = {}): () => void {
  let stopped = false;
  const next = (i: number) => {
    if (stopped) return;
    if (i >= lines.length) { options.onEnd?.(); return; }
    options.onLine?.(i);
    speakOne(lines[i].text, { rate: options.rate, gender: lines[i].voice, onEnd: () => window.setTimeout(() => next(i + 1), 250) });
  };
  next(0);
  return () => { stopped = true; stopSpeaking(); };
}
