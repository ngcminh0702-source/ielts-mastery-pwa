/** Giọng máy: chỉ dùng khi không có audio thật. Tự chọn giọng nghe tự nhiên nhất đang có trên máy. */
const PREFERRED = [/natural/i, /google uk english/i, /google us english/i, /siri|samantha|daniel|serena/i, /online/i];

export function rankVoice(voice: Pick<SpeechSynthesisVoice, 'name' | 'lang'>): number {
  if (!voice.lang.toLowerCase().startsWith('en')) return -1;
  const quality = PREFERRED.findIndex((re) => re.test(voice.name));
  const accent = /en[-_](gb|au|us)/i.test(voice.lang) ? 1 : 0;
  return (quality < 0 ? 0 : (PREFERRED.length - quality) * 10) + accent;
}

export function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices().filter((v) => rankVoice(v) >= 0);
  return voices.sort((a, b) => rankVoice(b) - rankVoice(a))[0] ?? null;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

export function speak(text: string, options: { rate?: number; onEnd?: () => void } = {}): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return;
  }
  stopSpeaking();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice();
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'en-GB';
  u.rate = options.rate ?? 1;
  u.onend = () => options.onEnd?.();
  u.onerror = () => options.onEnd?.();
  window.speechSynthesis.speak(u);
}
