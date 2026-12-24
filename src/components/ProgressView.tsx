import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { checkupDue, readCheckups, saveCheckup, summarizeWeeks, type Checkup } from '../services/checkup';
import { recentBand } from '../services/band';
import { typeStats, TYPE_LABEL, TYPE_TIP, weakestType } from '../services/examTypes';
import { mockResults } from '../services/mocks';
import { BandChart } from './BandChart';
import { buildChoices, COMMON_WORDS, loadDeck, type DeckEntry } from '../services/deck';
import type { DictationResult } from '../services/dictation';
import { isExamAudio, listClips, pickDictation, clipSentences, readClipProgress, type ClipRef } from '../services/listening';
import { useListeningPacks } from '../services/packStore';
import { skillLabel } from '../services/lessonStore';
import { FAST_MS, getTodayISO, SRS_INTERVALS, type SrsGrade } from '../services/srs';
import { useStudyLog } from '../services/studyLog';
import type { NavTab } from '../App';
import { Dictation } from './listening/ClipSession';
import { useClipPlayer } from './listening/useClipPlayer';
import { Button, Card, Meter } from './ui';
import { WordQuiz } from './vocab/WordQuiz';

const shortDate = (iso: string) => `${Number(iso.slice(8))}/${Number(iso.slice(5, 7))}`;
const pct = (v: number | null) => (v === null ? '–' : `${v}%`);

