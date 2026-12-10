import React, { useEffect, useState } from 'react';
import { BookmarkPlus, Database, Loader2, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translateAndAnalyze } from '../services/gemini';
import { TranslationEntry } from '../types';

export const SelectionTranslator: React.FC = () => {
  const { settings, translationCache, saveTranslationCache, addSrsItem } = useApp();
  const [selectedText, setSelectedText] = useState('');
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TranslationEntry | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const handleSelection = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('#ai-translator-popup') || ['INPUT', 'TEXTAREA'].includes(target.tagName))) {
        return;
      }
      setTimeout(() => {
        const sel = window.getSelection();
        const text = sel?.toString().trim() || '';
        if (text.length >= 2 && text.length <= 500 && sel && sel.rangeCount > 0) {
          const rect = sel.getRangeAt(0).getBoundingClientRect();
          setSelectedText(text);
          setPos({
            x: Math.min(Math.max(rect.left + rect.width / 2, 160), window.innerWidth - 170),
            y: Math.min(rect.bottom + 10, window.innerHeight - 220),
          });
          setResult(null);
          setError('');
          setSavedNotice(false);
        } else if (!result) {
          setPos(null);
        }
      }, 30);
    };

    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('touchend', handleSelection);
    return () => {
      document.removeEventListener('mouseup', handleSelection);
      document.removeEventListener('touchend', handleSelection);
    };
  }, [result]);

  const handleAnalyze = async () => {
    const normalizedKey = selectedText.toLowerCase().replace(/\s+/g, ' ').trim();
    const cached = translationCache[normalizedKey];
    if (cached) {
      setResult(cached);
      setFromCache(true);
      return;
    }

    setLoading(true);
    setError('');
    setFromCache(false);
    try {
      const res = await translateAndAnalyze(
        settings.geminiApiKey,
        settings.geminiModel,
        selectedText
      );
      const entry: TranslationEntry = {
        normalizedKey,
        originalText: selectedText,
        translation: res.translation,
        structureAnalysis: res.structureAnalysis,
        vocabNotes: res.vocabNotes,
        createdAt: new Date().toISOString(),
      };
      saveTranslationCache(entry);
      setResult(entry);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi gọi Gemini API');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToSrs = () => {
    if (!result) return;
    addSrsItem({
      type: result.originalText.includes(' ') ? 'grammar' : 'vocab',
      front: result.originalText,
      back: result.translation,
      structureNote: result.structureAnalysis,
      example: result.vocabNotes,
    });
    setSavedNotice(true);
  };

  if (!pos) return null;

  return (
    <div
      id="ai-translator-popup"
      style={{ left: pos.x, top: pos.y, transform: 'translateX(-50%)' }}
      className="fixed z-50 w-80 sm:w-96 rounded-2xl border border-indigo-500/40 bg-slate-900/95 backdrop-blur-md text-slate-100 shadow-2xl p-3.5"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          AI Dịch & Phân tích Logic
        </span>
        <button
          onClick={() => {
            setPos(null);
            setResult(null);
          }}
          className="text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="text-xs italic text-slate-300 bg-slate-800/80 rounded-lg px-2.5 py-1.5 line-clamp-2 mb-2">
        "{selectedText}"
      </div>

      {!result && !loading && (
        <button
          onClick={handleAnalyze}
          className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold transition flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Dịch sát ngữ cảnh & Phân tích S-V-O
        </button>
      )}

      {loading && (
        <div className="flex items-center justify-center py-4 text-xs text-indigo-300 gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Đang phân tích bằng {settings.geminiModel}...
        </div>
      )}

      {error && <div className="text-xs text-rose-400 mt-1">{error}</div>}

      {result && (
        <div className="space-y-2 text-xs mt-1">
          {fromCache && (
            <div className="inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              <Database className="w-3 h-3" />
              Lấy từ translationCache (0ms)
            </div>
          )}
          <div>
            <span className="text-slate-400 font-semibold">Nghĩa: </span>
            <span className="text-emerald-300 font-medium">{result.translation}</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-800 font-mono text-[11px] text-indigo-200">
            {result.structureAnalysis}
          </div>
          {result.vocabNotes && <div className="text-slate-300">{result.vocabNotes}</div>}
          <button
            onClick={handleSaveToSrs}
            disabled={savedNotice}
            className={`w-full py-2 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition ${
              savedNotice
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            {savedNotice ? 'Đã lưu vào kho 1-3-7-14-30 ngày!' : 'Lưu vào kho ôn tập 1-3-7-14-30 ngày'}
          </button>
        </div>
      )}
    </div>
  );
};
