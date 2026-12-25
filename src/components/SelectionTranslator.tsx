import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translateAndAnalyze } from '../services/gemini';
import type { TranslationEntry } from '../types';
import { Button } from './ui';

export const SelectionTranslator: React.FC = () => {
  const { settings, translationCache, saveTranslationCache, addSrsItem } = useApp();
  const [selectedText, setSelectedText] = useState('');
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TranslationEntry | null>(null);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const handleSelection = (e: Event) => {
      // Đang bấm giờ làm đề thì không hiện nút dịch.
      if (document.querySelector('[data-studying]')) return setPos(null);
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
      return;
    }

    setLoading(true);
    setError('');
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
      setError(err instanceof Error ? err.message : 'Could not translate. Check your internet and try again.');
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

  const hasKey = settings.geminiApiKey.trim() !== '';
  const cached = !!translationCache[selectedText.toLowerCase().replace(/\s+/g, ' ').trim()];
  return (
    <div
      id="ai-translator-popup"
      role="region"
      aria-label="Translate the selected text"
      style={{ left: pos.x, top: pos.y, transform: 'translateX(-50%)' }}
      className="fixed z-[60] w-80 rounded-xl border border-line bg-surface p-4 text-ink shadow-xl"
    >
      <div className="flex items-start gap-2">
        <p className="line-clamp-2 min-w-0 flex-1 pt-1.5 font-medium">{selectedText}</p>
        <button type="button" aria-label="Close" onClick={() => { setPos(null); setResult(null); }} className="-mr-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-brand-soft"><X className="size-4" /></button>
      </div>
      {result ? (
        <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
          <p className="text-lg font-semibold">{result.translation}</p>
          <p className="rounded-md bg-brand-soft px-3 py-2 text-sm">{result.structureAnalysis}</p>
          {result.vocabNotes && <p className="text-sm text-muted">{result.vocabNotes}</p>}
          <Button size="sm" className="w-full" disabled={savedNotice} onClick={handleSaveToSrs}>{savedNotice ? 'Added to your words' : 'Add to my words'}</Button>
        </div>
      ) : hasKey || cached ? (
        <Button size="sm" className="mt-2 w-full" disabled={loading} onClick={() => void handleAnalyze()}>{loading ? 'Translating…' : 'Translate'}</Button>
      ) : <p className="mt-2 text-sm text-muted">Muốn dịch thì nhập Gemini API key trong Settings.</p>}
      {error && <p role="alert" className="mt-2 text-sm text-pen">{error}</p>}
    </div>
  );
};
