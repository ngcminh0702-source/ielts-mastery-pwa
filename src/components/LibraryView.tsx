import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  BookmarkPlus,
  ExternalLink,
  FolderOpen,
  Lightbulb,
  Mic,
  PenTool,
  Plus,
  Search,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MONTHLY_HANDBOOK } from '../data/monthlyLibrary';
import {
  FIVE_ANGLE_IDEA_MATRIX,
  SPEAKING_FORMULAS,
  WRITING_TASK1_GUIDES,
  WRITING_TASK2_GUIDES,
} from '../data/writingSpeakingTheory';
import { SIMON_24_IDEAS } from '../data/simonIdeas';
import { loadDriveCurriculum } from '../services/curriculum';
import { DriveResource, ErrorSkill } from '../types';

const ERROR_TYPES = [
  'Paraphrase (Không nhận ra từ đồng nghĩa)',
  'Distractor (Bẫy đổi ý / thông tin gây nhiễu)',
  'Spelling / Singular-Plural (Sai chính tả / số ít-nhiều)',
  'Nghe nhầm âm nối / âm cuối',
  'Suy diễn quá mức (T/F/NG - Y/N/NG)',
  'Thiếu thời gian / Đọc lướt sót từ khóa',
  'Lỗi Writing (Mạo từ / S–V / Thiếu Overview)',
];

