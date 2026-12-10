import React, { useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import { BookmarkPlus, Download, Upload, Volume2 } from 'lucide-react';
import { GRAMMAR_FORMULAS, INITIAL_VOCAB_LIST } from '../data/roadmapData';
import { useApp } from '../context/AppContext';
import { VocabEntry } from '../types';

export const GrammarVocabView: React.FC = () => {
  const { addSrsItem } = useApp();
  const [subTab, setSubTab] = useState<'grammar' | 'vocab'>('grammar');

  // Grammar Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  // Vocab state
  const [vocabList, setVocabList] = useState<VocabEntry[]>(() => {
    try {
      const saved = localStorage.getItem('ielts_mastery_vocab_lab_v1');
      return saved ? JSON.parse(saved) : INITIAL_VOCAB_LIST;
    } catch {
      return INITIAL_VOCAB_LIST;
    }
  });
  const [groupFilter, setGroupFilter] = useState<string>('ALL');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const groups = useMemo(() => {
    const set = new Set(vocabList.map((v) => v.group));
    return ['ALL', ...Array.from(set)];
  }, [vocabList]);

  const filteredVocab = useMemo(
    () => (groupFilter === 'ALL' ? vocabList : vocabList.filter((v) => v.group === groupFilter)),
    [vocabList, groupFilter]
  );

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    window.speechSynthesis.speak(u);
  };

  const handleExportCsv = () => {
    const csv = Papa.unparse(
      vocabList.map((v) => ({
        word: v.word,
        type: v.type,
        group: v.group,
        ipa: v.ipa || '',
        meaning: v.meaning,
        example: v.example,
      }))
    );
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vocab-phrasal-lab.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const imported: VocabEntry[] = res.data
          .filter((r) => r.word && r.meaning)
          .map((r, i) => ({
            id: `csv-${Date.now()}-${i}`,
            word: r.word.trim(),
            type: r.type === 'phrasal' ? 'phrasal' : 'vocab',
            group: r.group?.trim() || 'Imported',
            ipa: r.ipa?.trim() || '',
            meaning: r.meaning.trim(),
            example: r.example?.trim() || '',
          }));
        if (imported.length > 0) {
          const next = [...imported, ...vocabList];
          setVocabList(next);
          localStorage.setItem('ielts_mastery_vocab_lab_v1', JSON.stringify(next));
          alert(`Đã nhập thành công ${imported.length} từ/cụm từ!`);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex rounded-xl bg-slate-200 dark:bg-slate-800 p-1">
          <button
            onClick={() => setSubTab('grammar')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              subTab === 'grammar' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Grammar Matrix (Công thức)
          </button>
          <button
            onClick={() => setSubTab('vocab')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              subTab === 'vocab' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Vocab & Phrasal Verb Lab
          </button>
        </div>

        {subTab === 'vocab' && (
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleImportCsv}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition"
            >
              <Upload className="w-3.5 h-3.5" />
              Import CSV
            </button>
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        )}
      </div>

      {subTab === 'grammar' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {GRAMMAR_FORMULAS.map((g) => {
            const chosen = selectedAnswers[g.id];
            return (
              <div
                key={g.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">
                    {g.category}
                  </span>
                  <button
                    onClick={() =>
                      addSrsItem({
                        type: 'grammar',
                        front: g.title,
                        back: g.formula,
                        example: g.example,
                        structureNote: g.logicExplanation,
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:underline"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Lưu vào SRS
                  </button>
                </div>

                <h3 className="font-bold text-base">{g.title}</h3>
                <div className="font-mono text-sm p-3 rounded-xl bg-slate-950 text-emerald-400 border border-slate-800">
                  {g.formula}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{g.logicExplanation}</p>
                <p className="text-sm italic text-slate-600 dark:text-slate-300">Ex: {g.example}</p>

                {/* Quick Quiz */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-semibold text-slate-400">Trắc nghiệm nhanh:</div>
                  <div className="text-sm font-medium">{g.quiz.question}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {g.quiz.options.map((opt, idx) => {
                      const isPicked = chosen === idx;
                      const isCorrect = idx === g.quiz.correctIndex;
                      let cls =
                        'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700';
                      if (chosen !== undefined) {
                        if (isCorrect) cls = 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50';
                        else if (isPicked) cls = 'bg-rose-500/20 text-rose-400 border border-rose-500/50';
                      }
                      return (
                        <button
                          key={idx}
                          onClick={() => setSelectedAnswers((p) => ({ ...p, [g.id]: idx }))}
                          className={`text-left px-3 py-2 rounded-xl text-xs font-medium transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {chosen !== undefined && (
                    <div className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800/70 p-2.5 rounded-lg">
                      {g.quiz.explanation}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            {groups.map((grp) => (
              <button
                key={grp}
                onClick={() => setGroupFilter(grp)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  groupFilter === grp
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredVocab.map((v) => (
              <div
                key={v.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">
                      {v.group}
                    </span>
                    <button
                      onClick={() => speak(v.word)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition"
                      title="Đọc phát âm"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <h4 className="text-lg font-bold">{v.word}</h4>
                    {v.ipa && <span className="text-xs text-slate-400 font-mono">{v.ipa}</span>}
                  </div>
                  <div className="text-sm text-emerald-400 font-medium mt-1">{v.meaning}</div>
                  {v.example && (
                    <p className="text-xs italic text-slate-500 dark:text-slate-400 mt-2">
                      "{v.example}"
                    </p>
                  )}
                </div>

                <button
                  onClick={() =>
                    addSrsItem({
                      type: v.type,
                      front: v.word,
                      back: v.meaning,
                      example: v.example,
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-xs font-semibold transition"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Đưa vào SRS 1-3-7-14-30
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
