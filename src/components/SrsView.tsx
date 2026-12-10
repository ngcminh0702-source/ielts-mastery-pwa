import React, { useMemo, useState } from 'react';
import { Check, Eye, Plus, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getIntervalLabel, isDueToday, SRS_INTERVALS } from '../services/srs';
import { SrsType } from '../types';

export const SrsView: React.FC = () => {
  const { srsItems, reviewSrsItem, addSrsItem, deleteSrsItem } = useApp();
  const [filterType, setFilterType] = useState<'all' | SrsType>('all');
  const [showAllMode, setShowAllMode] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newExample, setNewExample] = useState('');
  const [newType, setNewType] = useState<SrsType>('vocab');

  const dueItems = useMemo(() => {
    return srsItems.filter((item) => {
      if (filterType !== 'all' && item.type !== filterType) return false;
      return showAllMode ? true : isDueToday(item);
    });
  }, [srsItems, filterType, showAllMode]);

  const currentCard = dueItems[0];

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-GB';
    window.speechSynthesis.speak(utter);
  };

  const handleReview = (remembered: boolean) => {
    if (!currentCard) return;
    reviewSrsItem(currentCard.id, remembered);
    setRevealed(false);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    addSrsItem({
      type: newType,
      front: newFront.trim(),
      back: newBack.trim(),
      example: newExample.trim(),
    });
    setNewFront('');
    setNewBack('');
    setNewExample('');
  };

  const statsByInterval = useMemo(() => {
    const counts = SRS_INTERVALS.map((d) => ({ label: `${d} ngày`, count: 0 }));
    let mastered = 0;
    srsItems.forEach((i) => {
      if (i.stepIndex >= SRS_INTERVALS.length) mastered++;
      else counts[i.stepIndex].count++;
    });
    return { counts, mastered };
  }, [srsItems]);

  return (
    <div className="space-y-6">
      {/* Header & Interval Distribution */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Ôn tập ngắt quãng 1-3-7-14-30 ngày (SRS)</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Bấm <strong>Nhớ</strong> để nhảy mốc tiếp theo • Bấm <strong>Quên</strong> để reset về mốc 1 ngày
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(['all', 'vocab', 'phrasal', 'grammar'] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setFilterType(t);
                setRevealed(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                filterType === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t === 'all' ? 'Tất cả' : t === 'vocab' ? 'Từ vựng' : t === 'phrasal' ? 'Phrasal Verbs' : 'Ngữ pháp'}
            </button>
          ))}
          <button
            onClick={() => setShowAllMode((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              showAllMode
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-slate-300 dark:border-slate-700 text-slate-500'
            }`}
          >
            {showAllMode ? 'Đang xem tất cả' : 'Chỉ thẻ đến hạn'}
          </button>
        </div>
      </div>

      {/* Pipeline Bar */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {statsByInterval.counts.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-center"
          >
            <div className="text-xs text-slate-400">{c.label}</div>
            <div className="text-lg font-bold mt-0.5">{c.count}</div>
          </div>
        ))}
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center">
          <div className="text-xs text-emerald-400">Mastered</div>
          <div className="text-lg font-bold text-emerald-400 mt-0.5">{statsByInterval.mastered}</div>
        </div>
      </div>

      {/* Flashcard Review Area */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 min-h-[260px] flex flex-col justify-between">
        {currentCard ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-400 uppercase">
                {currentCard.type} • {getIntervalLabel(currentCard.stepIndex)}
              </span>
              <span className="text-xs text-slate-400">Còn {dueItems.length} thẻ</span>
            </div>

            <div className="my-6 text-center space-y-3">
              <div className="flex items-center justify-center gap-3">
                <h3 className="text-2xl sm:text-3xl font-bold">{currentCard.front}</h3>
                <button
                  onClick={() => speak(currentCard.front)}
                  className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition"
                  title="Phát âm"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {revealed ? (
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 max-w-2xl mx-auto">
                  <div className="text-lg font-semibold text-emerald-400">{currentCard.back}</div>
                  {currentCard.structureNote && (
                    <div className="text-xs font-mono bg-slate-100 dark:bg-slate-800 p-2 rounded-lg text-indigo-300">
                      {currentCard.structureNote}
                    </div>
                  )}
                  {currentCard.example && (
                    <p className="text-sm italic text-slate-500 dark:text-slate-400">
                      "{currentCard.example}"
                    </p>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setRevealed(true)}
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold text-sm transition"
                >
                  <Eye className="w-4 h-4" />
                  Xem đáp án & cấu trúc
                </button>
              )}
            </div>

            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => handleReview(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white font-semibold transition"
              >
                <RotateCcw className="w-4 h-4" />
                Quên (Về mốc 1 ngày)
              </button>
              <button
                onClick={() => handleReview(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition"
              >
                <Check className="w-4 h-4" />
                Nhớ (Nhảy mốc tiếp)
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <div className="text-lg font-bold text-emerald-400">Tuyệt vời! Bạn đã ôn hết thẻ đến hạn hôm nay.</div>
            <p className="text-sm text-slate-400 mt-1">
              Bạn có thể bôi đen bất kỳ câu/từ nào trên web để lưu thêm thẻ mới, hoặc bật "Đang xem tất cả" ở trên.
            </p>
          </div>
        )}
      </div>

      {/* Add Card Form + List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleAdd}
          className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
        >
          <h3 className="font-bold flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-400" />
            Thêm thẻ ôn tập thủ công
          </h3>
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as SrsType)}
            className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
          >
            <option value="vocab">Từ vựng (Vocab)</option>
            <option value="phrasal">Phrasal Verb</option>
            <option value="grammar">Công thức Ngữ pháp</option>
          </select>
          <input
            value={newFront}
            onChange={(e) => setNewFront(e.target.value)}
            placeholder="Mặt trước (Từ / Cụm từ / Tên công thức)"
            className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
            required
          />
          <input
            value={newBack}
            onChange={(e) => setNewBack(e.target.value)}
            placeholder="Mặt sau (Nghĩa / Công thức logic)"
            className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
            required
          />
          <input
            value={newExample}
            onChange={(e) => setNewExample(e.target.value)}
            placeholder="Ví dụ minh họa (tùy chọn)"
            className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition"
          >
            Lưu vào kho 1-3-7-14-30 ngày
          </button>
        </form>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h3 className="font-bold mb-3">Danh sách thẻ ({srsItems.length})</h3>
          <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
            {srsItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm"
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">{item.front}</div>
                  <div className="text-xs text-slate-400 truncate">
                    {item.back} • {getIntervalLabel(item.stepIndex)} • Hạn: {item.nextReviewDate}
                  </div>
                </div>
                <button
                  onClick={() => deleteSrsItem(item.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-400 transition shrink-0"
                  title="Xóa thẻ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
