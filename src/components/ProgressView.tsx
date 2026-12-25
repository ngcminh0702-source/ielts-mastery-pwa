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
      <h1 className="text-3xl font-bold">Progress</h1>
      <section className="notebook mt-5 rounded-xl border border-line">
        <div className="notebook-margin ml-5 px-5 py-7 sm:ml-14 sm:px-8">
          <p className="text-muted">Words heard the first time, last 7 days</p>
          <p className="mt-1 text-6xl font-bold tabular-nums">{pct(now.heardPct)}</p>
          <p className="mt-3 max-w-prose">{now.heardPct === null ? 'Finish one part in Listening to get your first number.' : change === null ? 'You can compare from next week.' : change === 0 ? 'Same as last week.' : `${change > 0 ? 'Up' : 'Down'} ${Math.abs(change)} points from last week.`}</p>
          {now.heardPct === null && <Button className="mt-4" onClick={() => onNavigate('listen')}>Go to Listening</Button>}
        </div>
      </section>

      <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-3">
        <div><dt className="text-sm text-muted">Speaking speed you practise</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{wpm ?? '–'}<span className="text-base font-medium text-muted"> words/min</span></dd><p className="mt-1 text-sm text-muted">Average of your last 5 parts</p></div>
        <div><dt className="text-sm text-muted">Words you know in under 3 seconds</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{fast}<span className="text-base font-medium text-muted"> / {srsItems.length}</span></dd><p className="mt-1 text-sm text-muted">{mastered} words fully learned</p></div>
        <div><dt className="text-sm text-muted">Total study time</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{(progress.totalMinutes / 60).toFixed(1)}<span className="text-base font-medium text-muted"> hours</span></dd><p className="mt-1 text-sm text-muted">Lesson {progress.currentLessonDay}/252</p></div>
      </dl>

      <section className="mt-9">
        <h2 className="text-xl font-bold">Estimated band</h2>
        <p className="mt-1 text-sm text-muted">Listening and Reading use your last 40 answers. Target: 6.5 to 7.0.</p>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {bands.map((b) => (
            <li key={b.skill} className="flex min-h-13 items-center gap-4"><span className="w-14 font-medium">{skillLabel(b.skill)}</span>{b.band === null ? <span className="text-muted">No tests yet</span> : <><Meter value={(b.band / 9) * 100} label={`${skillLabel(b.skill)} band ${b.band}`} className="flex-1" /><strong className="w-10 text-right text-lg tabular-nums">{b.band.toFixed(1)}</strong></>}</li>
          ))}
        </ul>
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold">Mock tests and target</h2>
        <p className="mt-1 text-sm text-muted">All four skills in weeks 20, 24, 28, 32 and 35. The line is a target, not a prediction.</p>
        <BandChart results={mocks} />
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold">Score by question type</h2>
        {types.length === 0 ? <p className="mt-1 text-muted">Do one part in Tests to see numbers here. Older tests are not counted.</p> : (
          <>
            {weakest && <p className="mt-2 rounded-lg bg-marker p-3 text-marker-ink"><b>{TYPE_LABEL[weakest.type]}</b> ({skillLabel(weakest.skill)}) is your weakest type. {TYPE_TIP[weakest.type]}</p>}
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
        <h2 className="text-xl font-bold">Check-up every 2 weeks</h2>
        <p className="mt-2 max-w-prose text-muted">15 words and 4 sentences to write down, about 6 minutes. The items are random, so the score shows your real level.</p>
        {checkups.length > 0 && (
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-80 text-left tabular-nums"><thead className="text-sm text-muted"><tr><th className="py-2 font-medium">Date</th><th className="font-medium">Correct</th><th className="font-medium">Under 3 seconds</th><th className="font-medium">Written</th></tr></thead>
            <tbody className="divide-y divide-line">{checkups.slice(-6).reverse().map((c, i) => <tr key={i}><td className="py-2">{shortDate(c.date)}</td><td>{c.wordsRight}/{c.wordsTotal}</td><td>{c.wordsFast}/{c.wordsTotal}</td><td>{c.heardTotal ? `${Math.round((c.heard / c.heardTotal) * 100)}%` : '–'}</td></tr>)}</tbody></table></div>
        )}
        <Button className="mt-5" variant={checkupDue(checkups, today) ? 'primary' : 'secondary'} onClick={() => setTesting(true)}>{checkups.length ? 'Take it again' : 'Take the first one'}</Button>
      </Card>

      <section className="mt-9">
        <h2 className="text-xl font-bold">Last 6 weeks</h2>
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[34rem] text-left tabular-nums">
          <thead className="text-sm text-muted"><tr><th className="py-2 font-medium">From</th><th className="font-medium">Days</th><th className="font-medium">Correct</th><th className="font-medium">Heard</th><th className="font-medium">Fast words</th><th className="font-medium">Audio min</th></tr></thead>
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
      <div className="flex items-center justify-between gap-3"><h1 className="text-2xl font-bold">Check-up</h1>{!result && <Button size="sm" variant="quiet" onClick={onClose}>Quit</Button>}</div>
      <Card className="mt-4 p-5 sm:p-8">
        {failed ? <p>The word list did not load. Check your internet and try again.</p> : result ? (
          <div><p className="text-xl font-semibold text-balance">{result.wordsRight}/{result.wordsTotal} words correct, {result.wordsFast} in under 3 seconds.{result.heardTotal > 0 && ` You wrote down ${Math.round((result.heard / result.heardTotal) * 100)}% of the words.`}</p><p className="mt-2 text-muted">Do it again in two weeks to compare.</p><Button size="lg" className="mt-5" onClick={onClose}>See my progress</Button></div>
        ) : !words ? <p className="text-muted">Getting ready…</p> : i < words.length ? (
          <><p className="text-sm text-muted">Word {i + 1}/{words.length}</p><WordQuiz key={i} review={false} word={{ front: words[i].d.w, back: words[i].d.m }} choices={words[i].choices} onGrade={(g: SrsGrade) => setScore((s) => ({ right: s.right + (g === 'wrong' ? 0 : 1), fast: s.fast + (g === 'fast' ? 1 : 0) }))} onNext={next} /></>
        ) : clip ? <CheckupDictation clip={clip} onDone={save} /> : null}
      </Card>
    </div>
  );
};

const CheckupDictation: React.FC<{ clip: ClipRef; onDone: (r: Record<number, DictationResult>) => void }> = ({ clip, onDone }) => {
  const player = useClipPlayer(clip.pack.id, clip.track.file);
  const sentences = useMemo(() => pickDictation(clipSentences(clip.track, clip.clip), 4), [clip]);
  return <Dictation sentences={sentences} player={player} onDone={onDone} doneLabel="See results" />;
};
