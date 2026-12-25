import { en, pl } from '../services/en';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Trash2, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildChoices, COMMON_WORDS, loadDeck, pickNewWords, type DeckEntry } from '../services/deck';
import { normalizeWord } from '../services/dictation';
import { useListeningPacks } from '../services/packStore';
import { canReverse, isPhrase, learnedWords, loadPhrases, phraseCard, phrasesPerDay, pickPhrases, reverseQuota, type Phrase } from '../services/phrases';
import { speak } from '../services/speech';
import { addDaysISO, FAST_MS, getTodayISO, isDueToday, SRS_INTERVALS, type SrsGrade } from '../services/srs';
import { addToLog, markTask, useStudyLog } from '../services/studyLog';
import { lessonForToday, MAX_REVIEW, NEW_WORDS } from '../services/today';
import { weekOf } from '../services/weekPlan';
import type { SrsItem, SrsType } from '../types';
import type { NavTab } from '../App';
import { Button, Card, Meter } from './ui';
import { CompoundNote } from './vocab/CompoundNote';
import { PhraseIntro, RecallCard } from './vocab/RecallCard';
import { WordQuiz, type QuizWord } from './vocab/WordQuiz';

interface QueueItem { id: string; word: QuizWord; choices: string[]; srsId?: string; deck?: DeckEntry; again?: boolean; flip?: boolean; mode?: 'intro' | 'type' | 'reverse'; phrase?: Phrase }

/** Từ đã biết sẵn được cho qua, nên phải quét nhiều hơn số từ mới cần học. */
const SCREEN_FACTOR = 3;

const toQuizWord = (i: SrsItem): QuizWord => ({ front: en(i.front), back: i.back, example: i.example, note: i.structureNote, audio: i.audio });
const intervalLabel = (i: SrsItem) => (i.stepIndex >= SRS_INTERVALS.length ? 'Learned' : i.nextReviewDate <= getTodayISO() ? 'Review today' : `Review on ${Number(i.nextReviewDate.slice(8))}/${Number(i.nextReviewDate.slice(5, 7))}`);

