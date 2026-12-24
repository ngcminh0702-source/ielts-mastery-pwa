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

type StorageLike = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;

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
  const before: [string, string | null][] = [];
  try {
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      if (!isBackupKey(key) || typeof value !== 'string') continue;
      const old = storage.getItem(key);
      storage.setItem(key, value);
      before.push([key, old]);
    }
  } catch {
    // Hết chỗ giữa chừng: trả lại đúng như trước khi khôi phục.
    for (const [key, old] of before) storage.removeItem(key);
    for (const [key, old] of before) if (old !== null) storage.setItem(key, old);
    throw new Error('Trình duyệt hết chỗ lưu nên chưa khôi phục được. Dữ liệu cũ vẫn còn nguyên.');
  }
  return before.length;
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const LIST_FIELDS: Record<string, { label: string; text: string[]; number?: string[] }> = {
  srsItems: { label: 'từ vựng', text: ['id', 'front', 'back', 'nextReviewDate'], number: ['stepIndex'] },
  errorLogs: { label: 'sổ lỗi', text: ['id', 'errorType', 'createdAt'] },
  examHistory: { label: 'điểm thi', text: ['id', 'date', 'skill'], number: ['estimatedBand'] },
};

/** Chỗ hỏng đầu tiên trong bản sao lưu, hoặc null nếu dùng được. */
function findProblem(obj: Record<string, unknown>): string | null {
  const p = obj.progress;
  if (p !== undefined) {
    if (!isObject(p)) return 'tiến độ';
    if (p.currentLessonDay !== undefined && !(typeof p.currentLessonDay === 'number' && p.currentLessonDay >= 1 && p.currentLessonDay <= 252)) return 'tiến độ';
    if (p.totalMinutes !== undefined && typeof p.totalMinutes !== 'number') return 'tiến độ';
    for (const k of ['completedDays', 'completedDocs', 'pomodoroSessions']) if (p[k] !== undefined && !Array.isArray(p[k])) return 'tiến độ';
  }
  for (const [key, rule] of Object.entries(LIST_FIELDS)) {
    const list = obj[key];
    if (list === undefined) continue;
    if (!Array.isArray(list)) return rule.label;
    if (!list.every((i) => isObject(i) && rule.text.every((f) => typeof i[f] === 'string') && (rule.number ?? []).every((f) => typeof i[f] === 'number'))) return rule.label;
  }
  if (obj.translationCache !== undefined && !(isObject(obj.translationCache) && Object.values(obj.translationCache).every(isObject))) return 'bản dịch đã lưu';
  if (obj.local !== undefined) {
    if (!isObject(obj.local)) return 'bài đã làm';
    for (const [key, value] of Object.entries(obj.local)) {
      if (!isBackupKey(key) || typeof value !== 'string') continue;
      try { JSON.parse(value); } catch { return 'bài đã làm'; }
    }
  }
  return null;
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
  const problem = findProblem(obj);
  if (problem) throw new Error(`File sao lưu bị hỏng ở phần ${problem}. Chưa có gì bị thay đổi.`);
  return obj;
}