export const LibraryView: React.FC = () => {
  const { progress, addSrsItem, errorLogs, addErrorLog, deleteErrorLog } = useApp();

  const [mainTab, setMainTab] = useState<'months' | 'ws_ideas' | 'errors'>('months');
  const currentMonth = Math.min(9, Math.max(1, Math.ceil((progress.currentLessonDay || 1) / 28)));
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [globalSearch, setGlobalSearch] = useState('');

  // Writing / Speaking / Simon sub-tab
  const [wsTab, setWsTab] = useState<'task1' | 'task2' | 'ideas5' | 'simon' | 'speaking'>('task1');
  const [simonSearch, setSimonSearch] = useState('');

  // Drive resources
  const [driveDocs, setDriveDocs] = useState<DriveResource[]>([]);
  useEffect(() => {
    loadDriveCurriculum()
      .then(setDriveDocs)
      .catch(() => setDriveDocs([]));
  }, []);

  // Error Log form state
  const [skill, setSkill] = useState<ErrorSkill>('Reading');
  const [errorType, setErrorType] = useState(ERROR_TYPES[0]);
  const [source, setSource] = useState('');
  const [note, setNote] = useState('');
  const [fixStrategy, setFixStrategy] = useState('');
  const [errorSkillFilter, setErrorSkillFilter] = useState<'all' | ErrorSkill>('all');

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  };

  const activeMonthEntry = useMemo(
    () => MONTHLY_HANDBOOK.find((m) => m.month === selectedMonth) || MONTHLY_HANDBOOK[0],
    [selectedMonth]
  );

  // Global search across ALL 9 months when query is non-empty
  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;
    const grammarMatches: { month: number; rule: (typeof MONTHLY_HANDBOOK)[number]['grammarRules'][number] }[] = [];
    const vocabMatches: { month: number; item: (typeof MONTHLY_HANDBOOK)[number]['vocabBank'][number] }[] = [];
    const tacticMatches: { month: number; tactic: (typeof MONTHLY_HANDBOOK)[number]['skillTactics'][number] }[] = [];

    for (const m of MONTHLY_HANDBOOK) {
      for (const rule of m.grammarRules) {
        if (`${rule.title} ${rule.formula} ${rule.explanationVi} ${rule.exampleEn}`.toLowerCase().includes(q)) {
          grammarMatches.push({ month: m.month, rule });
        }
      }
      for (const item of m.vocabBank) {
        if (`${item.term} ${item.meaningVi} ${item.paraphrase || ''} ${item.topic} ${item.exampleEn}`.toLowerCase().includes(q)) {
          vocabMatches.push({ month: m.month, item });
        }
      }
      for (const tactic of m.skillTactics) {
        if (`${tactic.skill} ${tactic.title} ${tactic.stepsVi.join(' ')} ${tactic.trapVi}`.toLowerCase().includes(q)) {
          tacticMatches.push({ month: m.month, tactic });
        }
      }
    }
    return { grammarMatches, vocabMatches, tacticMatches };
  }, [globalSearch]);

  const monthDriveDocs = useMemo(() => {
    if (!activeMonthEntry) return [];
    const kws = activeMonthEntry.driveKeywords.map((k) => k.toLowerCase());
    return driveDocs.filter((d) => {
      const hay = `${d.folder} ${d.name}`.toLowerCase();
      return kws.some((k) => hay.includes(k));
    });
  }, [driveDocs, activeMonthEntry]);

  const filteredSimon = useMemo(() => {
    const q = simonSearch.trim().toLowerCase();
    if (!q) return SIMON_24_IDEAS;
    return SIMON_24_IDEAS.filter(
      (i) =>
        i.topic.toLowerCase().includes(q) ||
        i.keyVocab.some((v) => v.toLowerCase().includes(q)) ||
        i.causes.some((c) => c.toLowerCase().includes(q))
    );
  }, [simonSearch]);

  const errorStats = useMemo(() => {
    const map: Record<string, number> = {};
    errorLogs.forEach((e) => {
      map[e.errorType] = (map[e.errorType] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [errorLogs]);

  const filteredErrors = useMemo(
    () => (errorSkillFilter === 'all' ? errorLogs : errorLogs.filter((e) => e.skill === errorSkillFilter)),
    [errorLogs, errorSkillFilter]
  );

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
    <div className="space-y-5">
      {/* Unified Header & 3 Sub-Tabs */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Thư viện Kiến thức 9 Tháng &amp; Sổ Lỗi Sai
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tra cứu trọn bộ Ngữ pháp, Từ vựng/Paraphrase, Chiến thuật 4 kỹ năng, Tài liệu Drive &amp; Sổ lỗi tại một nơi duy nhất.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setMainTab('months')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                mainTab === 'months' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Cẩm nang 9 Tháng
            </button>
            <button
              onClick={() => setMainTab('ws_ideas')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                mainTab === 'ws_ideas' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Writing · Speaking · 24 Ideas
            </button>
            <button
              onClick={() => setMainTab('errors')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                mainTab === 'errors' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Sổ Lỗi ({errorLogs.length})
            </button>
          </div>
        </div>

        {/* Global Search Bar for Monthly Handbook */}
        {mainTab === 'months' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Tìm nhanh bất kỳ công thức, từ vựng, bẫy IELTS nào trên toàn bộ 9 tháng (vd: điều kiện, đảo ngữ, mitigate, T/F/NG, Process)..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* 9 Month Selector Pills */}
            {!globalSearch.trim() && (
              <div className="flex flex-wrap gap-1.5">
                {MONTHLY_HANDBOOK.map((m) => {
                  const active = selectedMonth === m.month;
                  const isCurrent = m.month === currentMonth;
                  return (
                    <button
                      key={m.month}
                      onClick={() => setSelectedMonth(m.month)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : isCurrent
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-400'
                          : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                      }`}
                    >
                      Tháng {m.month}
                      <span className={`ml-1 text-[10px] ${active ? 'text-indigo-100' : 'text-slate-400'}`}>
                        ({m.targetBand})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* TAB 1: CẨM NANG 9 THÁNG */}
      {mainTab === 'months' && (
        <>
          {searchResults ? (
            <div className="space-y-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Kết quả tìm kiếm cho <strong>"{globalSearch}"</strong>:{' '}
                {searchResults.grammarMatches.length} ngữ pháp · {searchResults.vocabMatches.length} từ vựng ·{' '}
                {searchResults.tacticMatches.length} chiến thuật
              </div>

              {searchResults.grammarMatches.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                    📐 Ngữ pháp khớp từ khóa
                  </h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {searchResults.grammarMatches.map(({ month, rule }, i) => (
                      <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                            Tháng {month}
                          </span>
                          <button onClick={() => speak(rule.exampleEn)} className="text-sky-500 hover:text-sky-400">
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="font-bold text-sm">{rule.title}</div>
                        <div className="text-xs font-mono bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 px-3 py-2 rounded-lg">
                          {rule.formula}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{rule.explanationVi}</p>
                        <p className="text-xs text-sky-700 dark:text-sky-300 italic">EN: {rule.exampleEn}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.vocabMatches.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-extrabold uppercase text-emerald-600 dark:text-emerald-400">
                    📚 Từ vựng &amp; Paraphrase khớp từ khóa
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {searchResults.vocabMatches.map(({ month, item }, i) => (
                      <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            Tháng {month} • {item.topic}
                          </span>
                          <div className="flex items-center gap-1">
                            <button onClick={() => speak(item.term)} className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-sky-500">
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() =>
                                addSrsItem({
                                  type: 'vocab',
                                  front: item.term,
                                  back: item.meaningVi,
                                  example: item.exampleEn,
                                  structureNote: item.paraphrase ? `Paraphrase: ${item.paraphrase}` : undefined,
                                })
                              }
                              className="px-2 py-0.5 rounded-lg bg-indigo-600 text-white text-[10px] font-bold"
                            >
                              + SRS
                            </button>
                          </div>
                        </div>
                        <div className="font-extrabold text-sm">{item.term}</div>
                        <div className="text-xs text-emerald-700 dark:text-emerald-400">{item.meaningVi}</div>
                        {item.paraphrase && <div className="text-[11px] text-amber-600 dark:text-amber-300">≈ {item.paraphrase}</div>}
                        <div className="text-[11px] text-slate-500 italic">{item.exampleEn}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.tacticMatches.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-extrabold uppercase text-amber-600 dark:text-amber-400">
                    🎯 Chiến thuật 4 Kỹ năng khớp từ khóa
                  </h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {searchResults.tacticMatches.map(({ month, tactic }, i) => (
                      <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                          Tháng {month} • {tactic.skill}
                        </span>
                        <div className="font-bold text-sm">{tactic.title}</div>
                        {tactic.stepsVi.map((s, j) => (
                          <div key={j} className="text-xs text-slate-600 dark:text-slate-300">• {s}</div>
                        ))}
                        <div className="text-xs text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 rounded-lg p-2">
                          ⚠️ Bẫy: {tactic.trapVi}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : activeMonthEntry ? (
            <div className="space-y-5">
              {/* Month Overview Banner */}
              <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 sm:p-5 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[11px] font-bold">
                    THÁNG {activeMonthEntry.month} • {activeMonthEntry.weeksLabel}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                    Mục tiêu: {activeMonthEntry.targetBand}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-extrabold">{activeMonthEntry.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeMonthEntry.summaryVi}
                </p>
              </div>

              {/* Section A: Grammar Formulas */}
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  1. Công thức Ngữ pháp Trọng tâm Tháng {activeMonthEntry.month} ({activeMonthEntry.grammarRules.length})
                </h3>
                <div className="grid md:grid-cols-2 gap-3.5">
                  {activeMonthEntry.grammarRules.map((g, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-sm">{g.title}</h4>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => speak(g.exampleEn)}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-sky-600 dark:text-sky-400 hover:bg-sky-600 hover:text-white transition"
                            title="Nghe ví dụ"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              addSrsItem({
                                type: 'grammar',
                                front: g.title,
                                back: g.formula,
                                example: g.exampleEn,
                                structureNote: g.explanationVi,
                              })
                            }
                            className="px-2 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white text-[10px] font-bold transition"
                          >
                            + SRS
                          </button>
                        </div>
                      </div>
                      <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-500/30 px-3 py-2 text-xs font-mono font-semibold text-indigo-900 dark:text-indigo-200">
                        {g.formula}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{g.explanationVi}</p>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 p-2.5 space-y-1 text-xs">
                        <div className="text-slate-800 dark:text-slate-100">
                          <strong className="text-sky-600 dark:text-sky-400">EN:</strong> {g.exampleEn}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">
                          <strong className="text-emerald-600 dark:text-emerald-400">VI:</strong> {g.exampleVi}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section B: Key Vocab & Paraphrase Bank */}
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                  2. Từ vựng, Collocations &amp; Paraphrase Vàng ({activeMonthEntry.vocabBank.length} cụm)
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activeMonthEntry.vocabBank.map((v, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-2.5 shadow-sm"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            {v.topic}
                          </span>
                          <button
                            onClick={() => speak(v.term)}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition"
                            title="Nghe phát âm"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-baseline gap-1.5 flex-wrap pt-1">
                          <span className="font-extrabold text-sm">{v.term}</span>
                          {v.ipa && <span className="text-[11px] font-mono text-slate-400">{v.ipa}</span>}
                        </div>
                        <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          {v.meaningVi}
                        </div>
                        {v.paraphrase && (
                          <div className="text-[11px] text-amber-700 dark:text-amber-300">
                            ≈ Paraphrase: {v.paraphrase}
                          </div>
                        )}
                        <p className="text-[11px] italic text-slate-500 dark:text-slate-400 pt-0.5">
                          "{v.exampleEn}"
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          addSrsItem({
                            type: 'vocab',
                            front: v.term,
                            back: v.meaningVi,
                            example: v.exampleEn,
                            structureNote: v.paraphrase ? `Paraphrase: ${v.paraphrase}` : `Tháng ${activeMonthEntry.month}`,
                          })
                        }
                        className="inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-[11px] font-bold transition"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        Đưa vào SRS 1-3-7-14-30
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section C: 4-Skill Tactics & Traps */}
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                  3. Chiến thuật 4 Kỹ năng &amp; Bẫy IELTS Tháng {activeMonthEntry.month}
                </h3>
                <div className="grid md:grid-cols-2 gap-3.5">
                  {activeMonthEntry.skillTactics.map((t, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 shadow-sm"
                    >
                      <span className="inline-block text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
                        {t.skill}
                      </span>
                      <h4 className="font-bold text-sm">{t.title}</h4>
                      <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                        {t.stepsVi.map((s, j) => (
                          <li key={j}>• {s}</li>
                        ))}
                      </ul>
                      <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs text-rose-700 dark:text-rose-200">
                        <strong>⚠️ Bẫy hay mất điểm:</strong> {t.trapVi}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section D: Matching Google Drive Books for This Month */}
              {monthDriveDocs.length > 0 && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
                  <div className="flex items-center gap-2 text-sm font-extrabold">
                    <FolderOpen className="w-4 h-4 text-indigo-500" />
                    4. Sách &amp; Audio Google Drive dùng cho Tháng {activeMonthEntry.month} ({monthDriveDocs.length} file)
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {monthDriveDocs.map((doc) => (
                      <a
                        key={doc.id}
                        href={doc.viewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-indigo-500 text-xs transition"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold truncate">{doc.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{doc.folder}</div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
              Đang nạp dữ liệu Cẩm nang 9 Tháng...
            </div>
          )}
        </>
      )}

      {/* TAB 2: WRITING, SPEAKING & 24 SIMON IDEAS */}
      {mainTab === 'ws_ideas' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'task1' as const, label: 'Writing Task 1 (6 dạng)', icon: <PenTool className="w-3.5 h-3.5" /> },
              { id: 'task2' as const, label: 'Writing Task 2 (5 dạng)', icon: <PenTool className="w-3.5 h-3.5" /> },
              { id: 'ideas5' as const, label: 'Ma trận 5 Góc Nhìn', icon: <Lightbulb className="w-3.5 h-3.5" /> },
              { id: 'simon' as const, label: '24 Chủ đề Simon', icon: <BookOpen className="w-3.5 h-3.5" /> },
              { id: 'speaking' as const, label: 'Speaking Part 1–2–3', icon: <Mic className="w-3.5 h-3.5" /> },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setWsTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  wsTab === item.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>

          {(wsTab === 'task1' || wsTab === 'task2') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(wsTab === 'task1' ? WRITING_TASK1_GUIDES : WRITING_TASK2_GUIDES).map((g) => (
                <div key={g.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                        {g.typeName}
                      </span>
                      <h3 className="text-base font-extrabold mt-1">{g.vietnameseTitle}</h3>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                      {g.frequency}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {g.formulaSteps.map((s, idx) => (
                      <div key={idx} className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{s.step}</div>
                        <div className="text-xs text-slate-700 dark:text-slate-200">{s.en}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">→ {s.vi}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.keyLanguage.map((kl, idx) => (
                      <button
                        key={idx}
                        onClick={() =>
                          addSrsItem({
                            type: 'vocab',
                            front: kl.phrase,
                            back: kl.meaningVi,
                            structureNote: `${g.task.toUpperCase()} — ${g.typeName}`,
                          })
                        }
                        className="text-left text-[11px] px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300"
                        title="Bấm để thêm vào SRS"
                      >
                        <strong>{kl.phrase}</strong> — {kl.meaningVi}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400">Đoạn mẫu 6.5–7.0</span>
                      <button onClick={() => speak(g.sampleEn)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                        <Volume2 className="w-3.5 h-3.5" /> Nghe
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed">{g.sampleEn}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{g.sampleVi}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {wsTab === 'ideas5' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {FIVE_ANGLE_IDEA_MATRIX.map((item) => (
                <div key={item.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
                  <h3 className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">{item.angle}</h3>
                  <p className="text-xs text-slate-500">{item.vietnameseLabel}</p>
                  <div className="space-y-1 text-xs">
                    {item.triggerQuestions.map((q, i) => (
                      <div key={i}>• {q}</div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.collocations.map((c, i) => (
                      <button
                        key={i}
                        onClick={() => addSrsItem({ type: 'vocab', front: c.term, back: c.meaningVi, structureNote: item.angle })}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-indigo-700 dark:text-indigo-300"
                      >
                        <strong>{c.term}</strong> ({c.meaningVi})
                      </button>
                    ))}
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 p-3 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold text-sky-600">Ví dụ ứng dụng</span>
                      <button onClick={() => speak(item.sampleEn)} className="text-sky-500"><Volume2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <p>{item.sampleEn}</p>
                    <p className="text-slate-500">{item.sampleVi}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {wsTab === 'simon' && (
            <div className="space-y-4">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={simonSearch}
                  onChange={(e) => setSimonSearch(e.target.value)}
                  placeholder="Tìm trong 24 chủ đề Simon (Food, Work, Health, Education...)"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredSimon.map((idea) => (
                  <div key={idea.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 shadow-sm">
                    <div className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400">
                      #{idea.id}. {idea.topic}
                    </div>
                    <div className="text-xs space-y-1">
                      <div><strong>Nguyên nhân:</strong> {idea.causes.join(' • ')}</div>
                      <div><strong>Hệ quả:</strong> {idea.effects.join(' • ')}</div>
                      <div><strong>Giải pháp:</strong> {idea.solutions.join(' • ')}</div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {idea.keyVocab.map((kv, i) => (
                        <button
                          key={i}
                          onClick={() => addSrsItem({ type: 'vocab', front: kv, back: `Từ khóa Simon: ${idea.topic}` })}
                          className="text-[11px] px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
                          title="Bấm để thêm vào SRS"
                        >
                          + {kv}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {wsTab === 'speaking' && (
            <div className="space-y-4">
              {SPEAKING_FORMULAS.map((sp) => (
                <div key={sp.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        {sp.part}
                      </span>
                      <h3 className="text-base font-extrabold mt-1">{sp.formulaName}</h3>
                    </div>
                    <button
                      onClick={() => speak(sp.sampleAnswerEn)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Nghe &amp; Nói nhại mẫu
                    </button>
                  </div>
                  <div className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/25 p-3 text-xs font-semibold text-indigo-800 dark:text-indigo-200">
                    📐 {sp.structure}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{sp.explanationVi}</p>
                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5 space-y-1 text-xs">
                    <div className="font-bold text-sky-700 dark:text-sky-400">Q: {sp.sampleQuestion}</div>
                    <p><strong>EN:</strong> {sp.sampleAnswerEn}</p>
                    <p className="text-slate-500 dark:text-slate-400"><strong>VI:</strong> {sp.sampleAnswerVi}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SỔ LỖI SAI (ERROR LOG + TOP TRAP ANALYTICS) */}
      {mainTab === 'errors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Add Error Form & Top Repeated Traps */}
          <div className="lg:col-span-5 space-y-4">
            <form
              onSubmit={handleAddError}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm"
            >
              <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-rose-500" /> Ghi nhận lỗi sai mới
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={skill}
                  onChange={(e) => setSkill(e.target.value as ErrorSkill)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <option value="Reading">Reading</option>
                  <option value="Listening">Listening</option>
                </select>
                <input
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="Nguồn (vd: Cam 20 T1 Q14)"
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>
              <select
                value={errorType}
                onChange={(e) => setErrorType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              >
                {ERROR_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Mô tả câu sai (đã chọn gì → đáp án đúng là gì)..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs outline-none focus:border-rose-500"
              />
              <input
                value={fixStrategy}
                onChange={(e) => setFixStrategy(e.target.value)}
                placeholder="Cách tránh lặp lại lần sau..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-sm transition"
              >
                Lưu vào Sổ Lỗi Sai
              </button>
            </form>

            {/* Top Error Analytics */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 shadow-sm">
              <h3 className="font-extrabold text-sm text-rose-600 dark:text-rose-400">
                📊 Thống kê Top Lỗi Hay Lặp Nhất
              </h3>
              {errorStats.length === 0 ? (
                <p className="text-xs text-slate-400">Chưa có dữ liệu lỗi. Khi làm bài trong Phòng Thi, bấm "Lưu vào Error Log" ở câu sai để thống kê tự động!</p>
              ) : (
                <div className="space-y-2">
                  {errorStats.map(([type, count]) => (
                    <div key={type} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium truncate pr-2">{type}</span>
                        <span className="font-extrabold text-rose-600 dark:text-rose-400 shrink-0">{count} lần</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-rose-500 rounded-full"
                          style={{ width: `${Math.min(100, Math.round((count / Math.max(1, errorLogs.length)) * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Error Log List */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="font-extrabold text-sm">Danh sách Lỗi đã ghi ({filteredErrors.length})</h3>
              <div className="flex gap-1.5">
                {(['all', 'Reading', 'Listening'] as const).map((sk) => (
                  <button
                    key={sk}
                    onClick={() => setErrorSkillFilter(sk)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      errorSkillFilter === sk
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sk === 'all' ? 'Tất cả' : sk}
                  </button>
                ))}
              </div>
            </div>

            {filteredErrors.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-400">
                Chưa có lỗi nào trong danh sách.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredErrors.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300">
                          {item.skill}
                        </span>
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{item.errorType}</span>
                        {item.source && <span className="text-[11px] text-slate-400">• {item.source}</span>}
                      </div>
                      <button
                        onClick={() => deleteErrorLog(item.id)}
                        className="p-1 text-slate-400 hover:text-rose-500"
                        title="Xóa lỗi đã khắc phục"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200">{item.note}</p>
                    {item.fixStrategy && (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400">
                        ✅ Cách sửa: {item.fixStrategy}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
