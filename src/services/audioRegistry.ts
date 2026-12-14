// Centralized audio registry supporting:
// 1. Per-item saved URL (localStorage)
// 2. Global Audio Base URL (e.g. /audio/ or https://cdn.../ielts/)
// 3. Session-level bulk local MP3 folder/multi-file mapping

const BASE_URL_KEY = 'ielts_audio_base_url_v1';
const ITEM_URL_PREFIX = 'ielts_audio_url_v1_';

const sessionBlobMap: Record<string, { url: string; fileName: string }> = {};

export function getAudioBaseUrl(): string {
  try {
    return localStorage.getItem(BASE_URL_KEY) || '';
  } catch {
    return '';
  }
}

export function setAudioBaseUrl(url: string): void {
  const clean = url.trim().replace(/\/+$/, '');
  try {
    if (clean) localStorage.setItem(BASE_URL_KEY, clean);
    else localStorage.removeItem(BASE_URL_KEY);
  } catch {
    // ignore
  }
}

export function getSavedItemAudioUrl(audioId: string): string {
  try {
    return localStorage.getItem(`${ITEM_URL_PREFIX}${audioId}`) || '';
  } catch {
    return '';
  }
}

export function setSavedItemAudioUrl(audioId: string, url: string): void {
  const clean = url.trim();
  try {
    if (clean) localStorage.setItem(`${ITEM_URL_PREFIX}${audioId}`, clean);
    else localStorage.removeItem(`${ITEM_URL_PREFIX}${audioId}`);
  } catch {
    // ignore
  }
}

export function getSessionBlobAudio(audioId: string): { url: string; fileName: string } | null {
  return sessionBlobMap[audioId] || null;
}

export function getResolvedAudioUrl(audioId: string, defaultAudioUrl?: string): {
  url: string;
  fileName?: string;
} {
  const blob = sessionBlobMap[audioId];
  if (blob) return blob;

  const saved = getSavedItemAudioUrl(audioId);
  if (saved) return { url: saved };

  if (defaultAudioUrl) return { url: defaultAudioUrl };

  const base = getAudioBaseUrl();
  if (base && audioId.startsWith('exam_bank-l-')) {
    // e.g. exam_bank-l-36_part_1 -> <base>/de-36.mp3
    const match = audioId.match(/exam_bank-l-(\d+)_part_(\d+)/);
    if (match) {
      return { url: `${base}/de-${match[1]}.mp3` };
    }
  }
  return { url: '' };
}

/**
 * Bulk-map selected local MP3/WAV files to Listening bank exams (Đề 36–55)
 * Matches filenames containing numbers 36..55 (e.g. "de-36.mp3", "36_workshop.mp3")
 * or sequentially maps tracks 01..20 -> Đề 36..55.
 */
export function bulkMapLocalAudioFiles(files: FileList | File[]): {
  mappedCount: number;
  details: { examCode: string; fileName: string }[];
} {
  const list = Array.from(files).filter((f) => /\.(mp3|wav|m4a|ogg)$/i.test(f.name));
  list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  const details: { examCode: string; fileName: string }[] = [];
  const usedNums = new Set<number>();

  // Pass 1: exact number match 36..55 in filename
  for (const file of list) {
    const numMatch = file.name.match(/(?:^|\D)(3[6-9]|4[0-9]|5[0-5])(?:\D|$)/);
    if (numMatch) {
      const num = Number(numMatch[1]);
      if (!usedNums.has(num)) {
        usedNums.add(num);
        const partNum = num <= 40 ? 1 : num <= 45 ? 2 : num <= 50 ? 3 : 4;
        const audioId = `exam_bank-l-${String(num).padStart(2, '0')}_part_${partNum}`;
        if (sessionBlobMap[audioId]) URL.revokeObjectURL(sessionBlobMap[audioId].url);
        sessionBlobMap[audioId] = { url: URL.createObjectURL(file), fileName: file.name };
        details.push({ examCode: `Đề ${num}`, fileName: file.name });
      }
    }
  }

  // Pass 2: if no 36..55 matched, map sequentially from Đề 36 onward
  if (details.length === 0) {
    list.slice(0, 20).forEach((file, idx) => {
      const num = 36 + idx;
      const partNum = num <= 40 ? 1 : num <= 45 ? 2 : num <= 50 ? 3 : 4;
      const audioId = `exam_bank-l-${String(num).padStart(2, '0')}_part_${partNum}`;
      if (sessionBlobMap[audioId]) URL.revokeObjectURL(sessionBlobMap[audioId].url);
      sessionBlobMap[audioId] = { url: URL.createObjectURL(file), fileName: file.name };
      details.push({ examCode: `Đề ${num}`, fileName: file.name });
    });
  }

  return { mappedCount: details.length, details };
}

export function getMappedSessionCount(): number {
  return Object.keys(sessionBlobMap).length;
}
