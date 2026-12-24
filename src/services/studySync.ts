import type { SupabaseClient } from '@supabase/supabase-js';
import { EXTRA_KEY } from './extraListen';
import { OUTPUT_KEY } from './outputTasks';
import { SOUND_KEY } from './soundLessons';
import { emptyDay, LOG_KEY, notifyLog, type StudyDay } from './studyLog';

/** Bài viết, nhật ký học, tiến độ nghe thêm và nối âm. Không có file ghi âm, không có key. */
const ESSAY = 'ielts_v2_write_';
export const isStudyKey = (key: string): boolean => key === LOG_KEY || key === EXTRA_KEY || key === SOUND_KEY || key === OUTPUT_KEY || key.startsWith(ESSAY);

type Obj = Record<string, any>;
const isObject = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const parse = (raw: string | null | undefined): unknown => { try { return raw ? JSON.parse(raw) : undefined; } catch { return undefined; } };

/** Cùng một ngày học trên hai máy: số đếm lấy bên nhiều hơn để đồng bộ bao nhiêu lần cũng không bị cộng dồn. */
function mergeDay(a: Obj | undefined, b: Obj | undefined): StudyDay {
  const x: Obj = { ...emptyDay(), ...a };
  const y: Obj = { ...emptyDay(), ...b };
  const out: Obj = { ...y, ...x };
  for (const k of Object.keys(emptyDay())) if (typeof out[k] === 'number') out[k] = Math.max(Number(x[k]) || 0, Number(y[k]) || 0);
  const tx: Obj = isObject(x.tasks) ? x.tasks : {};
  const ty: Obj = isObject(y.tasks) ? y.tasks : {};
  const lx: number[] = Array.isArray(x.lessons) ? x.lessons : [];
  const ly: number[] = Array.isArray(y.lessons) ? y.lessons : [];
  // Một máy vừa đổi sang bài khác thì việc của bài cũ ở máy kia không được sống lại.
  const rx = x.resetAt ?? '';
  const ry = y.resetAt ?? '';
  const fromX = rx >= ry;
  const fromY = ry >= rx;
  const task = (k: string, tied: boolean) => (tied ? (fromX && !!tx[k]) || (fromY && !!ty[k]) : !!tx[k] || !!ty[k]);
  out.tasks = Object.fromEntries([...new Set([...Object.keys(tx), ...Object.keys(ty)])].filter((k) => task(k, k === 'lesson' || k === 'output' || k === 'focus')).map((k) => [k, true]));
  out.lessons = [...new Set([...(fromX ? lx : []), ...(fromY ? ly : [])])];
  if (a && !x.busy) delete out.busy;
  if (rx || ry) out.resetAt = rx > ry ? rx : ry;
  return out as StudyDay;
}
/** Giữ bản nào sửa sau, chỉ có một bên thì lấy bên đó. */
function newest(a: Obj, b: Obj, time: (v: Obj) => string): Obj {
  const out: Obj = { ...a };
  for (const [k, v] of Object.entries(b)) if (isObject(v) && (!isObject(a[k]) || time(v) > time(a[k]))) out[k] = v;
  return out;
}

