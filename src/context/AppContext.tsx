import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  ErrorLogItem,
  ExamAttempt,
  PomodoroMode,
  SrsItem,
  StudyProgress,
  TranslationEntry,
  UserSettings,
} from '../types';
import { STARTER_SRS_ITEMS } from '../data/roadmapData';
import { advanceSrsItem, getTodayISO, resetSrsItem, gradeSrsItem, type SrsGrade } from '../services/srs';
import {
  BACKUP_VERSION,
  collectLocalStudyData,
  parseBackup,
  restoreLocalStudyData,
} from '../services/backup';
import {
  deleteErrorLogFromSupabase,
  deleteSrsItemFromSupabase,
  formatSupabaseError,
  getSupabaseClient,
  pullAllFromSupabase,
  pushProgressToSupabase,
  upsertErrorLogToSupabase,
  upsertManyCacheToSupabase,
  upsertManyErrorLogsToSupabase,
  upsertManySrsToSupabase,
  upsertSrsItemToSupabase,
  upsertTranslationCacheToSupabase,
  validateSupabaseConfig,
} from '../services/supabaseSync';
import { minutesForWeek, weekOf } from '../services/weekPlan';
import { resetTodayLesson } from '../services/studyLog';
import { syncStudy } from '../services/studySync';
import { mergeErrorLogs, mergeProgress, mergeSrs, NEVER } from '../services/syncMerge';

const STORAGE_KEYS = {
  settings: 'ielts_mastery_settings_v1',
  progress: 'ielts_mastery_progress_v1',
  srs: 'ielts_mastery_srs_v1',
  translationCache: 'ielts_mastery_translation_cache_v1',
  errorLogs: 'ielts_mastery_error_logs_v1',
  examHistory: 'ielts_mastery_exam_history_v1',
};

const DEFAULT_SETTINGS: UserSettings = {
  geminiApiKey: '',
  geminiModel: 'gemini-4-hydrogen',
  supabaseUrl: '',
  supabaseAnonKey: '',
  syncCode: 'default-learner',
  darkMode: false,
  studyReminderTime: '20:00',
  dailyMinutes: 60,
  showVietnamese: false,
};

const DEFAULT_PROGRESS: StudyProgress = {
  currentStage: 1,
  currentLessonDay: 1,
  startDate: getTodayISO(),
  completedDays: [],
  completedDocs: [],
  pomodoroSessions: [],
  totalMinutes: 0,
  // Chưa học gì thì không được tính là bản mới hơn khi đồng bộ.
  updatedAt: NEVER,
};

const syncable = (e: ErrorLogItem) => e.skill === 'Reading' || e.skill === 'Listening';

/** Mã các mục đã xóa trên máy này, để đồng bộ không mang chúng về lại. */
const DELETED_KEY = 'ielts_mastery_deleted_v1';
const readDeleted = (): Set<string> => { const v = loadJson<unknown>(DELETED_KEY, []); return new Set(Array.isArray(v) ? v : []); };
const rememberDeleted = (id: string) => localStorage.setItem(DELETED_KEY, JSON.stringify([...readDeleted(), id].slice(-1000)));

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'offline';

