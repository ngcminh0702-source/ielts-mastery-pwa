import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ExternalLink, Pause, Play, Rewind } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { lookupMeaning } from '../../services/deck';
import {
  clock, extraMinutes, finishExtra, levelOf, loadExtra, moreListening, openExtra, pickExtra, readExtra, swapExtra,
  type ExtraData, type ExtraItem, type Feel,
} from '../../services/extraListen';
import { getPackFile } from '../../services/packStore';
import { getTodayISO } from '../../services/srs';
import { addToLog, markTask } from '../../services/studyLog';
import { Button, Meter } from '../ui';

const RATES = [0.75, 0.9, 1];
/** Gói mp3 dự phòng, dùng khi trang VOA không mở được. */
export const EXTRA_PACK = 'voa';

/** Phát mp3 từ trang gốc. Hỏng thì tự chuyển sang gói dự phòng trên máy nếu đã nhập. */
function useStream(item: ExtraItem) {
  const el = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false);
  const [heard, setHeard] = useState(false);
  const [rate, setRate] = useState(1);
  useEffect(() => {
    const a = new Audio();
    let blobUrl = '';
    let alive = true;
    let mark = -1;
    let unsaved = 0;
    a.preload = 'none';
    a.src = item.mp3;
    el.current = a;
    setPlaying(false); setTime(0); setFailed(false); setHeard(false); setRate(1);
    const save = () => { if (unsaved >= 1) { addToLog({ playedSec: Math.round(unsaved) }); unsaved = 0; } };
    a.onplay = () => { mark = a.currentTime; setPlaying(true); };
    a.onpause = () => { setPlaying(false); save(); };
    a.onseeking = () => { mark = -1; };
    a.ontimeupdate = () => {
      const t = a.currentTime;
      // Chỉ cộng phần nghe thật, không tính đoạn tua.
      if (mark >= 0 && t > mark && t - mark < 3) unsaved += t - mark;
      mark = t;
      setTime(t);
      if (t > item.sec * 0.9) setHeard(true);
      if (unsaved > 30) save();
    };
    a.onended = () => { setHeard(true); setPlaying(false); save(); };
    a.onerror = () => {
      if (blobUrl) { setFailed(true); return; }
      const at = a.currentTime;
      void getPackFile(EXTRA_PACK, `audio/${item.id}.m4a`).then((blob) => {
        if (!alive) return;
        setPlaying(false);
        if (!blob) { setFailed(true); return; }
        blobUrl = URL.createObjectURL(blob);
        a.src = blobUrl;
        a.currentTime = at;
        a.play().catch(() => undefined);
      });
    };
    return () => { alive = false; save(); a.onpause = a.onerror = null; a.pause(); a.removeAttribute('src'); if (blobUrl) URL.revokeObjectURL(blobUrl); };
  }, [item]);
  const toggle = useCallback(() => { const a = el.current; if (!a) return; if (a.paused) a.play().catch(() => undefined); else a.pause(); }, []);
  const seek = useCallback((to: number) => { const a = el.current; if (a) { a.currentTime = Math.max(0, Math.min(item.sec - 0.5, to)); setTime(a.currentTime); } }, [item]);
  const speed = useCallback((r: number) => { if (el.current) { el.current.defaultPlaybackRate = r; el.current.playbackRate = r; } setRate(r); }, []);
  return { playing, time, failed, heard, rate, toggle, seek, speed };
}

export const ExtraListen: React.FC<{ lesson: number; done: boolean }> = ({ lesson, done }) => {
  const [data, setData] = useState<ExtraData | null>(null);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => { loadExtra().then(setData, () => setError(true)); }, []);
  const pick = useMemo(() => (data ? pickExtra(data, lesson, readExtra()) : null), [data, lesson, version]);
  if (error) return <section className="mt-6 rounded-xl border border-line bg-surface p-5"><h2 className="font-semibold">Nghe thêm</h2><p className="mt-1 text-sm text-muted">Chưa tải được danh sách bài nghe. Kiểm tra mạng rồi mở lại trang.</p></section>;
  if (!data || !pick) return null;
  const swap = () => { if (swapExtra(data, lesson, pick.item)) setVersion((v) => v + 1); };
  return <ExtraCard key={`${lesson}-${pick.item.id}`} lesson={lesson} item={pick.item} kind={pick.kind} easier={!!pick.easier} done={done} onSwap={swap} />;
};