export const ProgressView: React.FC<{ onNavigate: (tab: NavTab) => void }> = ({ onNavigate }) => {
  const { srsItems, examHistory, progress } = useApp();
  const log = useStudyLog();
  const today = getTodayISO();
  const [testing, setTesting] = useState(false);
  const checkups = useMemo(readCheckups, [testing]);
  const weeks = useMemo(() => summarizeWeeks(log, today, 6), [log, today]);
  const [now, before] = weeks;
  const clips = Object.values(readClipProgress()).filter((c) => c.wpm);
  const recentWpm = clips.slice(-5);
  const wpm = recentWpm.length ? Math.round(recentWpm.reduce((a, c) => a + (c.wpm ?? 0), 0) / recentWpm.length) : null;
  const fast = srsItems.filter((i) => i.lastMs !== undefined && i.lastMs <= FAST_MS).length;
  const mastered = srsItems.filter((i) => i.stepIndex >= SRS_INTERVALS.length).length;
  const bands = (['Listening', 'Reading', 'Writing', 'Speaking'] as const).map((s) => ({ skill: s, band: recentBand(examHistory, s) }));

  const types = useMemo(() => typeStats(examHistory), [examHistory]);
  const weakest = weakestType(types);
  const mocks = useMemo(() => mockResults(examHistory), [examHistory]);

  if (testing) return <CheckupSession onClose={() => setTesting(false)} />;
  const change = now.heardPct !== null && before.heardPct !== null ? now.heardPct - before.heardPct : null;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Tiến bộ</h1>
      <section className="notebook mt-5 rounded-xl border border-line">
        <div className="notebook-margin ml-5 px-5 py-7 sm:ml-14 sm:px-8">
          <p className="text-muted">Nghe được ngay lần đầu, 7 ngày qua</p>
          <p className="mt-1 text-6xl font-bold tabular-nums">{pct(now.heardPct)}</p>
          <p className="mt-3 max-w-prose">{now.heardPct === null ? 'Làm một đoạn trong Luyện nghe là có số đầu tiên.' : change === null ? 'Tuần sau sẽ có số để so.' : change === 0 ? 'Bằng tuần trước.' : `${change > 0 ? 'Tăng' : 'Giảm'} ${Math.abs(change)} điểm so với tuần trước.`}</p>
          {now.heardPct === null && <Button className="mt-4" onClick={() => onNavigate('listen')}>Luyện nghe</Button>}
        </div>
      </section>

      <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-3">
        <div><dt className="text-sm text-muted">Tốc độ nói đã luyện</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{wpm ?? '–'}<span className="text-base font-medium text-muted"> từ/phút</span></dd><p className="mt-1 text-sm text-muted">Trung bình 5 đoạn gần nhất</p></div>
        <div><dt className="text-sm text-muted">Từ phản xạ dưới 3 giây</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{fast}<span className="text-base font-medium text-muted"> / {srsItems.length}</span></dd><p className="mt-1 text-sm text-muted">{mastered} từ đã thuộc hẳn</p></div>
        <div><dt className="text-sm text-muted">Tổng giờ học</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{(progress.totalMinutes / 60).toFixed(1).replace('.', ',')}<span className="text-base font-medium text-muted"> giờ</span></dd><p className="mt-1 text-sm text-muted">Đến bài {progress.currentLessonDay}/252</p></div>
      </dl>

      <section className="mt-9">
        <h2 className="text-xl font-bold">Band ước lượng</h2>
        <p className="mt-1 text-sm text-muted">Nghe và Đọc tính từ 40 câu gần nhất. Mục tiêu 6.5 đến 7.0.</p>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {bands.map((b) => (
            <li key={b.skill} className="flex min-h-13 items-center gap-4"><span className="w-14 font-medium">{skillLabel(b.skill)}</span>{b.band === null ? <span className="text-muted">Chưa làm đề nào</span> : <><Meter value={(b.band / 9) * 100} label={`${skillLabel(b.skill)} band ${b.band}`} className="flex-1" /><strong className="w-10 text-right text-lg tabular-nums">{b.band.toFixed(1)}</strong></>}</li>
          ))}
        </ul>
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold">Thi thử so với mục tiêu</h2>
        <p className="mt-1 text-sm text-muted">Thi đủ bốn kỹ năng ở tuần 20, 24, 28, 32 và 35. Mốc là mục tiêu để nhắm tới, không phải dự đoán.</p>
        <BandChart results={mocks} />
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold">Đúng theo dạng câu</h2>
        {types.length === 0 ? <p className="mt-1 text-muted">Làm một phần trong Thi thử là có số. Đề làm từ trước chưa ghi dạng câu nên không tính ở đây.</p> : (
          <>
            {weakest && <p className="mt-2 rounded-lg bg-marker p-3 text-marker-ink"><b>{TYPE_LABEL[weakest.type]}</b> ({skillLabel(weakest.skill)}) đang yếu nhất. {TYPE_TIP[weakest.type]}</p>}
            <ul className="mt-3 divide-y divide-line border-y border-line">{types.map((s) => (
              <li key={`${s.skill}-${s.type}`} className="flex min-h-13 flex-wrap items-center gap-x-4 gap-y-1 py-2">
                <span className="w-full font-medium sm:w-60">{TYPE_LABEL[s.type]} <span className="font-normal text-muted">{skillLabel(s.skill)}</span></span>
                <Meter value={s.pct} label={`${TYPE_LABEL[s.type]}, ${skillLabel(s.skill)}`} className="min-w-24 flex-1" />
                <span className="w-28 text-right tabular-nums">{s.pct}% <span className="text-sm text-muted">({s.right}/{s.total})</span></span>
              </li>
            ))}</ul>
          </>
        )}
      </section>

      <Card className="mt-9 p-5 sm:p-7">
        <h2 className="text-xl font-bold">Bài kiểm tra 2 tuần một lần</h2>
        <p className="mt-2 max-w-prose text-muted">15 từ nghe chọn nghĩa và 4 câu chép, khoảng 6 phút. Nội dung lấy ngẫu nhiên nên điểm phản ánh trình thật, không phải bài đã thuộc.</p>
        {checkups.length > 0 && (
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-80 text-left tabular-nums"><thead className="text-sm text-muted"><tr><th className="py-2 font-medium">Ngày</th><th className="font-medium">Đúng nghĩa</th><th className="font-medium">Dưới 3 giây</th><th className="font-medium">Chép được</th></tr></thead>
            <tbody className="divide-y divide-line">{checkups.slice(-6).reverse().map((c, i) => <tr key={i}><td className="py-2">{shortDate(c.date)}</td><td>{c.wordsRight}/{c.wordsTotal}</td><td>{c.wordsFast}/{c.wordsTotal}</td><td>{c.heardTotal ? `${Math.round((c.heard / c.heardTotal) * 100)}%` : '–'}</td></tr>)}</tbody></table></div>
        )}
        <Button className="mt-5" variant={checkupDue(checkups, today) ? 'primary' : 'secondary'} onClick={() => setTesting(true)}>{checkups.length ? 'Kiểm tra lại' : 'Kiểm tra lần đầu'}</Button>
      </Card>

      <section className="mt-9">
        <h2 className="text-xl font-bold">6 tuần gần đây</h2>
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[34rem] text-left tabular-nums">
          <thead className="text-sm text-muted"><tr><th className="py-2 font-medium">Từ ngày</th><th className="font-medium">Số buổi</th><th className="font-medium">Câu đúng</th><th className="font-medium">Nghe được</th><th className="font-medium">Từ nhanh</th><th className="font-medium">Phút audio</th></tr></thead>
          <tbody className="divide-y divide-line border-y border-line">{weeks.map((w) => <tr key={w.from}><td className="py-2.5">{shortDate(w.from)}</td><td>{w.days}</td><td>{w.answered ? `${w.correct}/${w.answered}` : '–'}</td><td>{pct(w.heardPct)}</td><td>{pct(w.fastPct)}</td><td>{w.listenMin || '–'}</td></tr>)}</tbody>
        </table></div>
      </section>
    </div>
  );
};