interface AppContextValue {
  settings: UserSettings;
  updateSettings: (partial: Partial<UserSettings>) => void;
  progress: StudyProgress;
  setStage: (stage: 1 | 2 | 3 | 4) => void;
  toggleDayCompleted: (dateISO?: string) => void;
  toggleDocCompleted: (docId: string) => void;
  completeCurrentLessonDay: (minutesLogged?: number) => void;
  /** Nhảy tới một bài trong lộ trình. Bài đã học, thẻ từ và sổ lỗi giữ nguyên. */
  startAtLesson: (lessonNumber: number) => void;
  logPomodoro: (minutes: number, mode: PomodoroMode) => void;
  srsItems: SrsItem[];
  addSrsItem: (item: Omit<SrsItem, 'id' | 'stepIndex' | 'nextReviewDate' | 'createdAt' | 'updatedAt'> & Partial<Pick<SrsItem, 'stepIndex' | 'nextReviewDate'>>) => void;
  gradeSrs: (id: string, grade: SrsGrade, ms?: number) => void;
  reviewSrsItem: (id: string, remembered: boolean) => void;
  deleteSrsItem: (id: string) => void;
  translationCache: Record<string, TranslationEntry>;
  saveTranslationCache: (entry: TranslationEntry) => void;
  errorLogs: ErrorLogItem[];
  addErrorLog: (log: Omit<ErrorLogItem, 'id' | 'createdAt'>) => void;
  deleteErrorLog: (id: string) => void;
  examHistory: ExamAttempt[];
  /** external: đề làm ngoài web, đồng hồ của web chưa đếm nên phải cộng số phút. */
  recordExamAttempt: (attempt: Omit<ExamAttempt, 'id' | 'date' | 'createdAt'> & { date?: string }, external?: boolean) => void;
  deleteExamAttempt: (id: string) => void;
  syncStatus: SyncStatus;
  storageFull: boolean;
  lastSyncMessage: string;
  todayActiveSeconds: number;
  isStudyingActive: boolean;
  syncNow: () => Promise<void>;
  exportBackupJson: () => void;
  importBackupJson: (jsonStr: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stored, setSettings] = useState<UserSettings>(() => {
    const saved = loadJson<Partial<UserSettings>>(STORAGE_KEYS.settings, {});
    // Bản cũ luôn lưu sẵn 60 dù chưa ai bấm, nên chỉ 30 hoặc 90 mới chắc là tự chọn.
    return { ...DEFAULT_SETTINGS, autoMinutes: (saved.dailyMinutes ?? 60) === 60, ...saved };
  });
  const [progress, setProgress] = useState<StudyProgress>(() => {
    const loaded = loadJson(STORAGE_KEYS.progress, DEFAULT_PROGRESS);
    return {
      ...DEFAULT_PROGRESS,
      ...loaded,
      currentLessonDay: loaded.currentLessonDay || 1,
      completedDocs: loaded.completedDocs || [],
    };
  });
  const settings = useMemo<UserSettings>(
    () => (stored.autoMinutes ? { ...stored, dailyMinutes: minutesForWeek(weekOf(progress.currentLessonDay || 1)) } : stored),
    [stored, progress.currentLessonDay]
  );
  const [srsItems, setSrsItems] = useState<SrsItem[]>(() =>
    loadJson(STORAGE_KEYS.srs, STARTER_SRS_ITEMS)
  );
  const [translationCache, setTranslationCache] = useState<Record<string, TranslationEntry>>(() =>
    loadJson(STORAGE_KEYS.translationCache, {})
  );
  const [errorLogs, setErrorLogs] = useState<ErrorLogItem[]>(() =>
    loadJson(STORAGE_KEYS.errorLogs, [])
  );
  const [examHistory, setExamHistory] = useState<ExamAttempt[]>(() =>
    loadJson(STORAGE_KEYS.examHistory, [])
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncMessage, setLastSyncMessage] = useState<string>('');
  const latest = useRef({ progress, srsItems, translationCache, errorLogs });
  latest.current = { progress, srsItems, translationCache, errorLogs };
  const syncRun = useRef(0);
  // Chỉ đẩy tiến độ lên sau khi đã lấy về được một lần, để máy mới lúc mất mạng không đè bản trên mạng.
  const pulledFor = useRef('');

  // Automatic Activity-Aware Study Timer (tự động tính giờ khi đang học, tự tạm dừng khi rời màn hình/idle 90s)
  const [todayActiveSeconds, setTodayActiveSeconds] = useState<number>(() => {
    const key = `ielts_active_sec_${getTodayISO()}`;
    return Number(localStorage.getItem(key) || '0');
  });
  const [isStudyingActive, setIsStudyingActive] = useState<boolean>(true);

  useEffect(() => {
    let lastActivity = Date.now();
    const markActive = () => {
      lastActivity = Date.now();
      if (document.visibilityState === 'visible') {
        setIsStudyingActive(true);
      }
    };
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));
    document.addEventListener('visibilitychange', markActive);

