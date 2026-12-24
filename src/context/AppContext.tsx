import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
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
  updatedAt: new Date().toISOString(),
};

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
  recordExamAttempt: (attempt: Omit<ExamAttempt, 'id' | 'date' | 'createdAt'> & { date?: string }) => void;
  deleteExamAttempt: (id: string) => void;
  syncStatus: SyncStatus;
  lastSyncMessage: string;
  todayActiveSeconds: number;
  isStudyingActive: boolean;
  syncNow: () => Promise<void>;
  exportBackupJson: () => void;
  importBackupJson: (jsonStr: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<UserSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJson<Partial<UserSettings>>(STORAGE_KEYS.settings, {}),
  }));
  const [progress, setProgress] = useState<StudyProgress>(() => {
    const loaded = loadJson(STORAGE_KEYS.progress, DEFAULT_PROGRESS);
    return {
      ...DEFAULT_PROGRESS,
      ...loaded,
      currentLessonDay: loaded.currentLessonDay || 1,
      completedDocs: loaded.completedDocs || [],
    };
  });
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
      if (visible && idleMs < 90_000) {
        setIsStudyingActive(true);
        setTodayActiveSeconds((prev) => {
          const next = prev + 1;
          const key = `ielts_active_sec_${getTodayISO()}`;
          localStorage.setItem(key, String(next));
          if (next % 60 === 0) {
            setProgress((p) => ({
              ...p,
              totalMinutes: p.totalMinutes + 1,
              updatedAt: new Date().toISOString(),
            }));
          }
          return next;
        });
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

  // Persist locally
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
  }, [progress]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.srs, JSON.stringify(srsItems));
  }, [srsItems]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.translationCache, JSON.stringify(translationCache));
  }, [translationCache]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.errorLogs, JSON.stringify(errorLogs));
  }, [errorLogs]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.examHistory, JSON.stringify(examHistory));
  }, [examHistory]);

  const getClient = useCallback(() => {
    return getSupabaseClient(settings.supabaseUrl, settings.supabaseAnonKey);
  }, [settings.supabaseUrl, settings.supabaseAnonKey]);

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
    try {
      const remote = await pullAllFromSupabase(client, code);

      // 1. Progress: two-way
      if (remote.progress && remote.progress.updatedAt > progress.updatedAt) {
        setProgress(remote.progress);
      } else {
        await pushProgressToSupabase(client, code, progress);
      }

      // 2. SRS Items: merge & push local-only/newer
      const srsMap = new Map<string, SrsItem>();
      srsItems.forEach((i) => srsMap.set(i.id, i));
      const remoteSrsMap = new Map(remote.srsItems.map((r) => [r.id, r]));
      remote.srsItems.forEach((r) => {
        const existing = srsMap.get(r.id);
        if (!existing || r.updatedAt > existing.updatedAt) {
          // Bảng trên mạng chưa có cột audio và tốc độ, nên giữ phần đó từ bản trên máy.
          srsMap.set(r.id, { ...r, audio: existing?.audio, pos: existing?.pos, lastMs: existing?.lastMs });
        }
      });
      const mergedSrs = Array.from(srsMap.values());
      setSrsItems(mergedSrs);
      const toPushSrs = mergedSrs.filter((item) => {
        const r = remoteSrsMap.get(item.id);
        return !r || item.updatedAt > r.updatedAt;
      });
      await upsertManySrsToSupabase(client, code, toPushSrs);

      // 3. translationCache: merge & push local-only
      const mergedCache = { ...remote.translationCache, ...translationCache };
      setTranslationCache(mergedCache);
      const toPushCache = Object.values(mergedCache).filter(
        (c) => !remote.translationCache[c.normalizedKey]
      );
      await upsertManyCacheToSupabase(client, code, toPushCache);

      // 4. ErrorLogs: merge & push local-only
      const errMap = new Map<string, ErrorLogItem>();
      errorLogs.forEach((e) => errMap.set(e.id, e));
      const remoteErrIds = new Set(remote.errorLogs.map((r) => r.id));
      remote.errorLogs.forEach((r) => errMap.set(r.id, r));
      const mergedErrors = Array.from(errMap.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
      setErrorLogs(mergedErrors);
      const toPushErrors = mergedErrors.filter((e) => !remoteErrIds.has(e.id));
      await upsertManyErrorLogsToSupabase(client, code, toPushErrors);

      setSyncStatus('synced');
      setLastSyncMessage(`Đã đồng bộ 2 chiều lúc ${new Date().toLocaleTimeString('vi-VN')}`);
    } catch (err) {
      setSyncStatus('error');
      setLastSyncMessage(formatSupabaseError(err));
    }
  }, [getClient, settings.supabaseUrl, settings.supabaseAnonKey, settings.syncCode, progress, srsItems, translationCache, errorLogs]);

  // Initial pull if Supabase is configured
  useEffect(() => {
    if (settings.supabaseUrl && settings.supabaseAnonKey) {
      syncNow();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.supabaseUrl, settings.supabaseAnonKey, settings.syncCode]);

  const updateSettings = (partial: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const syncProgress = (next: StudyProgress) => {
    const client = getClient();
    if (client) {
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
    if (client) {
      upsertErrorLogToSupabase(client, settings.syncCode || 'default-learner', item).catch(
        () => {}
      );
    }
  };

  const deleteErrorLog = (id: string) => {
    setErrorLogs((prev) => prev.filter((e) => e.id !== id));
    const client = getClient();
    if (client) {
      deleteErrorLogFromSupabase(client, settings.syncCode || 'default-learner', id).catch(
        () => {}
      );
    }
  };

  const recordExamAttempt: AppContextValue['recordExamAttempt'] = (attempt) => {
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

    if (minutes > 0 && item.date === today) {
      setTodayActiveSeconds((prev) => {
        const next = prev + minutes * 60;
        localStorage.setItem(`ielts_active_sec_${today}`, String(next));
        return next;
      });
    }

    setProgress((prev) => {
      const qualifiesStreak = minutes >= 15 && !prev.completedDays.includes(item.date);
      const completedDays = qualifiesStreak ? [...prev.completedDays, item.date] : prev.completedDays;
      const next: StudyProgress = {
        ...prev,
        completedDays,
        totalMinutes: prev.totalMinutes + minutes,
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
