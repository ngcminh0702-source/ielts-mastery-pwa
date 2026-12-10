import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ErrorLogItem, SrsItem, StudyProgress, TranslationEntry } from '../types';

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function formatSupabaseError(err: unknown): string {
  if (!err) return 'Lỗi đồng bộ Supabase không xác định.';
  if (err instanceof Error) return err.message;
  if (typeof err === 'object') {
    const e = err as { message?: string; details?: string; hint?: string; code?: string };
    const parts = [e.message, e.details, e.hint].filter(Boolean);
    if (parts.length > 0) return parts.join(' — ');
  }
  return String(err);
}

export function validateSupabaseConfig(url: string, anonKey: string): string | null {
  const u = url.trim();
  const k = anonKey.trim();
  if (!u || !k) return 'Vui lòng nhập đầy đủ Supabase Project URL và Anon Key.';
  if (!/^https?:\/\/.+\.supabase\.co\/?$/i.test(u)) {
    return 'Supabase Project URL không đúng định dạng (ví dụ: https://xxxx.supabase.co).';
  }
  if (/^https?:\/\//i.test(k)) {
    return 'Anon Key không hợp lệ: bạn đang dán nhầm URL vào ô Anon Key. Hãy vào Supabase → Project Settings → API để copy khóa anon/publishable.';
  }
  return null;
}

export function getSupabaseClient(url: string, anonKey: string): SupabaseClient | null {
  if (validateSupabaseConfig(url, anonKey) !== null) return null;
  const cleanUrl = url.trim().replace(/\/+$/, '');
  const cleanKey = anonKey.trim();
  const sig = `${cleanUrl}|${cleanKey}`;
  if (cachedClient && cachedKey === sig) return cachedClient;
  cachedClient = createClient(cleanUrl, cleanKey);
  cachedKey = sig;
  return cachedClient;
}

