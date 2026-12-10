import React, { useEffect, useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import {
  CheckSquare,
  ExternalLink,
  FileText,
  Headphones,
  Loader2,
  Mic,
  PenTool,
  RotateCcw,
  Sparkles,
  Square,
  Upload,
} from 'lucide-react';
import { DriveResource } from '../types';
import { useApp } from '../context/AppContext';
import { gradeIeltsWriting } from '../services/gemini';

function classifyStage(folder: string, name: string): 1 | 2 | 3 | 4 {
  const s = `${folder} ${name}`.toLowerCase();
  if (s.includes('cambridge ielts academic 15') || s.includes('cam 20') || s.includes('cambridge ielts 20')) {
    return 4;
  }
  if (s.includes('advantage writing') || s.includes('idea for writing') || s.includes('cambridge guide')) {
    return 3;
  }
  if (s.includes('complete ielts') || s.includes('sách colin') || s.includes('collins') || s.includes('cambridge vocabulary')) {
    return 2;
  }
  return 1;
}

function toDrivePreviewUrl(url: string): string {
  if (!url) return '';
  return url.replace(/\/view(\?.*)?$/, '/preview');
}

type ToolTab = 'dictation' | 'writing' | 'speaking';

export const WorkspaceView: React.FC = () => {
  const { settings } = useApp();
  const [resources, setResources] = useState<DriveResource[]>([]);
  const [stageFilter, setStageFilter] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [selectedDoc, setSelectedDoc] = useState<DriveResource | null>(null);
  const [toolTab, setToolTab] = useState<ToolTab>('dictation');

  // Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioSrc, setAudioSrc] = useState<string>('');
  const [audioName, setAudioName] = useState<string>('');
  const [playbackRate, setPlaybackRate] = useState(1);

  // Dictation state
  const [dictationInput, setDictationInput] = useState('');
  const [transcriptRef, setTranscriptRef] = useState('');
  const [checkedDictation, setCheckedDictation] = useState(false);

  // Writing state
  const [writingPrompt, setWritingPrompt] = useState('');
  const [essay, setEssay] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');
  const [grading, setGrading] = useState(false);

  // Speaking recorder state
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}tai-lieu-drive.csv`)
      .then((r) => r.text())
      .then((csvText) => {
        const parsed = Papa.parse<Record<string, string>>(csvText, {
          header: true,
          skipEmptyLines: true,
        });
        const list: DriveResource[] = parsed.data
          .filter((row) => row['Tên tài liệu'] && row['Link xem/nhúng'])
          .map((row) => {
            const folder = row['Thư mục'] || '';
            const name = row['Tên tài liệu'] || '';
            const viewUrl = row['Link xem/nhúng'] || '';
            return {
              folder,
              name,
              mimeType: row['Loại file'] || '',
              viewUrl,
              previewUrl: toDrivePreviewUrl(viewUrl),
              stage: classifyStage(folder, name),
            };
          });
        setResources(list);
        const firstPdf = list.find((r) => r.mimeType.includes('pdf'));
        if (firstPdf) setSelectedDoc(firstPdf);
      })
      .catch(() => {});
  }, []);

  const filteredDocs = useMemo(() => {
    if (stageFilter === 0) return resources;
    return resources.filter((r) => r.stage === stageFilter);
  }, [resources, stageFilter]);

  const handleLocalAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (audioSrc) URL.revokeObjectURL(audioSrc);
    setAudioSrc(URL.createObjectURL(file));
    setAudioName(file.name);
  };

  const rewindAudio = (seconds: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - seconds);
  };

  const changeSpeed = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
  };

  // Dictation diff
  const dictationDiff = useMemo(() => {
    if (!checkedDictation || !transcriptRef.trim()) return null;
    const clean = (s: string) =>
      s
        .toLowerCase()
        .replace(/[.,!?;:"'()]/g, '')
        .split(/\s+/)
        .filter(Boolean);
    const refWords = clean(transcriptRef);
    const userWords = clean(dictationInput);
    let matches = 0;
    const tokens = refWords.map((w, idx) => {
      const ok = userWords[idx] === w;
      if (ok) matches++;
      return { word: w, userWord: userWords[idx] || '___', ok };
    });
    const accuracy = refWords.length ? Math.round((matches / refWords.length) * 100) : 0;
    return { tokens, accuracy };
  }, [checkedDictation, transcriptRef, dictationInput]);

  // Word count
  const wordCount = useMemo(() => {
    const trimmed = essay.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [essay]);

  const handleGradeWriting = async () => {
    if (!essay.trim()) return;
    setGrading(true);
    setAiFeedback('');
    try {
      const fb = await gradeIeltsWriting(
        settings.geminiApiKey,
        settings.geminiModel,
        writingPrompt,
        essay
      );
      setAiFeedback(fb);
    } catch (err) {
      setAiFeedback(err instanceof Error ? err.message : 'Lỗi chấm bài AI');
    } finally {
      setGrading(false);
    }
  };

  const toggleRecording = async () => {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
    } catch {
      alert('Không thể truy cập Micro. Vui lòng cấp quyền Micro cho trình duyệt.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Stage filter & Resource selector */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            Kho tài liệu Google Drive ({filteredDocs.length} file từ tai-lieu-drive.csv)
          </h2>
          <div className="flex gap-1.5 flex-wrap">
            {([0, 1, 2, 3, 4] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStageFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  stageFilter === st
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {st === 0 ? 'Tất cả' : `GĐ ${st}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {filteredDocs.map((doc, idx) => {
            const active = selectedDoc?.viewUrl === doc.viewUrl;
            const isArchive = doc.mimeType.includes('zip') || doc.mimeType.includes('rar');
            return (
              <button
                key={idx}
                onClick={() => setSelectedDoc(doc)}
                className={`shrink-0 max-w-[230px] text-left px-3 py-2 rounded-xl border text-xs transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-300'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:border-slate-600'
                }`}
              >
                <div className="font-semibold truncate">{doc.name}</div>
                <div className="text-[11px] text-slate-400 truncate">
                  GĐ{doc.stage} • {isArchive ? 'Archive (Tải về)' : 'PDF Preview'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Split Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Google Drive Preview */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col min-h-[520px]">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/50">
            <span className="text-xs font-semibold truncate">
              {selectedDoc ? selectedDoc.name : 'Chọn tài liệu ở trên'}
            </span>
            {selectedDoc && (
              <a
                href={selectedDoc.viewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:underline shrink-0"
              >
                Mở Drive <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          {selectedDoc ? (
            <iframe
              src={selectedDoc.previewUrl}
              title={selectedDoc.name}
              className="w-full flex-1 min-h-[480px] bg-slate-950"
              allow="autoplay"
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400 p-6">
              Chọn một tài liệu PDF/Audio để nhúng trực tiếp tại đây.
            </div>
          )}
        </div>

        {/* Right: 4-Skills Practice Tools */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col space-y-4">
          {/* Audio Player Bar (-3s / -5s) */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold flex items-center gap-1.5 text-cyan-400">
                <Headphones className="w-4 h-4" />
                {audioName || 'Trình phát Audio (-3s / -5s)'}
              </span>
              <label className="cursor-pointer inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500">
                <Upload className="w-3 h-3" />
                Chọn file MP3/WAV
                <input type="file" accept="audio/*" onChange={handleLocalAudio} className="hidden" />
              </label>
            </div>
            {audioSrc && <audio ref={audioRef} src={audioSrc} controls className="w-full h-9" />}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => rewindAudio(3)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition"
              >
                <RotateCcw className="w-3 h-3" /> -3s
              </button>
              <button
                onClick={() => rewindAudio(5)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition"
              >
                <RotateCcw className="w-3 h-3" /> -5s
              </button>
              <div className="ml-auto flex gap-1">
                {[0.75, 1, 1.25].map((r) => (
                  <button
                    key={r}
                    onClick={() => changeSpeed(r)}
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      playbackRate === r
                        ? 'bg-cyan-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tool Tabs */}
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              onClick={() => setToolTab('dictation')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                toolTab === 'dictation' ? 'bg-indigo-600 text-white' : 'text-slate-500'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" /> Dictation
            </button>
            <button
              onClick={() => setToolTab('writing')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                toolTab === 'writing' ? 'bg-indigo-600 text-white' : 'text-slate-500'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" /> Writing + AI
            </button>
            <button
              onClick={() => setToolTab('speaking')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                toolTab === 'speaking' ? 'bg-indigo-600 text-white' : 'text-slate-500'
              }`}
            >
              <Mic className="w-3.5 h-3.5" /> Speaking
            </button>
          </div>

          {/* Dictation */}
          {toolTab === 'dictation' && (
            <div className="space-y-3 flex-1 flex flex-col">
              <textarea
                value={dictationInput}
                onChange={(e) => {
                  setDictationInput(e.target.value);
                  setCheckedDictation(false);
                }}
                rows={4}
                placeholder="Nghe audio và gõ lại chính xác những gì bạn nghe được..."
                className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-3 text-sm outline-none"
              />
              <textarea
                value={transcriptRef}
                onChange={(e) => {
                  setTranscriptRef(e.target.value);
                  setCheckedDictation(false);
                }}
                rows={3}
                placeholder="Dán Transcript gốc vào đây để tự chấm lỗi từng từ..."
                className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-3 text-sm outline-none"
              />
              <button
                onClick={() => setCheckedDictation(true)}
                className="py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                Chấm chính tả tự động
              </button>
              {dictationDiff && (
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-sm space-y-2">
                  <div className="text-xs font-bold text-emerald-400">
                    Độ chính xác: {dictationDiff.accuracy}%
                  </div>
                  <div className="flex flex-wrap gap-1.5 leading-relaxed">
                    {dictationDiff.tokens.map((t, i) => (
                      <span
                        key={i}
                        className={`px-1.5 py-0.5 rounded text-xs ${
                          t.ok
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300 underline decoration-rose-500'
                        }`}
                        title={t.ok ? 'Đúng' : `Bạn gõ: ${t.userWord}`}
                      >
                        {t.word}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Writing */}
          {toolTab === 'writing' && (
            <div className="space-y-3 flex-1 flex flex-col">
              <input
                value={writingPrompt}
                onChange={(e) => setWritingPrompt(e.target.value)}
                placeholder="Nhập đề bài IELTS Writing Task 1 / Task 2..."
                className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm outline-none"
              />
              <div className="relative flex-1">
                <textarea
                  value={essay}
                  onChange={(e) => setEssay(e.target.value)}
                  rows={8}
                  placeholder="Viết bài luận của bạn tại đây..."
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-3 text-sm outline-none"
                />
                <div className="text-right text-xs text-slate-400 mt-1">
                  Số từ: <strong className="text-indigo-400">{wordCount}</strong> words
                </div>
              </div>
              <button
                onClick={handleGradeWriting}
                disabled={grading || !essay.trim()}
                className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                {grading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {grading ? 'Đang chấm bài...' : 'Chấm bài & Sửa lỗi bằng Gemini AI'}
              </button>
              {aiFeedback && (
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto text-slate-200">
                  {aiFeedback}
                </div>
              )}
            </div>
          )}

          {/* Speaking */}
          {toolTab === 'speaking' && (
            <div className="flex-1 flex flex-col items-center justify-center py-8 space-y-4">
              <button
                onClick={toggleRecording}
                className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition ${
                  recording
                    ? 'bg-rose-600 animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-500'
                }`}
              >
                {recording ? <Square className="w-7 h-7" /> : <Mic className="w-8 h-8" />}
              </button>
              <div className="text-sm font-semibold">
                {recording ? 'Đang thu âm... Nhấn để dừng' : 'Nhấn Micro để bắt đầu thu âm Speaking'}
              </div>
              {recordedUrl && (
                <div className="w-full space-y-2 pt-4">
                  <audio src={recordedUrl} controls className="w-full" />
                  <a
                    href={recordedUrl}
                    download={`ielts-speaking-${Date.now()}.webm`}
                    className="block text-center text-xs text-indigo-400 hover:underline"
                  >
                    Tải file thu âm về máy
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
