import { useCallback, useEffect, useRef, useState } from 'react';
import { getPackFile } from '../../services/packStore';
import { addToLog } from '../../services/studyLog';

/** Phát đúng một khoảng trong file audio của gói. */
export function useClipPlayer(packId: string, file: string) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const range = useRef<{ start: number; end: number; onEnd?: () => void } | null>(null);
  const timer = useRef(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [rate, setRate] = useState(1);
  const rateRef = useRef(1);
  rateRef.current = rate;

  useEffect(() => {
    let alive = true;
    let url = '';
    const el = new Audio();
    el.preload = 'auto';
    audio.current = el;
    setStatus('loading');
    getPackFile(packId, file).then((blob) => {
      if (!alive) return;
      if (!blob) return setStatus('missing');
      url = URL.createObjectURL(blob);
      el.src = url;
      el.onloadedmetadata = () => alive && setStatus('ready');
      el.onerror = () => alive && setStatus('missing');
    });
    return () => {
      alive = false;
      window.clearInterval(timer.current);
      el.pause();
      el.removeAttribute('src');
      if (url) URL.revokeObjectURL(url);
    };
  }, [packId, file]);

  const stop = useCallback(() => {
    window.clearInterval(timer.current);
    audio.current?.pause();
    setPlaying(false);
  }, []);

  const play = useCallback(async (start: number, end: number, onEnd?: () => void) => {
    const el = audio.current;
    if (!el) return;
    window.clearInterval(timer.current);
    range.current = { start, end, onEnd };
    el.currentTime = start;
    el.playbackRate = rateRef.current;
    setPosition(0);
    try {
      await el.play();
    } catch {
      setPlaying(false);
      return;
    }
    setPlaying(true);
    timer.current = window.setInterval(() => {
      const r = range.current;
      if (!r) return;
      setPosition(Math.min(1, Math.max(0, (el.currentTime - r.start) / (r.end - r.start))));
      if (el.currentTime >= r.end || el.ended) {
        window.clearInterval(timer.current);
        el.pause();
        setPlaying(false);
        addToLog({ playedSec: Math.round(r.end - r.start) });
        r.onEnd?.();
      }
    }, 40);
  }, []);

  useEffect(() => { if (audio.current) audio.current.playbackRate = rate; }, [rate]);
  return { status, playing, position, rate, setRate, play, stop };
}
export type ClipPlayer = ReturnType<typeof useClipPlayer>;