export async function pullAllFromSupabase(
  client: SupabaseClient,
  syncCode: string
): Promise<{
  progress?: StudyProgress;
  srsItems: SrsItem[];
  translationCache: Record<string, TranslationEntry>;
  errorLogs: ErrorLogItem[];
}> {
  const [progRes, srsRes, cacheRes, errRes] = await Promise.all([
    client.from('user_progress').select('*').eq('sync_code', syncCode).maybeSingle(),
    client.from('srs_items').select('*').eq('sync_code', syncCode),
    client.from('translation_cache').select('*').eq('sync_code', syncCode),
    client.from('error_logs').select('*').eq('sync_code', syncCode),
  ]);

  if (progRes.error) throw progRes.error;
  if (srsRes.error) throw srsRes.error;
  if (cacheRes.error) throw cacheRes.error;
  if (errRes.error) throw errRes.error;

  const rawCompleted: string[] = progRes.data?.completed_days || [];
  const completedDays = rawCompleted.filter((x) => !x.startsWith('doc:') && !x.startsWith('lesson_day:'));
  const completedDocs = rawCompleted.filter((x) => x.startsWith('doc:'));
  const dayToken = rawCompleted.find((x) => x.startsWith('lesson_day:'));
  const currentLessonDay = dayToken ? Math.max(1, Number(dayToken.split(':')[1]) || 1) : 1;

  const progress: StudyProgress | undefined = progRes.data
    ? {
        currentStage: progRes.data.current_stage,
        currentLessonDay,
        startDate: progRes.data.start_date,
        completedDays,
        completedDocs,
        pomodoroSessions: progRes.data.pomodoro_sessions || [],
        totalMinutes: progRes.data.total_minutes || 0,
        updatedAt: progRes.data.updated_at,
      }
    : undefined;

  const srsItems: SrsItem[] = (srsRes.data || []).map((row) => ({
    id: row.id,
    type: row.type,
    front: row.front,
    back: row.back,
    example: row.example || '',
    structureNote: row.structure_note || '',
    stepIndex: row.step_index,
    nextReviewDate: row.next_review_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const translationCache: Record<string, TranslationEntry> = {};
  (cacheRes.data || []).forEach((row) => {
    translationCache[row.normalized_key] = {
      normalizedKey: row.normalized_key,
      originalText: row.original_text,
      translation: row.translation,
      structureAnalysis: row.structure_analysis || '',
      vocabNotes: row.vocab_notes || '',
      createdAt: row.created_at,
    };
  });

  const errorLogs: ErrorLogItem[] = (errRes.data || []).map((row) => ({
    id: row.id,
    skill: row.skill,
    errorType: row.error_type,
    source: row.source || '',
    note: row.note,
    fixStrategy: row.fix_strategy || '',
    createdAt: row.created_at,
  }));

  return { progress, srsItems, translationCache, errorLogs };
}

export async function pushProgressToSupabase(
  client: SupabaseClient,
  syncCode: string,
  progress: StudyProgress
) {
  const packedCompleted = Array.from(
    new Set([
      ...(progress.completedDays || []),
      ...(progress.completedDocs || []),
      `lesson_day:${progress.currentLessonDay || 1}`,
    ])
  );
  const { error } = await client.from('user_progress').upsert({
    sync_code: syncCode,
    current_stage: progress.currentStage,
    start_date: progress.startDate,
    completed_days: packedCompleted,
    pomodoro_sessions: progress.pomodoroSessions,
    total_minutes: progress.totalMinutes,
    updated_at: progress.updatedAt,
  });
  if (error) throw error;
}

export async function upsertSrsItemToSupabase(
  client: SupabaseClient,
  syncCode: string,
  item: SrsItem
) {
  const { error } = await client.from('srs_items').upsert({
    id: item.id,
    sync_code: syncCode,
    type: item.type,
    front: item.front,
    back: item.back,
    example: item.example || '',
    structure_note: item.structureNote || '',
    step_index: item.stepIndex,
    next_review_date: item.nextReviewDate,
    created_at: item.createdAt,
    updated_at: item.updatedAt,
  });
  if (error) throw error;
}

export async function deleteSrsItemFromSupabase(
  client: SupabaseClient,
  syncCode: string,
  id: string
) {
  const { error } = await client
    .from('srs_items')
    .delete()
    .eq('id', id)
    .eq('sync_code', syncCode);
  if (error) throw error;
}

export async function upsertTranslationCacheToSupabase(
  client: SupabaseClient,
  syncCode: string,
  entry: TranslationEntry
) {
  const { error } = await client.from('translation_cache').upsert({
    normalized_key: entry.normalizedKey,
    sync_code: syncCode,
    original_text: entry.originalText,
    translation: entry.translation,
    structure_analysis: entry.structureAnalysis,
    vocab_notes: entry.vocabNotes,
    created_at: entry.createdAt,
  });
  if (error) throw error;
}

export async function upsertErrorLogToSupabase(
  client: SupabaseClient,
  syncCode: string,
  item: ErrorLogItem
) {
  const { error } = await client.from('error_logs').upsert({
    id: item.id,
    sync_code: syncCode,
    skill: item.skill,
    error_type: item.errorType,
    source: item.source,
    note: item.note,
    fix_strategy: item.fixStrategy,
    created_at: item.createdAt,
  });
  if (error) throw error;
}

export async function upsertManySrsToSupabase(
  client: SupabaseClient,
  syncCode: string,
  items: SrsItem[]
) {
  if (items.length === 0) return;
  const rows = items.map((item) => ({
    id: item.id,
    sync_code: syncCode,
    type: item.type,
    front: item.front,
    back: item.back,
    example: item.example || '',
    structure_note: item.structureNote || '',
    step_index: item.stepIndex,
    next_review_date: item.nextReviewDate,
    created_at: item.createdAt,
    updated_at: item.updatedAt,
  }));
  const { error } = await client.from('srs_items').upsert(rows);
  if (error) throw error;
}

export async function upsertManyCacheToSupabase(
  client: SupabaseClient,
  syncCode: string,
  entries: TranslationEntry[]
) {
  if (entries.length === 0) return;
  const rows = entries.map((entry) => ({
    normalized_key: entry.normalizedKey,
    sync_code: syncCode,
    original_text: entry.originalText,
    translation: entry.translation,
    structure_analysis: entry.structureAnalysis,
    vocab_notes: entry.vocabNotes,
    created_at: entry.createdAt,
  }));
  const { error } = await client.from('translation_cache').upsert(rows);
  if (error) throw error;
}

export async function upsertManyErrorLogsToSupabase(
  client: SupabaseClient,
  syncCode: string,
  items: ErrorLogItem[]
) {
  if (items.length === 0) return;
  const rows = items.map((item) => ({
    id: item.id,
    sync_code: syncCode,
    skill: item.skill,
    error_type: item.errorType,
    source: item.source,
    note: item.note,
    fix_strategy: item.fixStrategy,
    created_at: item.createdAt,
  }));
  const { error } = await client.from('error_logs').upsert(rows);
  if (error) throw error;
}

export async function deleteErrorLogFromSupabase(
  client: SupabaseClient,
  syncCode: string,
  id: string
) {
  const { error } = await client
    .from('error_logs')
    .delete()
    .eq('id', id)
    .eq('sync_code', syncCode);
  if (error) throw error;
}
