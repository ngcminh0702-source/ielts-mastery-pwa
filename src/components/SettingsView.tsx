import React, { useState } from 'react';
import { Cloud, Database, Download, Key, Moon, RefreshCw, Sun, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchAvailableGeminiModels, RECOMMENDED_GEMINI_MODELS } from '../services/gemini';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    translationCache,
    syncStatus,
    lastSyncMessage,
    syncNow,
    exportBackupJson,
    importBackupJson,
  } = useApp();

  const [fetchedModels, setFetchedModels] = useState<string[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelError, setModelError] = useState('');

  const handleLoadModels = async () => {
    setLoadingModels(true);
    setModelError('');
    try {
      const list = await fetchAvailableGeminiModels(settings.geminiApiKey);
      setFetchedModels(list);
    } catch (err) {
      setModelError(err instanceof Error ? err.message : 'Lỗi tải danh sách model');
    } finally {
      setLoadingModels(false);
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importBackupJson(String(reader.result));
        alert('Khôi phục dữ liệu thành công!');
      } catch {
        alert('File backup JSON không hợp lệ.');
      }
    };
    reader.readAsText(file);
  };

  const cacheEntries = Object.values(translationCache);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Appearance & Reminder */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-lg font-bold">Giao diện & Nhắc học</h2>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-sm">Chế độ tối (Dark Mode)</div>
            <div className="text-xs text-slate-400">Bảo vệ mắt khi học 90 phút buổi tối</div>
          </div>
          <button
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold"
          >
            {settings.darkMode ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
            {settings.darkMode ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm">Giờ học mỗi tối (dùng khi xuất file .ics)</div>
          </div>
          <input
            type="time"
            value={settings.studyReminderTime}
            onChange={(e) => updateSettings({ studyReminderTime: e.target.value })}
            className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-sm outline-none"
          />
        </div>
      </div>

      {/* Gemini API Config */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Key className="w-5 h-5 text-indigo-400" />
          Cấu hình Gemini AI
        </h2>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400">Gemini API Key</label>
          <input
            type="password"
            value={settings.geminiApiKey}
            onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
            placeholder="AIzaSy..."
            className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-400">Model Gemini đang dùng</label>
            <button
              onClick={handleLoadModels}
              disabled={loadingModels}
              className="text-xs text-indigo-400 hover:underline"
            >
              {loadingModels ? 'Đang tải...' : 'Tải danh sách model khả dụng từ API'}
            </button>
          </div>
          <select
            value={settings.geminiModel}
            onChange={(e) => updateSettings({ geminiModel: e.target.value })}
            className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
          >
            {RECOMMENDED_GEMINI_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
            {fetchedModels
              .filter((id) => !RECOMMENDED_GEMINI_MODELS.some((r) => r.id === id))
              .map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
          </select>
          {modelError && <div className="text-xs text-rose-400">{modelError}</div>}
        </div>
      </div>

      {/* Supabase Cloud Sync */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Cloud className="w-5 h-5 text-emerald-400" />
            Đồng bộ đám mây (Supabase)
          </h2>
          <button
            onClick={syncNow}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            Đồng bộ ngay
          </button>
        </div>

        <p className="text-xs text-slate-400">
          Chạy file <code>schema.sql</code> trong Supabase SQL Editor, sau đó dán Project URL & Anon Key vào đây để đồng bộ tự động giữa iPhone, iPad và máy tính.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-400">Supabase Project URL</label>
            <input
              value={settings.supabaseUrl}
              onChange={(e) => updateSettings({ supabaseUrl: e.target.value })}
              placeholder="https://xxxx.supabase.co"
              className="w-full mt-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-400">Supabase Anon Key</label>
            <input
              type="password"
              value={settings.supabaseAnonKey}
              onChange={(e) => updateSettings({ supabaseAnonKey: e.target.value })}
              placeholder="eyJhbGciOi..."
              className="w-full mt-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400">Mã đồng bộ cá nhân (Sync Code)</label>
          <input
            value={settings.syncCode}
            onChange={(e) => updateSettings({ syncCode: e.target.value })}
            placeholder="default-learner"
            className="w-full mt-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
          />
        </div>

        {lastSyncMessage && (
          <div className="text-xs text-slate-400">
            Trạng thái:{' '}
            <span
              className={`font-medium ${
                syncStatus === 'error' ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {lastSyncMessage}
            </span>
          </div>
        )}
      </div>

      {/* translationCache & Backup */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            Bộ nhớ đệm translationCache ({cacheEntries.length} mục)
          </h2>
          <div className="flex gap-2">
            <button
              onClick={exportBackupJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:bg-indigo-600 hover:text-white"
            >
              <Download className="w-3.5 h-3.5" /> Backup JSON
            </button>
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:bg-indigo-600 hover:text-white">
              <Upload className="w-3.5 h-3.5" /> Khôi phục JSON
              <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
            </label>
          </div>
        </div>

        <div className="max-h-48 overflow-y-auto space-y-2">
          {cacheEntries.length === 0 ? (
            <div className="text-xs text-slate-400">
              Chưa có mục nào. Bôi đen văn bản tiếng Anh bất kỳ để dịch và tự động lưu vào đây.
            </div>
          ) : (
            cacheEntries.map((c) => (
              <div
                key={c.normalizedKey}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-0.5"
              >
                <div className="font-semibold text-indigo-300">{c.originalText}</div>
                <div className="text-emerald-400">{c.translation}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