type Step = 'listen' | 'questions' | 'text' | 'done';
const FEELS: [Feel, string][] = [[2, 'Hiểu gần hết'], [1, 'Hiểu một nửa'], [0, 'Chưa hiểu']];

const ExtraCard: React.FC<{ lesson: number; item: ExtraItem; kind: 'new' | 'again'; easier: boolean; done: boolean; onSwap: () => void }> = ({ lesson, item, kind, easier, done, onSwap }) => {
  const audio = useStream(item);
  const [step, setStep] = useState<Step>(done ? 'done' : 'listen');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [started, setStarted] = useState(false);
  const right = item.questions.filter((q, i) => answers[i] === q.answer).length;
  const more = moreListening(lesson);
  const start = () => { if (!started) { setStarted(true); openExtra(lesson, item.id); } audio.toggle(); };
  const finish = (feel: Feel) => {
    finishExtra(lesson, item.id, kind, { date: getTodayISO(), right, total: kind === 'new' ? item.questions.length : 0, feel });
    markTask('extra');
    setStep('done');
  };
  const level = levelOf(item.score);

  return (
    <section aria-label="Nghe thêm" className="mt-6 rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-start gap-4">
        <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border-2 ${step === 'done' ? 'border-ok bg-ok text-surface' : 'border-line'}`}>{step === 'done' && <Check className="size-4" strokeWidth={3} />}</span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-balance">{kind === 'again' ? 'Nghe lại' : 'Nghe thêm'}: {item.title}</h2>
          <p className="mt-0.5 text-sm text-muted">{item.vi}</p>
          <p className="mt-1 text-sm text-muted"><span className="font-medium text-ink">{level}</span>, {item.wpm} từ mỗi phút, bài dài {clock(item.sec)}</p>
        </div>
        <span className="shrink-0 text-sm text-muted tabular-nums">{extraMinutes(item, kind)} phút</span>
      </div>
      {easier && step === 'listen' && <p className="mt-3 rounded-lg bg-marker px-3 py-2 text-sm text-marker-ink">Hai bài trước hơi khó nên hôm nay nghe bài dễ hơn.</p>}

      {audio.failed ? (
        <div className="mt-4 rounded-lg bg-pen-soft p-4">
          <p>Không phát được bài này. Có thể mạng đang lỗi hoặc trang VOA đã đổi link.</p>
          <div className="mt-3 flex flex-wrap gap-2"><a href={item.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:border-brand">Mở trang gốc <ExternalLink className="size-4" /></a>{kind === 'new' && <Button onClick={onSwap}>Đổi bài khác</Button>}</div>
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="lg" onClick={start}>{audio.playing ? <Pause className="size-5" /> : <Play className="size-5" />}{audio.playing ? 'Dừng' : audio.time > 0 ? 'Nghe tiếp' : step === 'done' ? 'Nghe lại' : 'Nghe'}</Button>
            <Button variant="secondary" disabled={!started} onClick={() => audio.seek(audio.time - 5)} aria-label="Tua lại 5 giây"><Rewind className="size-4" /> 5 giây</Button>
            <div className="flex items-center" role="group" aria-label="Tốc độ">{RATES.map((r) => <Button key={r} size="sm" variant={audio.rate === r ? 'secondary' : 'quiet'} aria-pressed={audio.rate === r} onClick={() => audio.speed(r)}>{String(r).replace('.', ',')}x</Button>)}</div>
          </div>
          <div className="mt-3 flex items-center gap-3"><Meter value={(audio.time / item.sec) * 100} label="Vị trí đang nghe" className="flex-1" /><span className="text-sm text-muted tabular-nums">{clock(audio.time)} / {clock(item.sec)}</span></div>
        </div>
      )}

      {step === 'listen' && started && !audio.failed && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 basis-56 text-sm text-muted">{audio.heard ? (kind === 'new' ? 'Nghe xong một lượt rồi. Trả lời ba câu xem bắt được ý chính chưa.' : 'Giờ mở lời thoại, soát lại chỗ còn sót.') : 'Nghe hết một lượt, đừng dừng lại dịch. Sót chỗ nào kệ chỗ đó.'}</p>
          <Button variant={audio.heard ? 'primary' : 'secondary'} onClick={() => setStep(kind === 'new' ? 'questions' : 'text')}>{kind === 'new' ? 'Trả lời câu hỏi' : 'Mở lời thoại'}</Button>
        </div>
      )}

      {step === 'questions' && (
        <div className="mt-5 border-t border-line pt-5">
          <ol className="space-y-6">
            {item.questions.map((q, i) => (
              <li key={i}>
                <fieldset disabled={checked}>
                  <legend className="font-semibold">{i + 1}. {q.q}</legend>
                  <div className="mt-2 grid gap-2">
                    {q.options.map((o, k) => {
                      const on = answers[i] === k;
                      const cls = checked ? (k === q.answer ? 'border-ok bg-ok-soft' : on ? 'border-pen bg-pen-soft' : 'border-line') : on ? 'border-brand bg-brand-soft' : 'border-line hover:border-brand';
                      return <button key={o} type="button" aria-pressed={on} onClick={() => setAnswers((p) => ({ ...p, [i]: k }))} className={`min-h-12 rounded-lg border-2 px-4 py-2 text-left ${cls}`}>{o}</button>;
                    })}
                  </div>
                </fieldset>
                {checked && <p className="mt-2 text-sm"><span className={`font-semibold ${answers[i] === q.answer ? 'text-ok' : 'text-pen'}`}>{answers[i] === q.answer ? 'Đúng.' : 'Chưa đúng.'}</span> {q.why}</p>}
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="font-medium">{checked ? `Đúng ${right}/${item.questions.length}` : ''}</p>
            {checked ? <Button onClick={() => { audio.seek(0); setStep('text'); }}>Mở lời thoại nghe lại</Button> : <Button disabled={Object.keys(answers).length < item.questions.length} onClick={() => setChecked(true)}>Kiểm tra</Button>}
          </div>
        </div>
      )}

      {step === 'text' && (
        <div className="mt-5 border-t border-line pt-5">
          <Transcript item={item} />
          <div className="mt-6 border-t border-line pt-5">
            <h3 className="font-semibold">Nghe lại xong thấy thế nào?</h3>
            <div className="mt-3 flex flex-wrap gap-2">{FEELS.map(([f, label]) => <Button key={f} variant="secondary" onClick={() => finish(f)}>{label}</Button>)}</div>
          </div>
        </div>
      )}

      {step === 'done' && <details className="mt-4"><summary className="inline-flex min-h-11 items-center text-sm font-semibold text-brand">Xem lời thoại</summary><div className="mt-2"><Transcript item={item} /></div></details>}

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        {kind === 'new' && step === 'listen' && !audio.failed && <button type="button" onClick={onSwap} className="min-h-10 font-semibold text-brand hover:underline">Đổi bài khác</button>}
        <a href={more.url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1 text-muted hover:text-brand">Muốn nghe nữa: {more.label} <ExternalLink className="size-3.5" /></a>
        <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1 text-muted hover:text-brand">Nguồn: VOA Learning English <ExternalLink className="size-3.5" /></a>
      </div>
    </section>
  );
};

/** Lời thoại bấm được từng từ. Từ lạ thêm vào phần ôn kèm câu chứa nó. */
const Transcript: React.FC<{ item: ExtraItem }> = ({ item }) => {
  const { srsItems, addSrsItem } = useApp();
  const [word, setWord] = useState<{ w: string; sentence: string } | null>(null);
  const [meaning, setMeaning] = useState('');
  const known = useMemo(() => new Set(srsItems.map((i) => i.front.toLowerCase())), [srsItems]);
  const sentenceOf = (w: string) => {
    const stem = w.toLowerCase().slice(0, Math.max(3, w.length - 2));
    return item.paras.flatMap((p) => p.replace(/^[A-Z][\w .]{0,20}: /, '').split(/(?<=[.!?])["”]?\s+/)).find((s) => s.toLowerCase().includes(stem)) ?? '';
  };
  const choose = (w: string, sentence: string) => {
    setWord({ w, sentence });
    const own = item.hard.find((h) => h.w.toLowerCase() === w);
    setMeaning(own?.vi ?? '');
    if (!own) void lookupMeaning(w).then((m) => { if (m) setMeaning((cur) => cur || m); });
  };
  const onText = (e: React.MouseEvent) => {
    const w = (e.target as HTMLElement).dataset?.w;
    if (w) choose(w, sentenceOf(w));
  };
  const add = (front: string, back: string, example: string) => { if (back.trim() && !known.has(front.toLowerCase())) addSrsItem({ type: front.includes(' ') ? 'phrasal' : 'vocab', front, back: back.trim(), example }); };
  return (
    <div>
      <p className="text-sm text-muted">Bấm vào từ lạ để lưu vào phần ôn.</p>
      <div onClick={onText} className="mt-3 max-h-96 space-y-3 overflow-y-auto text-lg leading-relaxed">
        {item.paras.map((p, i) => {
          const who = /^([A-Z][\w .]{0,20}): /.exec(p);
          return <p key={i}>{who && <strong className="font-semibold">{who[1]}: </strong>}{(who ? p.slice(who[0].length) : p).split(/(\s+)/).map((t, k) => { const w = t.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '').toLowerCase().replace(/[’']s$/, ''); return w ? <span key={k} data-w={w} className={`cursor-pointer rounded hover:bg-brand-soft ${word?.w === w ? 'bg-marker text-marker-ink' : ''}`}>{t}</span> : t; })}</p>;
        })}
      </div>
      {word && (
        <form onSubmit={(e) => { e.preventDefault(); add(word.w, meaning, word.sentence); setWord(null); }} className="mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-brand-soft p-3">
          <strong className="min-w-20">{word.w}</strong>
          {known.has(word.w) ? <span className="text-sm">Đã có trong phần ôn</span> : <>
            <input value={meaning} onChange={(e) => setMeaning(e.target.value)} aria-label={`Nghĩa của ${word.w}`} placeholder="Gõ nghĩa tiếng Việt" className="min-h-11 min-w-0 flex-1 basis-40 rounded-lg border border-line bg-surface px-3 focus:border-brand focus:outline-none" />
            <Button type="submit" size="sm" disabled={!meaning.trim()}>Lưu vào phần ôn</Button>
          </>}
          <Button size="sm" variant="quiet" onClick={() => setWord(null)}>Đóng</Button>
        </form>
      )}
      <h3 className="mt-5 font-semibold">Từ đáng học trong bài</h3>
      <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
        {item.hard.map((h) => { const has = known.has(h.w.toLowerCase()); return (
          <li key={h.w} className="flex min-h-12 items-center gap-3 border-b border-line py-1.5"><span className="min-w-0 flex-1"><strong className="font-semibold">{h.w}</strong> <span className="text-sm text-muted">{h.vi}</span></span><Button size="sm" variant="quiet" disabled={has} aria-label={`Lưu ${h.w}`} onClick={() => add(h.w, h.vi, sentenceOf(h.w.split(' ')[0]))}>{has ? 'Đã lưu' : 'Lưu'}</Button></li>
        ); })}
      </ul>
    </div>
  );
};
