import type { ErrorLogItem, SrsItem, StudyProgress } from '../types';

export const NEVER = '1970-01-01T00:00:00.000Z';
const union = <T,>(a: T[] = [], b: T[] = []): T[] => [...new Set([...a, ...b])];

/** Gộp tiến độ hai máy. Tiến độ chỉ có tăng, nên lấy phần xa hơn thay vì bản ghi sau cùng: máy mới tinh không đè được máy đã học lâu. */
export function mergeProgress(local: StudyProgress, remote: StudyProgress): StudyProgress {
  // Vừa chủ động đổi tuần sau lần lưu trên mạng thì theo máy này, kể cả khi lùi lại.
  const moved = !!local.resetAt && local.resetAt > (remote.updatedAt || NEVER);
  const ahead = !moved && (remote.currentLessonDay || 1) > (local.currentLessonDay || 1) ? remote : local;
  const fresh = local.updatedAt === NEVER;
  const sessions = new Map([...(remote.pomodoroSessions ?? []), ...(local.pomodoroSessions ?? [])].map((s) => [s.id, s]));
  return {
    ...local,
    currentLessonDay: ahead.currentLessonDay || 1,
    currentStage: ahead.currentStage,
    startDate: fresh || (remote.startDate && remote.startDate < local.startDate) ? remote.startDate || local.startDate : local.startDate,
    completedDays: union(remote.completedDays, local.completedDays).sort(),
    completedDocs: union(remote.completedDocs, local.completedDocs),
    pomodoroSessions: [...sessions.values()].sort((a, b) => b.date.localeCompare(a.date)),
    totalMinutes: Math.max(local.totalMinutes || 0, remote.totalMinutes || 0),
    updatedAt: local.updatedAt > remote.updatedAt ? local.updatedAt : remote.updatedAt,
  };
}

/** Thẻ nào sửa sau thì giữ, thẻ đã xóa trên máy này thì không cho quay lại. */
export function mergeSrs(local: SrsItem[], remote: SrsItem[], deleted: ReadonlySet<string>): SrsItem[] {
  const map = new Map(local.map((i) => [i.id, i]));
  for (const r of remote) {
    if (deleted.has(r.id)) continue;
    const mine = map.get(r.id);
    // Bảng trên mạng chưa có cột audio và tốc độ, nên giữ phần đó từ bản trên máy.
    if (!mine || r.updatedAt > mine.updatedAt) map.set(r.id, { ...r, audio: mine?.audio, pos: mine?.pos, lastMs: mine?.lastMs });
  }
  return [...map.values()];
}

export function mergeErrorLogs(local: ErrorLogItem[], remote: ErrorLogItem[], deleted: ReadonlySet<string>): ErrorLogItem[] {
  const map = new Map(local.map((e) => [e.id, e]));
  for (const r of remote) if (!deleted.has(r.id)) map.set(r.id, r);
  return [...map.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