/** Gộp một khóa. Trả về chuỗi để lưu, bản trên mạng hỏng thì giữ bản trên máy. */
export function mergeStudy(key: string, localRaw: string | null, remoteRaw: string | null): string | null {
  const remote = parse(remoteRaw);
  const local = parse(localRaw);
  if (remote === undefined || remote === null) return localRaw;
  if (local === undefined || local === null) return isObject(remote) || Array.isArray(remote) ? remoteRaw : localRaw;
  if (key === OUTPUT_KEY) {
    if (!Array.isArray(remote) || !Array.isArray(local)) return localRaw;
    const map = new Map([...remote, ...local].filter((e) => isObject(e) && typeof e.id === 'string' && typeof e.date === 'string').map((e) => [`${e.id}|${e.date}`, e]));
    return JSON.stringify([...map.values()].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id)).slice(0, 400));
  }
  if (!isObject(remote) || !isObject(local)) return localRaw;
  if (key === LOG_KEY) {
    const days = [...new Set([...Object.keys(local), ...Object.keys(remote)])].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
    return JSON.stringify(Object.fromEntries(days.map((d) => [d, mergeDay(isObject(local[d]) ? local[d] : undefined, isObject(remote[d]) ? remote[d] : undefined)])));
  }
  const part = (v: Obj, k: string): Obj => (isObject(v[k]) ? v[k] : {});
  if (key === EXTRA_KEY) return JSON.stringify({ done: newest(part(local, 'done'), part(remote, 'done'), (r) => String(r.relistened ?? r.at ?? '')), days: { ...part(remote, 'days'), ...part(local, 'days') } });
  if (key === SOUND_KEY) return JSON.stringify({ done: newest(part(local, 'done'), part(remote, 'done'), (r) => String(r.date ?? '')), misses: part(local, 'misses') });
  if (key.startsWith(ESSAY)) {
    const text = (v: Obj) => (Array.isArray(v.texts) ? v.texts.join('').trim() : '');
    if (!text(remote)) return localRaw;
    if (!text(local)) return remoteRaw;
    const [l, r] = [String(local.at ?? ''), String(remote.at ?? '')];
    // Bản lưu từ trước chưa ghi giờ: giữ bản dài hơn.
    return l !== r ? (l > r ? localRaw : remoteRaw) : text(remote).length > text(local).length ? remoteRaw : localRaw;
  }
  return localRaw;
}

/** So theo nội dung, thứ tự khóa khác nhau không tính là khác. */
const same = (a: string | null, b: string | null): boolean => {
  if (a === b) return true;
  const sort = (v: unknown): unknown => (Array.isArray(v) ? v.map(sort) : isObject(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])])) : v);
  return JSON.stringify(sort(parse(a))) === JSON.stringify(sort(parse(b)));
};

export type StudySyncResult = 'ok' | 'missing-table';
const noTable = (err: { code?: string }) => err.code === '42P01' || err.code === 'PGRST205';

/** Lấy về, gộp, ghi lại hai phía. stale: đã đổi mã đồng bộ trong lúc chờ thì bỏ. */
export async function syncStudy(client: Pick<SupabaseClient, 'from'>, syncCode: string, stale: () => boolean = () => false): Promise<StudySyncResult> {
  const res = await client.from('study_store').select('key,value').eq('sync_code', syncCode);
  if (res.error) { if (noTable(res.error)) return 'missing-table'; throw res.error; }
  if (stale()) return 'ok';
  const remote = new Map<string, string>(((res.data ?? []) as { key: string; value: string }[]).filter((r) => isStudyKey(r.key) && typeof r.value === 'string').map((r) => [r.key, r.value]));
  const keys = new Set(remote.keys());
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && isStudyKey(k)) keys.add(k); }
  const rows: { sync_code: string; key: string; value: string; updated_at: string }[] = [];
  for (const key of keys) {
    const mine = localStorage.getItem(key);
    const theirs = remote.get(key) ?? null;
    const merged = mergeStudy(key, mine, theirs);
    if (merged === null) continue;
    if (!same(merged, mine)) {
      localStorage.setItem(key, merged);
      // Bài viết đang mở nghe sự kiện này để hiện bản vừa lấy về, giống như khi sửa ở tab khác.
      if (typeof window !== 'undefined' && typeof StorageEvent !== 'undefined') window.dispatchEvent(new StorageEvent('storage', { key, newValue: merged, oldValue: mine }));
      if (key === LOG_KEY) notifyLog();
    }
    if (!same(merged, theirs)) rows.push({ sync_code: syncCode, key, value: merged, updated_at: new Date().toISOString() });
  }
  if (rows.length) {
    const { error } = await client.from('study_store').upsert(rows);
    if (error) throw error;
  }
  return 'ok';
}
