/**
 * Sao lưu / khôi phục dữ liệu học nằm rải trong localStorage.
 * Chỉ chép các khóa trong danh sách cho phép: KHÔNG bao giờ chép phần cài đặt (có API key).
 */
export const BACKUP_VERSION = 3;

const ALLOWED_PREFIXES = [
  'ielts_lesson_resume_v1_',
  'ielts_lesson_completed_v1_',
  'ielts_active_sec_',
  'ielts_mastery_vocab_lab_v1',
  'ielts_v2_',
] as const;

type StorageLike = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem'>;

export function isBackupKey(key: string): boolean {
  return ALLOWED_PREFIXES.some((p) => key.startsWith(p));
}

export function collectLocalStudyData(storage: StorageLike): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key || !isBackupKey(key)) continue;
    const value = storage.getItem(key);
    if (value !== null) out[key] = value;
  }
  return out;
}

export function restoreLocalStudyData(storage: StorageLike, data: unknown): number {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 0;
  let restored = 0;
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (!isBackupKey(key) || typeof value !== 'string') continue;
    storage.setItem(key, value);
    restored++;
  }
  return restored;
}

export function parseBackup(jsonStr: string): Record<string, unknown> {
  let data: unknown;
  try {
    data = JSON.parse(jsonStr);
  } catch {
    throw new Error('File sao lưu bị hỏng hoặc không phải JSON.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('File này không phải bản sao lưu của web.');
  }
  const obj = data as Record<string, unknown>;
  if (!('progress' in obj) && !('srsItems' in obj)) {
    throw new Error('File này không phải bản sao lưu của web.');
  }
  return obj;
}