const sample = <T,>(list: T[], n: number): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
};

const CheckupSession: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { packs: allPacks } = useListeningPacks();
  const packs = useMemo(() => allPacks.filter((p) => !isExamAudio(p)), [allPacks]);
  const [words, setWords] = useState<{ d: DeckEntry; choices: string[] }[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [i, setI] = useState(0);
  const [score, setScore] = useState({ right: 0, fast: 0 });
  const [result, setResult] = useState<Checkup | null>(null);
  const clip = useMemo<ClipRef | null>(() => {
    const progress = readClipProgress();
    const fresh = packs.flatMap(listClips).filter((c) => !progress[c.key]?.done && pickDictation(clipSentences(c.track, c.clip)).length >= 4);
    return sample(fresh, 1)[0] ?? null;
  }, [packs]);
  useEffect(() => { loadDeck().then((deck) => setWords(sample(deck.slice(0, COMMON_WORDS), 15).map((d) => ({ d, choices: buildChoices({ front: d.w, back: d.m, pos: d.p }, deck) }))), () => setFailed(true)); }, []);

  const save = (heard: Record<number, DictationResult> | null) => {
    const r = Object.values(heard ?? {});
    const c: Checkup = { date: getTodayISO(), wordsRight: score.right, wordsFast: score.fast, wordsTotal: words!.length, heard: r.reduce((a, x) => a + x.heard, 0), heardTotal: r.reduce((a, x) => a + x.total, 0) };
    saveCheckup(c);
    setResult(c);
  };
  const next = () => (i + 1 < words!.length || clip ? setI(i + 1) : save(null));

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3"><h1 className="text-2xl font-bold">Kiểm tra ngắn</h1>{!result && <Button size="sm" variant="quiet" onClick={onClose}>Bỏ ngang</Button>}</div>
      <Card className="mt-4 p-5 sm:p-8">
        {failed ? <p>Chưa tải được bộ từ. Kiểm tra mạng rồi thử lại.</p> : result ? (
          <div><p className="text-xl font-semibold text-balance">Đúng {result.wordsRight}/{result.wordsTotal} từ, {result.wordsFast} từ dưới 3 giây.{result.heardTotal > 0 && ` Chép được ${Math.round((result.heard / result.heardTotal) * 100)}% số từ.`}</p><p className="mt-2 text-muted">Hai tuần nữa làm lại để so.</p><Button size="lg" className="mt-5" onClick={onClose}>Xem tiến bộ</Button></div>
        ) : !words ? <p className="text-muted">Đang chuẩn bị đề…</p> : i < words.length ? (
          <><p className="text-sm text-muted">Từ {i + 1}/{words.length}</p><WordQuiz key={i} review={false} word={{ front: words[i].d.w, back: words[i].d.m }} choices={words[i].choices} onGrade={(g: SrsGrade) => setScore((s) => ({ right: s.right + (g === 'wrong' ? 0 : 1), fast: s.fast + (g === 'fast' ? 1 : 0) }))} onNext={next} /></>
        ) : clip ? <CheckupDictation clip={clip} onDone={save} /> : null}
      </Card>
    </div>
  );
};

const CheckupDictation: React.FC<{ clip: ClipRef; onDone: (r: Record<number, DictationResult>) => void }> = ({ clip, onDone }) => {
  const player = useClipPlayer(clip.pack.id, clip.track.file);
  const sentences = useMemo(() => pickDictation(clipSentences(clip.track, clip.clip), 4), [clip]);
  return <Dictation sentences={sentences} player={player} onDone={onDone} doneLabel="Xem kết quả" />;
};