    const ticker = window.setInterval(() => {
      const idleMs = Date.now() - lastActivity;
      const visible = document.visibilityState === 'visible';
      // Đang làm đề thì ngồi đọc hoặc nghe lâu không chạm máy vẫn là đang học.
      const idleLimit = document.querySelector('[data-studying]') ? 600_000 : 90_000;
      if (visible && idleMs < idleLimit) {
        setIsStudyingActive(true);
        // Đọc lại theo ngày hiện tại mỗi giây: qua nửa đêm thì tự về 0.
        const key = `ielts_active_sec_${getTodayISO()}`;
        const next = (Number(localStorage.getItem(key)) || 0) + 1;
        localStorage.setItem(key, String(next));
        setTodayActiveSeconds(next);
        if (next % 60 === 0) {
          setProgress((p) => ({ ...p, totalMinutes: p.totalMinutes + 1, updatedAt: new Date().toISOString() }));
        }
      } else {
        setIsStudyingActive(false);
      }
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, markActive));
      document.removeEventListener('visibilitychange', markActive);
      clearInterval(ticker);
    };
  }, []);

  // Apply Dark Mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [settings.darkMode]);

  // Hết chỗ lưu thì báo, không để cả trang bị sập.
  const [storageFull, setStorageFull] = useState(false);
  const persist = (key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setStorageFull(false);
    } catch {
      setStorageFull(true);
    }
  };
  useEffect(() => {
    persist(STORAGE_KEYS.settings, stored);
  }, [stored]);
  useEffect(() => {
    persist(STORAGE_KEYS.progress, progress);
  }, [progress]);
  useEffect(() => {
    persist(STORAGE_KEYS.srs, srsItems);
  }, [srsItems]);
  useEffect(() => {
    persist(STORAGE_KEYS.translationCache, translationCache);
  }, [translationCache]);
  useEffect(() => {
    persist(STORAGE_KEYS.errorLogs, errorLogs);
  }, [errorLogs]);
  useEffect(() => {
    persist(STORAGE_KEYS.examHistory, examHistory);
  }, [examHistory]);

  // Mở web ở hai tab: tab kia vừa lưu gì thì nhận luôn, để lần lưu sau của tab này không đè mất.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.newValue || e.storageArea !== localStorage) return;
      let value: never;
      try { value = JSON.parse(e.newValue) as never; } catch { return; }
      if (e.key === STORAGE_KEYS.progress) setProgress(value);
      else if (e.key === STORAGE_KEYS.srs) setSrsItems(value);
      else if (e.key === STORAGE_KEYS.translationCache) setTranslationCache(value);
      else if (e.key === STORAGE_KEYS.errorLogs) setErrorLogs(value);
      else if (e.key === STORAGE_KEYS.examHistory) setExamHistory(value);
      else if (e.key === STORAGE_KEYS.settings) setSettings(value);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const getClient = useCallback(() => {
    return getSupabaseClient(settings.supabaseUrl, settings.supabaseAnonKey);
  }, [settings.supabaseUrl, settings.supabaseAnonKey]);

  const syncTarget = [settings.supabaseUrl, settings.supabaseAnonKey, settings.syncCode].join('|');

  const syncNow = useCallback(async () => {
    const configErr = validateSupabaseConfig(settings.supabaseUrl, settings.supabaseAnonKey);
    if (configErr) {
      setSyncStatus('error');
      setLastSyncMessage(configErr);
      return;
    }
    const client = getClient();
    if (!client) {
      setSyncStatus('offline');
      setLastSyncMessage('Chưa cấu hình Supabase URL/Key (đang lưu cục bộ).');
      return;
    }
    const code = settings.syncCode || 'default-learner';
    setSyncStatus('syncing');
    const run = ++syncRun.current;
    try {
      const remote = await pullAllFromSupabase(client, code);
      // Đã đổi mã, khôi phục bản sao lưu hoặc bấm đồng bộ lần nữa: bỏ kết quả của lượt cũ.
      if (run !== syncRun.current) return;
      pulledFor.current = syncTarget;
      // Trong lúc chờ mạng có thể đã học thêm, nên gộp với dữ liệu mới nhất chứ không phải lúc bấm.
      const now = latest.current;
      const deleted = readDeleted();

      const remoteProgress = remote.progress;
      if (remoteProgress) setProgress((p) => mergeProgress(p, remoteProgress));
      setSrsItems((list) => mergeSrs(list, remote.srsItems, deleted));
      setTranslationCache((cache) => ({ ...remote.translationCache, ...cache }));
      setErrorLogs((list) => mergeErrorLogs(list, remote.errorLogs, deleted));

      await pushProgressToSupabase(client, code, remoteProgress ? mergeProgress(now.progress, remoteProgress) : now.progress);
      const remoteSrs = new Map(remote.srsItems.map((r) => [r.id, r]));
      await upsertManySrsToSupabase(client, code, now.srsItems.filter((item) => {
        const r = remoteSrs.get(item.id);
        return !r || item.updatedAt > r.updatedAt;
      }));
      await upsertManyCacheToSupabase(client, code, Object.values(now.translationCache).filter((c) => !remote.translationCache[c.normalizedKey]));
      const remoteErrors = new Set(remote.errorLogs.map((r) => r.id));
      await upsertManyErrorLogsToSupabase(client, code, now.errorLogs.filter((e) => !remoteErrors.has(e.id) && syncable(e)));
      // Lần xóa trước chưa tới được mạng thì xóa lại.
      await Promise.all([
        ...remote.srsItems.filter((r) => deleted.has(r.id)).map((r) => deleteSrsItemFromSupabase(client, code, r.id)),
        ...remote.errorLogs.filter((r) => deleted.has(r.id)).map((r) => deleteErrorLogFromSupabase(client, code, r.id)),
      ]);
      if (run !== syncRun.current) return;
      const study = await syncStudy(client, code, () => run !== syncRun.current);
      if (run !== syncRun.current) return;

      setSyncStatus('synced');
      setLastSyncMessage(`Đã đồng bộ 2 chiều lúc ${new Date().toLocaleTimeString('vi-VN')}${study === 'missing-table' ? '. Bài viết, nhật ký học và nghe thêm chưa đồng bộ: dự án Supabase cần chạy thêm file schema-v2.sql' : ''}`);
    } catch (err) {
      if (run !== syncRun.current) return;
      setSyncStatus('error');
      setLastSyncMessage(formatSupabaseError(err));
    }
  }, [getClient, settings.supabaseUrl, settings.supabaseAnonKey, settings.syncCode]);

  // Initial pull if Supabase is configured
  useEffect(() => {
    if (settings.supabaseUrl && settings.supabaseAnonKey) {
      syncNow();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.supabaseUrl, settings.supabaseAnonKey, settings.syncCode]);

  useEffect(() => {
    if (!settings.supabaseUrl || !settings.supabaseAnonKey) return;
    const retry = () => { if (pulledFor.current !== syncTarget) void syncNow(); };
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [syncNow, syncTarget, settings.supabaseUrl, settings.supabaseAnonKey]);

  // Rời trang là lúc vừa học xong: gửi bài viết và nhật ký lên. Lỗi mạng thì lần mở sau gửi lại.
  useEffect(() => {
    const send = () => {
      const client = getClient();
      if (document.visibilityState !== 'hidden' || !client || pulledFor.current !== syncTarget) return;
      const run = syncRun.current;
      syncStudy(client, settings.syncCode || 'default-learner', () => run !== syncRun.current).catch(() => {});
    };
    document.addEventListener('visibilitychange', send);
    return () => document.removeEventListener('visibilitychange', send);
  }, [getClient, syncTarget, settings.syncCode]);

  const updateSettings = (partial: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...(partial.dailyMinutes ? { autoMinutes: false } : {}), ...partial }));
  };

  const syncProgress = (next: StudyProgress) => {
    const client = getClient();
    if (client && pulledFor.current === syncTarget) {
      pushProgressToSupabase(client, settings.syncCode || 'default-learner', next).catch(() => {});
    }
  };

  const setStage = (stage: 1 | 2 | 3 | 4) => {
    setProgress((prev) => {
      const next = { ...prev, currentStage: stage, updatedAt: new Date().toISOString() };
      syncProgress(next);
      return next;
    });
  };

  const toggleDayCompleted = (dateISO = getTodayISO()) => {
    setProgress((prev) => {
      const exists = prev.completedDays.includes(dateISO);
      const completedDays = exists
        ? prev.completedDays.filter((d) => d !== dateISO)
        : [...prev.completedDays, dateISO];
      const next = { ...prev, completedDays, updatedAt: new Date().toISOString() };
      syncProgress(next);
      return next;
    });
  };

  const toggleDocCompleted = (docId: string) => {
    setProgress((prev) => {
      const currentDocs = prev.completedDocs || [];
      const exists = currentDocs.includes(docId);
      const completedDocs = exists
        ? currentDocs.filter((d) => d !== docId)
        : [...currentDocs, docId];
      const next = { ...prev, completedDocs, updatedAt: new Date().toISOString() };
      syncProgress(next);
      return next;
    });
  };

  const completeCurrentLessonDay = (minutesLogged = 90) => {
    setProgress((prev) => {
      const today = getTodayISO();
      const completedDays = prev.completedDays.includes(today)
        ? prev.completedDays
        : [...prev.completedDays, today];
      const nextDay = Math.min(252, (prev.currentLessonDay || 1) + 1);
      const nextStage = nextDay <= 56 ? 1 : nextDay <= 140 ? 2 : nextDay <= 224 ? 3 : 4;
      const next: StudyProgress = {
        ...prev,
        currentLessonDay: nextDay,
        currentStage: nextStage,
        completedDays,
        totalMinutes: prev.totalMinutes + minutesLogged,
        updatedAt: new Date().toISOString(),
      };
      syncProgress(next);
      return next;
    });
  };

  const startAtLesson = (lessonNumber: number) => {
    const day = Math.min(252, Math.max(1, Math.round(lessonNumber)));
    resetTodayLesson();
    setProgress((prev) => {
      const next: StudyProgress = { ...prev, resetAt: new Date().toISOString(), currentLessonDay: day, currentStage: day <= 56 ? 1 : day <= 140 ? 2 : day <= 224 ? 3 : 4, updatedAt: new Date().toISOString() };
      syncProgress(next);
      return next;
    });
  };

  const logPomodoro = (minutes: number, mode: PomodoroMode) => {
    setProgress((prev) => {
      const today = getTodayISO();
      const session = {
        id: `pomo-${Date.now()}`,
        date: today,
        minutes,
        mode,
        stage: prev.currentStage,
      };
      const completedDays = prev.completedDays.includes(today)
        ? prev.completedDays
        : [...prev.completedDays, today];
      const next: StudyProgress = {
        ...prev,
        completedDays,
        pomodoroSessions: [session, ...prev.pomodoroSessions],
        totalMinutes: prev.totalMinutes + minutes,
        updatedAt: new Date().toISOString(),
      };
      syncProgress(next);
      return next;
    });
  };

  const addSrsItem: AppContextValue['addSrsItem'] = (item) => {
    const now = new Date().toISOString();
    const newItem: SrsItem = {
      stepIndex: 0,
      nextReviewDate: getTodayISO(),
      ...item,
      id: `srs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    };
    setSrsItems((prev) => [newItem, ...prev]);
    const client = getClient();
    if (client) {
      upsertSrsItemToSupabase(client, settings.syncCode || 'default-learner', newItem).catch(
        () => {}
      );
    }
  };

  const reviewSrsItem = (id: string, remembered: boolean) => updateSrs(id, (item) => (remembered ? advanceSrsItem(item) : resetSrsItem(item)));
  const gradeSrs: AppContextValue['gradeSrs'] = (id, grade, ms) => updateSrs(id, (item) => gradeSrsItem(item, grade, ms));

  const updateSrs = (id: string, change: (item: SrsItem) => SrsItem) => {
    setSrsItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = change(item);
        const client = getClient();
        if (client) {
          upsertSrsItemToSupabase(client, settings.syncCode || 'default-learner', updated).catch(
            () => {}
          );
        }
        return updated;
      })
    );
  };

  const deleteSrsItem = (id: string) => {
    rememberDeleted(id);
    setSrsItems((prev) => prev.filter((i) => i.id !== id));
    const client = getClient();
    if (client) {
      deleteSrsItemFromSupabase(client, settings.syncCode || 'default-learner', id).catch(() => {});
    }
  };

  const saveTranslationCache = (entry: TranslationEntry) => {
    setTranslationCache((prev) => ({ ...prev, [entry.normalizedKey]: entry }));
    const client = getClient();
    if (client) {
      upsertTranslationCacheToSupabase(
        client,
        settings.syncCode || 'default-learner',
        entry
      ).catch(() => {});
    }
  };

  const addErrorLog: AppContextValue['addErrorLog'] = (log) => {
    const item: ErrorLogItem = {
      ...log,
      id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setErrorLogs((prev) => [item, ...prev]);
    const client = getClient();
    // Bảng trên mạng chỉ nhận lỗi Nghe và Đọc, lỗi Viết và Nói giữ trên máy.
    if (client && syncable(item)) {
      upsertErrorLogToSupabase(client, settings.syncCode || 'default-learner', item).catch(
        () => {}
      );
    }
  };

  const deleteErrorLog = (id: string) => {
    rememberDeleted(id);
    setErrorLogs((prev) => prev.filter((e) => e.id !== id));
    const client = getClient();
    if (client) {
      deleteErrorLogFromSupabase(client, settings.syncCode || 'default-learner', id).catch(
        () => {}
      );
    }
  };

  const recordExamAttempt: AppContextValue['recordExamAttempt'] = (attempt, external = false) => {
    const today = getTodayISO();
    const minutes = Math.max(0, Math.round(attempt.durationMinutes || 0));
    const item: ExamAttempt = {
      ...attempt,
      date: attempt.date || today,
      durationMinutes: minutes,
      id: `exam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setExamHistory((prev) => [item, ...prev]);

    if (external && minutes > 0 && item.date === today) {
      const key = `ielts_active_sec_${today}`;
      const next = (Number(localStorage.getItem(key)) || 0) + minutes * 60;
      localStorage.setItem(key, String(next));
      setTodayActiveSeconds(next);
    }

    setProgress((prev) => {
      const qualifiesStreak = minutes >= 15 && !prev.completedDays.includes(item.date);
      const completedDays = qualifiesStreak ? [...prev.completedDays, item.date] : prev.completedDays;
      const next: StudyProgress = {
        ...prev,
        completedDays,
        totalMinutes: prev.totalMinutes + (external ? minutes : 0),
        updatedAt: new Date().toISOString(),
      };
      syncProgress(next);
      return next;
    });
  };

  const deleteExamAttempt = (id: string) => {
    setExamHistory((prev) => prev.filter((e) => e.id !== id));
  };

  const exportBackupJson = () => {
    const payload = {
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      progress,
      srsItems,
      translationCache,
      errorLogs,
      examHistory,
      local: collectLocalStudyData(localStorage),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ielts-mastery-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackupJson = (jsonStr: string) => {
    const data = parseBackup(jsonStr);
    restoreLocalStudyData(localStorage, data.local);
    syncRun.current++;
    localStorage.removeItem(DELETED_KEY);
    if (data.progress) setProgress({ ...DEFAULT_PROGRESS, ...(data.progress as Partial<StudyProgress>) });
    if (Array.isArray(data.srsItems)) setSrsItems(data.srsItems as SrsItem[]);
    if (data.translationCache) {
      setTranslationCache(data.translationCache as Record<string, TranslationEntry>);
    }
    if (Array.isArray(data.errorLogs)) setErrorLogs(data.errorLogs as ErrorLogItem[]);
    if (Array.isArray(data.examHistory)) setExamHistory(data.examHistory as ExamAttempt[]);
  };

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        progress,
        setStage,
        toggleDayCompleted,
        toggleDocCompleted,
        completeCurrentLessonDay,
        startAtLesson,
        logPomodoro,
        srsItems,
        addSrsItem,
        reviewSrsItem,
        gradeSrs,
        deleteSrsItem,
        translationCache,
        saveTranslationCache,
        errorLogs,
        addErrorLog,
        deleteErrorLog,
        examHistory,
        recordExamAttempt,
        deleteExamAttempt,
        syncStatus,
        storageFull,
        lastSyncMessage,
        todayActiveSeconds,
        isStudyingActive,
        syncNow,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