export const VocabView: React.FC<{ onNavigate: (tab: NavTab) => void }> = ({ onNavigate }) => {
  const { srsItems, settings, progress } = useApp();
  const log = useStudyLog();
  const { packs } = useListeningPacks();
  const [deck, setDeck] = useState<DeckEntry[]>([]);
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [deckError, setDeckError] = useState(false);
  const [queue, setQueue] = useState<QueueItem[] | null>(null);
  useEffect(() => { loadDeck().then(setDeck, () => setDeckError(true)); loadPhrases().then(setPhrases, () => setDeckError(true)); }, []);

  const day = log[getTodayISO()];
  const due = useMemo(() => srsItems.filter(isDueToday), [srsItems]);
  const newLeft = day?.busy ? 0 : Math.max(0, NEW_WORDS[settings.dailyMinutes] - (day?.wordsNew ?? 0));
  const week = weekOf(lessonForToday(progress.currentLessonDay || 1, day));
  const newPhrases = useMemo(() => pickPhrases(phrases, week, srsItems, day?.busy ? 0 : phrasesPerDay(week) - (day?.phrasesNew ?? 0)), [phrases, week, srsItems, day]);
  const phrasesKnown = srsItems.filter(isPhrase).length;
  const deckKnown = useMemo(() => { const f = new Set(srsItems.map((i) => i.front.toLowerCase())); return { common: deck.slice(0, COMMON_WORDS).filter((d) => f.has(d.w)).length, more: deck.slice(COMMON_WORDS).filter((d) => f.has(d.w)).length }; }, [deck, srsItems]);
  const fast = srsItems.filter((i) => i.lastMs !== undefined && i.lastMs <= FAST_MS).length;

  const begin = () => {
    const heard = new Set(packs.flatMap((p) => p.tracks.flatMap((t) => t.sentences.flatMap((s) => s.words.map((w) => normalizeWord(w.w))))));
    let reverse = reverseQuota(learnedWords(srsItems));
    const reviews: QueueItem[] = due.slice(0, MAX_REVIEW).map((i) => ({
      id: i.id, srsId: i.id, word: toQuizWord(i), mode: isPhrase(i) ? 'type' as const : canReverse(i) && reverse-- > 0 ? 'reverse' as const : undefined, flip: i.type === 'grammar' || deck.length === 0,
      choices: buildChoices({ front: i.front, back: i.back, pos: i.pos ?? (i.type === 'phrasal' ? 'v' : undefined) }, deck),
    }));
    const fresh: QueueItem[] = pickNewWords(deck, srsItems, newLeft * SCREEN_FACTOR, heard).map((d) => ({
      id: `new-${d.w}`, deck: d, word: { front: d.w, back: d.m, example: d.e }, choices: buildChoices({ front: d.w, back: d.m, pos: d.p }, deck),
    }));
    const meet: QueueItem[] = newPhrases.map((p) => ({ id: `meet-${p.text}`, word: phraseCard(p), choices: [], mode: 'intro' }));
    const recall: QueueItem[] = newPhrases.map((p) => ({ id: `new-${p.text}`, word: phraseCard(p), choices: [], mode: 'type', phrase: p }));
    setQueue([...reviews, ...meet, ...fresh, ...recall]);
  };

  if (queue) return <VocabSession initial={queue} newLimit={newLeft} onExit={() => { setQueue(null); }} onHome={() => onNavigate('today')} />;

  const nothing = due.length === 0 && newLeft === 0 && newPhrases.length === 0;
  const parts = [due.length ? `${due.length > MAX_REVIEW ? `${MAX_REVIEW}/${due.length}` : due.length} to review` : '', newLeft ? pl(newLeft, 'new word') : '', newPhrases.length ? pl(newPhrases.length, 'new phrase') : ''].filter(Boolean);
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Vocabulary</h1>
      <Card className="mt-5 p-5 sm:p-7">
        <p className="text-xl font-semibold text-balance">{nothing ? 'Nothing left to review today' : [parts.slice(0, -1).join(', '), parts[parts.length - 1]].filter(Boolean).join(' and ')}</p>
        <p className="mt-2 max-w-prose leading-relaxed text-muted">Listen and choose the meaning in 3 seconds. Slow answers come back, because there is no time to translate in the test.{(newPhrases.length > 0 || phrasesKnown > 0) && ' Type the phrases yourself, so you can use them when you write and speak.'}</p>
        <Button size="lg" className="mt-5 w-full sm:w-auto" disabled={nothing || (deck.length === 0 && due.length === 0 && newPhrases.length === 0)} onClick={begin}>Start</Button>
        {deckError && <p className="mt-3 text-sm text-pen">New words did not load. Check your internet and open this page again. You can still review old words.</p>}
      </Card>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
        <div><dt className="text-sm text-muted">1,000 most common words</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{deckKnown.common}<span className="text-base font-medium text-muted"> / 1,000</span></dd><Meter value={deckKnown.common / 10} label="Learned from the first 1,000" className="mt-2" /></div>
        {deck.length > COMMON_WORDS && <div><dt className="text-sm text-muted">More words and academic words</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{deckKnown.more}<span className="text-base font-medium text-muted"> / {(deck.length - COMMON_WORDS).toLocaleString('en-GB')}</span></dd><Meter value={(deckKnown.more / (deck.length - COMMON_WORDS)) * 100} label="Learned from the extra words" className="mt-2" /></div>}
        <div><dt className="text-sm text-muted">Known in under 3 seconds</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{fast}<span className="text-base font-medium text-muted"> words</span></dd></div>
        {phrases.length > 0 && (phrasesKnown > 0 || newPhrases.length > 0) && <div><dt className="text-sm text-muted">Phrases</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{phrasesKnown}<span className="text-base font-medium text-muted"> / {phrases.length}</span></dd><Meter value={(phrasesKnown / phrases.length) * 100} label="Phrases learned" className="mt-2" /></div>}
      </dl>
      <CompoundNote />
      <CardList />
      <p className="mt-8 text-sm text-muted">Word lists: New General Service List 1.2 và New Academic Word List 1.2 (Browne, Culligan & Phillips), CC BY-SA 4.0 licence. Meanings and examples were written for this app, same licence.</p>
    </div>
  );
};

