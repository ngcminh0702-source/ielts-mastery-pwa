import React, { useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import { AlertTriangle, BookmarkPlus, Download, Lightbulb, Mic, PenTool, Upload, Volume2 } from 'lucide-react';
import { GRAMMAR_FORMULAS, INITIAL_VOCAB_LIST } from '../data/roadmapData';
import {
  FIVE_ANGLE_IDEA_MATRIX,
  SPEAKING_FORMULAS,
  WRITING_TASK1_GUIDES,
  WRITING_TASK2_GUIDES,
} from '../data/writingSpeakingTheory';
import { useApp } from '../context/AppContext';
import { VocabEntry } from '../types';

export const GrammarVocabView: React.FC = () => {
  const { addSrsItem } = useApp();
  const [subTab, setSubTab] = useState<'grammar' | 'vocab' | 'ws_theory'>('grammar');
  const [theorySection, setTheorySection] = useState<'task1' | 'task2' | 'ideas' | 'speaking'>('task1');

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
          <button
            onClick={() => setSubTab('ws_theory')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              subTab === 'ws_theory' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Writing & Speaking Theory (Khối A)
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

      {subTab === 'ws_theory' && (
        <div className="space-y-5">
          {/* Sub-navigation for Writing & Speaking Theory */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'task1' as const, label: 'Writing Task 1 (6 dạng)', icon: <PenTool className="w-3.5 h-3.5" /> },
              { id: 'task2' as const, label: 'Writing Task 2 (5 dạng)', icon: <PenTool className="w-3.5 h-3.5" /> },
              { id: 'ideas' as const, label: 'Ma trận 5 Góc Nhìn (Chống bí ý)', icon: <Lightbulb className="w-3.5 h-3.5" /> },
              { id: 'speaking' as const, label: 'Speaking Part 1–2–3', icon: <Mic className="w-3.5 h-3.5" /> },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTheorySection(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  theorySection === item.id
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/80 dark:hover:bg-slate-700'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>

          {/* Writing Task 1 & Task 2 Guides */}
          {(theorySection === 'task1' || theorySection === 'task2') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(theorySection === 'task1' ? WRITING_TASK1_GUIDES : WRITING_TASK2_GUIDES).map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500 dark:text-indigo-300">
                        {g.typeName}
                      </span>
                      <h3 className="text-base font-extrabold mt-1">{g.vietnameseTitle}</h3>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 shrink-0">
                      {g.frequency}
                    </span>
                  </div>

                  {/* Formula steps */}
                  <div className="space-y-2">
                    {g.formulaSteps.map((s, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 space-y-1"
                      >
                        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{s.step}</div>
                        <div className="text-xs text-slate-700 dark:text-slate-200">{s.en}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">→ {s.vi}</div>
                      </div>
                    ))}
                  </div>

                  {/* Key Language with +SRS */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">
                      Cụm từ ăn điểm (Bấm để lưu SRS)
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
                          title="Bấm để thêm vào SRS 1-3-7-14-30"
                        >
                          <strong>{kl.phrase}</strong> — {kl.meaningVi}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bilingual Mini Sample */}
                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-sky-600 dark:text-sky-400">
                        Đoạn mẫu Band 6.5–7.0 (Song ngữ)
                      </span>
                      <button
                        onClick={() => speak(g.sampleEn)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Nghe mẫu
                      </button>
                    </div>
                    <p className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed">{g.sampleEn}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{g.sampleVi}</p>
                  </div>

                  {/* Exam Traps */}
                  <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 space-y-1">
                    <div className="text-[11px] font-bold uppercase text-rose-500 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Lỗi hay mất điểm
                    </div>
                    {g.examTraps.map((t, idx) => (
                      <div key={idx} className="text-xs text-rose-700 dark:text-rose-200/90">
                        • {t}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 5-Angle Idea Matrix */}
          {theorySection === 'ideas' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs sm:text-sm text-slate-800 dark:text-amber-100">
                <strong>Nguyên tắc chống bí ý cho người khối A:</strong> Với BẤT KỲ đề Writing Task 2 hoặc Speaking Part 3 nào, chỉ cần quét nhanh qua <strong>5 biến số</strong> bên dưới và chọn 2 biến số phù hợp nhất để triển khai theo khung <strong>PEEL (Point → Explain → Example → Link)</strong>.
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {FIVE_ANGLE_IDEA_MATRIX.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                  >
                    <div>
                      <h3 className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                        {item.angle}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.vietnameseLabel}</p>
                    </div>
                    <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      <div className="font-bold text-amber-600 dark:text-amber-400">Câu hỏi kích ý nhanh:</div>
                      {item.triggerQuestions.map((q, i) => (
                        <div key={i}>• {q}</div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.collocations.map((c, i) => (
                        <button
                          key={i}
                          onClick={() =>
                            addSrsItem({
                              type: 'vocab',
                              front: c.term,
                              back: c.meaningVi,
                              structureNote: item.angle,
                            })
                          }
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-indigo-700 dark:text-indigo-300"
                          title="Bấm để thêm vào SRS"
                        >
                          <strong>{c.term}</strong> ({c.meaningVi})
                        </button>
                      ))}
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-sky-500">Câu ứng dụng mẫu</span>
                        <button
                          onClick={() => speak(item.sampleEn)}
                          className="inline-flex items-center gap-1 text-[11px] text-sky-500 hover:underline"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Nghe
                        </button>
                      </div>
                      <p className="text-xs text-slate-800 dark:text-slate-200">{item.sampleEn}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.sampleVi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Speaking Formulas */}
          {theorySection === 'speaking' && (
            <div className="space-y-4">
              {SPEAKING_FORMULAS.map((sp) => (
                <div
                  key={sp.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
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

                  <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/25 p-3 text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-200">
                    📐 {sp.structure}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{sp.explanationVi}</p>

                  <div className="flex flex-wrap gap-1.5 items-center">
                    <span className="text-[11px] font-bold text-slate-500">Câu đệm tự nhiên:</span>
                    {sp.fillers.map((f, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5 space-y-1.5">
                    <div className="text-xs font-bold text-sky-600 dark:text-sky-400">
                      Q: {sp.sampleQuestion}
                    </div>
                    <p className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed">
                      <strong>EN:</strong> {sp.sampleAnswerEn}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      <strong>VI:</strong> {sp.sampleAnswerVi}
                    </p>
                  </div>

                  <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 space-y-1">
                    <div className="text-[11px] font-bold uppercase text-rose-500 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Lưu ý tránh mất điểm
                    </div>
                    {sp.examTraps.map((t, i) => (
                      <div key={i} className="text-xs text-rose-700 dark:text-rose-200/90">
                        • {t}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
