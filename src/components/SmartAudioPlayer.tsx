import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Link2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  Square,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { ExamListeningLine } from '../types';
import {
  getResolvedAudioUrl,
  getSavedItemAudioUrl,
  setSavedItemAudioUrl,
} from '../services/audioRegistry';

export interface SmartAudioPlayerProps {
  audioId: string;
  label?: string;
  defaultAudioUrl?: string;
  fallbackTtsText?: string;
  fallbackLines?: ExamListeningLine[];
  examMode?: boolean;
  playedOnce?: boolean;
  onPlayedOnce?: () => void;
  onActiveLineChange?: (lineIdx: number) => void;
  compact?: boolean;
}

const SPEED_OPTIONS = [0.75, 0.85, 1.0, 1.15, 1.25];

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function splitShadowingChunks(text?: string, lines?: ExamListeningLine[]): string[] {
  if (lines && lines.length > 0) {
    return lines.map((l) => l.text.trim()).filter(Boolean);
  }
  if (!text) return [];
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const SmartAudioPlayer: React.FC<SmartAudioPlayerProps> = ({
  audioId,
  label,
  defaultAudioUrl,
  fallbackTtsText,
  fallbackLines,
  examMode = false,
  playedOnce = false,
  onPlayedOnce,
  onActiveLineChange,
  compact = false,
}) => {
  const [savedUrl, setSavedUrl] = useState<string>(() => getSavedItemAudioUrl(audioId));
  const [localFileUrl, setLocalFileUrl] = useState<string>('');
  const [localFileName, setLocalFileName] = useState<string>('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');

  const [rate, setRate] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Shadowing state
  const [shadowingActive, setShadowingActive] = useState(false);
  const [shadowIdx, setShadowIdx] = useState(0);
  const [shadowPhase, setShadowPhase] = useState<'listen' | 'repeat'>('listen');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const shadowTimerRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);

  const resolvedRegistry = getResolvedAudioUrl(audioId, defaultAudioUrl);
  const activeAudioSrc = localFileUrl || savedUrl || resolvedRegistry.url || '';
  const displayFileName = localFileName || resolvedRegistry.fileName || '';
  const hasRealAudio = Boolean(activeAudioSrc);

  const shadowChunks = useMemo(
    () => splitShadowingChunks(fallbackTtsText, fallbackLines),
    [fallbackTtsText, fallbackLines]
  );

  // Sync savedUrl when audioId changes
  useEffect(() => {
    stopAll();
    setLocalFileUrl('');
    setLocalFileName('');
    setSavedUrl(getSavedItemAudioUrl(audioId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioId]);

  // Apply playbackRate to real audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (shadowTimerRef.current) window.clearTimeout(shadowTimerRef.current);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const stopAll = () => {
    cancelledRef.current = true;
    if (shadowTimerRef.current) {
      window.clearTimeout(shadowTimerRef.current);
      shadowTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setShadowingActive(false);
    onActiveLineChange?.(-1);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopAll();
    if (localFileUrl) URL.revokeObjectURL(localFileUrl);
    const objUrl = URL.createObjectURL(file);
    setLocalFileUrl(objUrl);
    setLocalFileName(file.name);
    setCurrentTime(0);
    setDuration(0);
  };

  const handleSaveUrl = () => {
    const trimmed = urlDraft.trim();
    setSavedUrl(trimmed);
    setSavedItemAudioUrl(audioId, trimmed);
    setShowUrlInput(false);
  };

  const clearCustomAudio = () => {
    stopAll();
    if (localFileUrl) URL.revokeObjectURL(localFileUrl);
    setLocalFileUrl('');
    setLocalFileName('');
    setSavedUrl('');
    setSavedItemAudioUrl(audioId, '');
  };

  const togglePlayRealAudio = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      if (examMode && playedOnce) return;
      el.playbackRate = rate;
      el.play()
        .then(() => {
          setIsPlaying(true);
          onPlayedOnce?.();
        })
        .catch(() => setIsPlaying(false));
    }
  };

  const seekBy = (delta: number) => {
    const el = audioRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(el.duration || 0, el.currentTime + delta));
    el.currentTime = next;
    setCurrentTime(next);
  };

  const playTtsFallback = () => {
    if (!('speechSynthesis' in window)) return;
    if (examMode && playedOnce) return;
    stopAll();
    cancelledRef.current = false;
    setIsPlaying(true);
    onPlayedOnce?.();

    const voices = window.speechSynthesis.getVoices();
    const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

    if (fallbackLines && fallbackLines.length > 0) {
      let idx = 0;
      const speakNext = () => {
        if (cancelledRef.current || idx >= fallbackLines.length) {
          setIsPlaying(false);
          onActiveLineChange?.(-1);
          return;
        }
        onActiveLineChange?.(idx);
        const line = fallbackLines[idx];
        const u = new SpeechSynthesisUtterance(line.text);
        u.lang = 'en-GB';
        u.rate = rate;
        if (enVoices.length > 1) {
          u.voice = line.voice === 'male' ? enVoices[0] : enVoices[1];
        }
        u.onend = () => {
          idx += 1;
          speakNext();
        };
        u.onerror = () => {
          setIsPlaying(false);
          onActiveLineChange?.(-1);
        };
        window.speechSynthesis.speak(u);
      };
      speakNext();
    } else if (fallbackTtsText) {
      const u = new SpeechSynthesisUtterance(fallbackTtsText);
      u.lang = 'en-GB';
      u.rate = rate;
      u.onend = () => setIsPlaying(false);
      u.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(u);
    } else {
      setIsPlaying(false);
    }
  };

  const startShadowing = (startIndex = 0) => {
    if (shadowChunks.length === 0 || !('speechSynthesis' in window)) return;
    stopAll();
    cancelledRef.current = false;
    setShadowingActive(true);

    const runChunk = (i: number) => {
      if (cancelledRef.current || i >= shadowChunks.length) {
        setShadowingActive(false);
        setIsPlaying(false);
        onActiveLineChange?.(-1);
        return;
      }
      setShadowIdx(i);
      setShadowPhase('listen');
      setIsPlaying(true);
      onActiveLineChange?.(i);

      const u = new SpeechSynthesisUtterance(shadowChunks[i]);
      u.lang = 'en-GB';
      u.rate = Math.min(rate, 0.95);
      u.onend = () => {
        if (cancelledRef.current) return;
        setShadowPhase('repeat');
        // Pause proportional to sentence length (min 2.8s, max 6s) for learner to repeat aloud
        const waitMs = Math.min(6000, Math.max(2800, shadowChunks[i].length * 55));
        shadowTimerRef.current = window.setTimeout(() => {
          if (!cancelledRef.current) runChunk(i + 1);
        }, waitMs);
      };
      u.onerror = () => {
        setShadowingActive(false);
        setIsPlaying(false);
      };
      window.speechSynthesis.speak(u);
    };

    runChunk(startIndex);
  };

  return (
    <div
      className={`rounded-2xl border border-slate-700/70 bg-slate-900/90 text-slate-100 ${
        compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'
      }`}
    >
      {/* Hidden native audio element */}
      {hasRealAudio && (
        <audio
          ref={audioRef}
          src={activeAudioSrc}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || 0);
            e.currentTarget.playbackRate = rate;
          }}
          onEnded={() => setIsPlaying(false)}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.ogg"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Top row: Source badge + Upload/URL buttons */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
              hasRealAudio
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
            }`}
          >
            {hasRealAudio ? '🎧 MP3 thật' : '🔊 Giọng đọc AI (TTS)'}
          </span>
          {label && <span className="text-xs font-semibold text-slate-300">{label}</span>}
          {displayFileName && (
            <span className="text-[11px] text-emerald-300 truncate max-w-[180px]" title={displayFileName}>
              {displayFileName}
            </span>
          )}
        </div>

        {!examMode && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700"
              title="Chọn file MP3/WAV từ máy tính hoặc điện thoại"
            >
              <Upload className="w-3 h-3 text-emerald-400" /> Gắn MP3
            </button>
            <button
              type="button"
              onClick={() => {
                setUrlDraft(savedUrl);
                setShowUrlInput((s) => !s);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700"
              title="Dán link audio MP3 (Cloudflare R2 / Drive / URL)"
            >
              <Link2 className="w-3 h-3 text-sky-400" /> Link Audio
            </button>
            {(localFileUrl || savedUrl) && (
              <button
                type="button"
                onClick={clearCustomAudio}
                className="p-1 rounded-lg bg-slate-800 hover:bg-rose-600/30 text-slate-400 hover:text-rose-300"
                title="Gỡ audio tùy chỉnh"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Optional URL input */}
      {showUrlInput && !examMode && (
        <div className="flex items-center gap-2">
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="Dán link .mp3 trực tiếp (ví dụ: /audio/cam20-t1-p1.mp3 hoặc https://...)"
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-indigo-500 outline-none"
          />
          <button
            type="button"
            onClick={handleSaveUrl}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
          >
            Lưu
          </button>
        </div>
      )}

      {/* Main Transport Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {hasRealAudio ? (
          <>
            <button
              type="button"
              disabled={examMode && playedOnce && !isPlaying}
              onClick={togglePlayRealAudio}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold shadow"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Tạm dừng' : examMode && playedOnce ? 'Đã phát 1 lần' : 'Phát MP3'}
            </button>
            {!examMode && (
              <>
                <button
                  type="button"
                  onClick={() => seekBy(-5)}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> -5s
                </button>
                <button
                  type="button"
                  onClick={() => seekBy(-3)}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
                >
                  -3s
                </button>
                <button
                  type="button"
                  onClick={() => seekBy(5)}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
                >
                  +5s <RotateCw className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </>
        ) : (
          <>
            {!isPlaying || shadowingActive ? (
              <button
                type="button"
                disabled={examMode && playedOnce}
                onClick={playTtsFallback}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold shadow"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {examMode && playedOnce ? 'Đã phát 1 lần' : 'Phát Audio'}
              </button>
            ) : (
              <button
                type="button"
                onClick={stopAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                <Square className="w-3.5 h-3.5" /> Dừng
              </button>
            )}
          </>
        )}

        {/* Shadowing button */}
        {!examMode && shadowChunks.length > 0 && (
          <button
            type="button"
            onClick={() => (shadowingActive ? stopAll() : startShadowing(0))}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
              shadowingActive
                ? 'bg-amber-500 text-slate-950 animate-pulse'
                : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30'
            }`}
            title="Nghe từng câu rồi dừng tự động để bạn nói nhại theo"
          >
            <Repeat className="w-3.5 h-3.5" />
            {shadowingActive ? 'Dừng Shadowing' : 'Shadowing (Nói nhại)'}
          </button>
        )}

        {/* Speed Selector */}
        {!examMode && (
          <div className="flex items-center gap-1 ml-auto bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            {SPEED_OPTIONS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setRate(sp)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition ${
                  rate === sp ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Progress Bar for Real Audio */}
      {hasRealAudio && (
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
          <span>{formatSec(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={currentTime}
            disabled={examMode}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (audioRef.current) audioRef.current.currentTime = val;
              setCurrentTime(val);
            }}
            className="flex-1 accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
          <span>{formatSec(duration)}</span>
        </div>
      )}

      {/* Shadowing live banner */}
      {shadowingActive && shadowChunks[shadowIdx] && (
        <div
          className={`rounded-xl p-3 border text-xs space-y-1 ${
            shadowPhase === 'repeat'
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-amber-500/40 bg-amber-500/10'
          }`}
        >
          <div className="flex items-center justify-between font-bold">
            <span className={shadowPhase === 'repeat' ? 'text-emerald-300' : 'text-amber-300'}>
              {shadowPhase === 'repeat'
                ? '🗣️ Đến lượt bạn đọc to nhại theo!'
                : '👂 Đang đọc mẫu — chú ý ngữ điệu & nối âm...'}
            </span>
            <span className="text-slate-400">
              Câu {shadowIdx + 1}/{shadowChunks.length}
            </span>
          </div>
          <div className="text-slate-100 font-medium">{shadowChunks[shadowIdx]}</div>
        </div>
      )}
    </div>
  );
};