const VocabSession: React.FC<{ initial: QueueItem[]; newLimit: number; onExit: () => void; onHome: () => void }> = ({ initial, newLimit, onExit, onHome }) => {
  const { srsItems, gradeSrs, addSrsItem, reviewSrsItem } = useApp();
  const [queue, setQueue] = useState(initial);
  const [index, setIndex] = useState(0);
  const [stats, setStats] = useState({ fast: 0, slow: 0, wrong: 0, learned: 0, knew: 0 });
  const [shown, setShown] = useState(false);
  // Số từ mới còn lại giảm dần theo nhật ký ngay khi đang học, nên phải giữ con số lúc bắt đầu.
  const [limit] = useState(newLimit);
  const learned = useRef(0);
  const item = queue[index];
  const over = !item;

  useEffect(() => { if (over) markTask('vocab'); }, [over]);

  const next = () => {
    setShown(false);
    // Học đủ từ mới rồi thì bỏ những từ mới chưa hỏi tới.
    if (learned.current >= limit) setQueue((q) => q.filter((x, i) => i <= index || !x.deck || x.again));
    setIndex((i) => i + 1);
  };
  const grade = (g: SrsGrade, ms: number) => {
    if (!item.again) {
      setStats((s) => ({ ...s, [g]: s[g] + 1 }));
      if (item.mode === 'reverse') {
        // Nghe vẫn nhận ra, chỉ là chưa tự nhớ được: mai hỏi lại chứ không quay về từ đầu.
        gradeSrs(item.srsId!, g === 'fast' ? 'fast' : 'slow', ms);
        addToLog({ wordsReviewed: 1 });
      } else if (item.phrase) {
        addSrsItem({ ...phraseCard(item.phrase), nextReviewDate: addDaysISO(getTodayISO(), 1) });
        addToLog({ wordsReviewed: 1, phrasesNew: 1 });
      } else if (item.srsId) {
        gradeSrs(item.srsId, g, item.mode === 'type' ? undefined : ms);
        addToLog({ wordsReviewed: 1, wordsFast: g === 'fast' && !item.mode ? 1 : 0 });
      } else if (item.deck) {
        const d = item.deck;
        const knew = g === 'fast';
        addSrsItem({ type: 'vocab', front: d.w, back: d.m, example: d.e, pos: d.p, stepIndex: knew ? 3 : 0, nextReviewDate: addDaysISO(getTodayISO(), knew ? 14 : 1), lastMs: g === 'wrong' ? undefined : ms });
        addToLog({ wordsReviewed: 1, wordsNew: knew ? 0 : 1, wordsFast: knew ? 1 : 0 });
        if (!knew) learned.current++;
        setStats((s) => ({ ...s, learned: s.learned + (knew ? 0 : 1), knew: s.knew + (knew ? 1 : 0) }));
      }
    }
    if (g === 'wrong') setQueue((q) => { const at = Math.min(q.length, index + 5); return [...q.slice(0, at), { ...item, id: `${item.id}-r${q.length}`, again: true, choices: [...item.choices].sort(() => Math.random() - 0.5) }, ...q.slice(at)]; });
  };

  if (over) {
    return (
      <div className="notebook mx-auto max-w-3xl rounded-xl border border-line px-6 py-10 sm:px-12">
        <h1 className="text-3xl font-bold">Vocabulary done</h1>
        <p className="mt-3 max-w-prose text-lg leading-relaxed">
          Fast: {stats.fast}. Slow: {stats.slow}. Wrong: {stats.wrong}.
          {stats.learned > 0 && ` ${pl(stats.learned, 'new word')} added. See them again tomorrow.`}
          {stats.knew > 0 && ` You already knew ${stats.knew}, so they come back in two weeks.`}
        </p>
        <div className="mt-7 flex flex-wrap gap-2"><Button size="lg" onClick={onHome}>Go to Today</Button><Button size="lg" variant="secondary" onClick={onExit}>See the word list</Button></div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center gap-4"><Meter value={(index / queue.length) * 100} label="Review progress" className="flex-1" /><Button size="sm" variant="quiet" onClick={onExit}>Stop</Button></div>
      <Card className="mt-4 p-5 sm:p-8">
        <p className="text-sm font-medium text-muted">{item.again ? 'Try again' : item.mode === 'intro' ? 'New phrase' : item.phrase ? 'Phrase you just met' : item.deck ? 'New word' : 'Review'}</p>
        {item.mode === 'intro' ? <PhraseIntro key={item.id} word={item.word} onNext={next} />
          : item.mode ? <RecallCard key={item.id} word={item.word} hintFirst={item.mode === 'reverse'} onGrade={(g) => grade(g, srsItems.find((i) => i.id === item.srsId)?.lastMs ?? 0)} onNext={next} />
          : item.flip ? (
          <div className="py-4 text-center">
            <p className="text-2xl font-bold">{item.word.front}</p>
            {shown ? <div className="mt-4 space-y-2"><p className="text-lg">{item.word.back}</p>{item.word.note && <p className="text-muted">{en(item.word.note)}</p>}{item.word.example && <p>{item.word.example}</p>}</div> : <Button className="mt-6" variant="secondary" onClick={() => setShown(true)}>Show answer</Button>}
            {shown && <div className="mt-6 flex justify-center gap-2">
              <Button size="lg" variant="secondary" onClick={() => { reviewSrsItem(item.srsId!, false); addToLog({ wordsReviewed: 1 }); setStats((s) => ({ ...s, wrong: s.wrong + 1 })); next(); }}>Forgot</Button>
              <Button size="lg" onClick={() => { reviewSrsItem(item.srsId!, true); addToLog({ wordsReviewed: 1 }); setStats((s) => ({ ...s, fast: s.fast + 1 })); next(); }}>Got it</Button>
            </div>}
          </div>
        ) : <WordQuiz key={item.id} word={item.word} choices={item.choices} onGrade={grade} onNext={next} />}
      </Card>
    </div>
  );
};

const CardList: React.FC = () => {
  const { srsItems, addSrsItem, deleteSrsItem } = useApp();
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(20);
  const [form, setForm] = useState({ front: '', back: '', example: '', type: 'vocab' as SrsType });
  const q = query.trim().toLowerCase();
  const list = q ? srsItems.filter((i) => i.front.toLowerCase().includes(q) || i.back.toLowerCase().includes(q)) : srsItems;
  const field = 'min-h-11 w-full rounded-lg border border-line bg-surface px-3 focus:border-brand focus:outline-none';
  return (
    <section className="mt-9">
      <h2 className="text-xl font-bold">Your words ({srsItems.length})</h2>
      <details className="mt-3">
        <summary className="inline-flex min-h-11 items-center font-semibold text-brand">Add a word</summary>
        <form className="mt-2 grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (!form.front.trim() || !form.back.trim()) return; addSrsItem({ type: form.type, front: form.front.trim(), back: form.back.trim(), example: form.example.trim() }); setForm({ ...form, front: '', back: '', example: '' }); }}>
          <label className="text-sm">Từ hoặc cụm từ tiếng Anh<input required value={form.front} onChange={(e) => setForm({ ...form, front: e.target.value })} className={field} /></label>
          <label className="text-sm">Nghĩa tiếng Việt<input required value={form.back} onChange={(e) => setForm({ ...form, back: e.target.value })} className={field} /></label>
          <label className="text-sm">Câu ví dụ (không bắt buộc)<input value={form.example} onChange={(e) => setForm({ ...form, example: e.target.value })} className={field} /></label>
          <label className="text-sm">Type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as SrsType })} className={field}><option value="vocab">Word</option><option value="phrasal">Phrasal verb</option><option value="grammar">Grammar</option></select></label>
          <div><Button type="submit">Add</Button></div>
        </form>
      </details>
      <input value={query} onChange={(e) => { setQuery(e.target.value); setLimit(20); }} aria-label="Search words" placeholder="Search words" className={`${field} mt-3`} />
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {list.slice(0, limit).map((i) => (
          <li key={i.id} className="flex items-center gap-1 py-1.5">
            <button type="button" aria-label={`Play ${en(i.front)}`} onClick={() => speak(i.front.replace(/\([^)]*\)/g, ''))} className="grid size-11 shrink-0 place-items-center rounded-lg text-brand hover:bg-brand-soft"><Volume2 className="size-5" /></button>
            <div className="min-w-0 flex-1"><p className="font-semibold">{en(i.front)}</p><p className="text-sm text-muted">{i.back}</p></div>
            <span className="shrink-0 text-sm text-muted">{intervalLabel(i)}</span>
            <button type="button" aria-label={`Delete ${en(i.front)}`} onClick={() => { if (window.confirm(`Delete "${i.front}" from your words?`)) deleteSrsItem(i.id); }} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-pen-soft hover:text-pen"><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="py-4 text-muted">{q ? 'Word not found.' : 'No words yet. Press Start above to learn your first words.'}</p>}
      {list.length > limit && <Button variant="quiet" className="mt-2" onClick={() => setLimit((n) => n + 40)}>Show more</Button>}
    </section>
  );
};
