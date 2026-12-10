import React, { useMemo, useState } from 'react';
import { AlertTriangle, Lightbulb, Plus, Search, Trash2 } from 'lucide-react';
import { SIMON_24_IDEAS } from '../data/simonIdeas';
import { useApp } from '../context/AppContext';
import { ErrorSkill } from '../types';

const ERROR_TYPES = [
  'Paraphrase (Không nhận ra từ đồng nghĩa)',
  'Distractor (Bẫy đổi ý / thông tin gây nhiễu)',
  'Spelling / Singular-Plural (Sai chính tả / số ít-nhiều)',
  'Nghe nhầm âm nối / âm cuối',
  'Suy diễn quá mức (T/F/NG)',
  'Thiếu thời gian / Đọc lướt sót từ khóa',
];

export const IdeaErrorView: React.FC = () => {
  const { errorLogs, addErrorLog, deleteErrorLog } = useApp();
  const [subTab, setSubTab] = useState<'ideas' | 'errors'>('ideas');
  const [search, setSearch] = useState('');

  // Error log form
  const [skill, setSkill] = useState<ErrorSkill>('Reading');
  const [errorType, setErrorType] = useState(ERROR_TYPES[0]);
  const [source, setSource] = useState('');
  const [note, setNote] = useState('');
  const [fixStrategy, setFixStrategy] = useState('');

  const filteredIdeas = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return SIMON_24_IDEAS;
    return SIMON_24_IDEAS.filter(
      (i) =>
        i.topic.toLowerCase().includes(q) ||
        i.keyVocab.some((v) => v.toLowerCase().includes(q)) ||
        i.causes.some((c) => c.toLowerCase().includes(q))
    );
  }, [search]);

  const errorStats = useMemo(() => {
    const map: Record<string, number> = {};
    errorLogs.forEach((e) => {
      map[e.errorType] = (map[e.errorType] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [errorLogs]);

  const handleAddError = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    addErrorLog({
      skill,
      errorType,
      source: source.trim(),
      note: note.trim(),
      fixStrategy: fixStrategy.trim(),
    });
    setSource('');
    setNote('');
    setFixStrategy('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex rounded-xl bg-slate-200 dark:bg-slate-800 p-1">
          <button
            onClick={() => setSubTab('ideas')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition ${
              subTab === 'ideas' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            Idea Matrix (24 Chủ đề Simon)
          </button>
          <button
            onClick={() => setSubTab('errors')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition ${
              subTab === 'errors' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            Error Log ({errorLogs.length})
          </button>
        </div>

        {subTab === 'ideas' && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm chủ đề hoặc từ khóa..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm outline-none"
            />
          </div>
        )}
      </div>

      {subTab === 'ideas' ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-400">
                <th className="p-3.5 w-48">Chủ đề (Topic)</th>
                <th className="p-3.5">Nguyên nhân (Causes)</th>
                <th className="p-3.5">Hệ quả (Effects)</th>
                <th className="p-3.5">Giải pháp (Solutions)</th>
                <th className="p-3.5 w-52">Từ vựng ăn điểm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredIdeas.map((idea) => (
                <tr key={idea.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 align-top">
                  <td className="p-3.5 font-bold text-indigo-400">
                    {idea.id}. {idea.topic}
                  </td>
                  <td className="p-3.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {idea.causes.map((c, idx) => (
                      <div key={idx}>• {c}</div>
                    ))}
                  </td>
                  <td className="p-3.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {idea.effects.map((ef, idx) => (
                      <div key={idx}>• {ef}</div>
                    ))}
                  </td>
                  <td className="p-3.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {idea.solutions.map((s, idx) => (
                      <div key={idx}>• {s}</div>
                    ))}
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {idea.keyVocab.map((v, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 text-[11px] font-medium"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddError}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
          >
            <h3 className="font-bold flex items-center gap-2">
              <Plus className="w-4 h-4 text-rose-400" />
              Ghi nhận lỗi sai Reading / Listening
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {(['Reading', 'Listening'] as ErrorSkill[]).map((sk) => (
                <button
                  type="button"
                  key={sk}
                  onClick={() => setSkill(sk)}
                  className={`py-2 rounded-xl text-xs font-semibold transition ${
                    skill === sk
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {sk}
                </button>
              ))}
            </div>
            <select
              value={errorType}
              onChange={(e) => setErrorType(e.target.value)}
              className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
            >
              {ERROR_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Nguồn bài (VD: Cam 18 Test 2 Q14)"
              className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
            />
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="Mô tả lỗi sai / Bẫy đã mắc..."
              className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
              required
            />
            <input
              value={fixStrategy}
              onChange={(e) => setFixStrategy(e.target.value)}
              placeholder="Cách khắc phục lần sau..."
              className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm transition"
            >
              Lưu vào Error Log
            </button>

            {errorStats.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-bold uppercase text-slate-400">
                  Thống kê dạng lỗi hay mắc
                </div>
                {errorStats.map(([type, count]) => (
                  <div key={type} className="text-xs">
                    <div className="flex justify-between mb-1">
                      <span className="truncate pr-2">{type}</span>
                      <span className="font-bold text-rose-400">{count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-rose-500 rounded-full"
                        style={{ width: `${Math.min(100, (count / errorLogs.length) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>

          <div className="lg:col-span-7 space-y-3">
            {errorLogs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-400">
                Chưa có lỗi sai nào được ghi lại. Hãy ghi chép mỗi khi làm sai câu Reading/Listening để tối ưu điểm số!
              </div>
            ) : (
              errorLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          log.skill === 'Reading'
                            ? 'bg-indigo-500/15 text-indigo-400'
                            : 'bg-cyan-500/15 text-cyan-400'
                        }`}
                      >
                        {log.skill}
                      </span>
                      <span className="text-xs font-semibold text-rose-400">{log.errorType}</span>
                      {log.source && <span className="text-xs text-slate-400">• {log.source}</span>}
                    </div>
                    <p className="text-sm">{log.note}</p>
                    {log.fixStrategy && (
                      <p className="text-xs text-emerald-400">✓ Hướng sửa: {log.fixStrategy}</p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteErrorLog(log.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 self-start"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
