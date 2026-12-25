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

const toQuizWord = (i: SrsItem): QuizWord => ({ front: i.front, back: i.back, example: i.example, note: i.structureNote, audio: i.audio });
const intervalLabel = (i: SrsItem) => (i.stepIndex >= SRS_INTERVALS.length ? 'Đã thuộc' : i.nextReviewDate <= getTodayISO() ? 'Ôn hôm nay' : `Ôn ngày ${Number(i.nextReviewDate.slice(8))}/${Number(i.nextReviewDate.slice(5, 7))}`);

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
  const parts = [due.length ? `${due.length > MAX_REVIEW ? `${MAX_REVIEW}/${due.length}` : due.length} từ cần ôn` : '', newLeft ? `${newLeft} từ mới` : '', newPhrases.length ? `${newPhrases.length} cụm từ mới` : ''].filter(Boolean);
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Từ vựng</h1>
      <Card className="mt-5 p-5 sm:p-7">
        <p className="text-xl font-semibold text-balance">{nothing ? 'Hôm nay ôn đủ rồi' : [parts.slice(0, -1).join(', '), parts[parts.length - 1]].filter(Boolean).join(' và ')}</p>
        <p className="mt-2 max-w-prose leading-relaxed text-muted">Nghe từ, chọn nghĩa trong 3 giây. Đúng mà chậm thì vẫn phải ôn lại, vì lúc thi nghe không có thời gian để dịch.{(newPhrases.length > 0 || phrasesKnown > 0) && ' Cụm từ thì phải tự gõ ra, để lúc viết và nói nhớ được mà dùng.'}</p>
        <Button size="lg" className="mt-5 w-full sm:w-auto" disabled={nothing || (deck.length === 0 && due.length === 0 && newPhrases.length === 0)} onClick={begin}>Bắt đầu</Button>
        {deckError && <p className="mt-3 text-sm text-pen">Chưa tải được bộ từ mới. Kiểm tra mạng rồi mở lại trang này, từ cũ vẫn ôn được.</p>}
      </Card>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
        <div><dt className="text-sm text-muted">1.000 từ hay gặp nhất</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{deckKnown.common}<span className="text-base font-medium text-muted"> / 1.000</span></dd><Meter value={deckKnown.common / 10} label="Đã học trong 1.000 từ" className="mt-2" /></div>
        {deck.length > COMMON_WORDS && <div><dt className="text-sm text-muted">Từ mở rộng và học thuật</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{deckKnown.more}<span className="text-base font-medium text-muted"> / {(deck.length - COMMON_WORDS).toLocaleString('vi-VN')}</span></dd><Meter value={(deckKnown.more / (deck.length - COMMON_WORDS)) * 100} label="Đã học trong phần mở rộng" className="mt-2" /></div>}
        <div><dt className="text-sm text-muted">Phản xạ dưới 3 giây</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{fast}<span className="text-base font-medium text-muted"> từ</span></dd></div>
        {phrases.length > 0 && (phrasesKnown > 0 || newPhrases.length > 0) && <div><dt className="text-sm text-muted">Cụm từ</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{phrasesKnown}<span className="text-base font-medium text-muted"> / {phrases.length}</span></dd><Meter value={(phrasesKnown / phrases.length) * 100} label="Đã học trong bộ cụm từ" className="mt-2" /></div>}
      </dl>
      <CompoundNote />
      <CardList />
      <p className="mt-8 text-sm text-muted">Danh sách từ: New General Service List 1.2 và New Academic Word List 1.2 (Browne, Culligan & Phillips), giấy phép CC BY-SA 4.0. Nghĩa và câu ví dụ do web này soạn, dùng cùng giấy phép.</p>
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
        <h1 className="text-3xl font-bold">Xong phần từ vựng</h1>
        <p className="mt-3 max-w-prose text-lg leading-relaxed">
          Nhớ ngay {stats.fast} từ, đúng mà chậm {stats.slow}, sai {stats.wrong}.
          {stats.learned > 0 && ` Thêm ${stats.learned} từ mới, mai gặp lại.`}
          {stats.knew > 0 && ` ${stats.knew} từ đã biết sẵn nên hai tuần nữa mới hỏi lại.`}
        </p>
        <div className="mt-7 flex flex-wrap gap-2"><Button size="lg" onClick={onHome}>Về Hôm nay</Button><Button size="lg" variant="secondary" onClick={onExit}>Xem danh sách từ</Button></div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center gap-4"><Meter value={(index / queue.length) * 100} label="Tiến độ ôn từ" className="flex-1" /><Button size="sm" variant="quiet" onClick={onExit}>Dừng</Button></div>
      <Card className="mt-4 p-5 sm:p-8">
        <p className="text-sm font-medium text-muted">{item.again ? 'Hỏi lại' : item.mode === 'intro' ? 'Cụm từ mới' : item.phrase ? 'Cụm vừa học' : item.deck ? 'Từ mới' : 'Ôn lại'}</p>
        {item.mode === 'intro' ? <PhraseIntro key={item.id} word={item.word} onNext={next} />
          : item.mode ? <RecallCard key={item.id} word={item.word} hintFirst={item.mode === 'reverse'} onGrade={(g) => grade(g, srsItems.find((i) => i.id === item.srsId)?.lastMs ?? 0)} onNext={next} />
          : item.flip ? (
          <div className="py-4 text-center">
            <p className="text-2xl font-bold">{item.word.front}</p>
            {shown ? <div className="mt-4 space-y-2"><p className="text-lg">{item.word.back}</p>{item.word.note && <p className="text-muted">{item.word.note}</p>}{item.word.example && <p>{item.word.example}</p>}</div> : <Button className="mt-6" variant="secondary" onClick={() => setShown(true)}>Xem đáp án</Button>}
            {shown && <div className="mt-6 flex justify-center gap-2">
              <Button size="lg" variant="secondary" onClick={() => { reviewSrsItem(item.srsId!, false); addToLog({ wordsReviewed: 1 }); setStats((s) => ({ ...s, wrong: s.wrong + 1 })); next(); }}>Quên</Button>
              <Button size="lg" onClick={() => { reviewSrsItem(item.srsId!, true); addToLog({ wordsReviewed: 1 }); setStats((s) => ({ ...s, fast: s.fast + 1 })); next(); }}>Nhớ</Button>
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
      <h2 className="text-xl font-bold">Từ của bạn ({srsItems.length})</h2>
      <details className="mt-3">
        <summary className="inline-flex min-h-11 items-center font-semibold text-brand">Tự thêm từ</summary>
        <form className="mt-2 grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (!form.front.trim() || !form.back.trim()) return; addSrsItem({ type: form.type, front: form.front.trim(), back: form.back.trim(), example: form.example.trim() }); setForm({ ...form, front: '', back: '', example: '' }); }}>
          <label className="text-sm">Từ hoặc cụm từ<input required value={form.front} onChange={(e) => setForm({ ...form, front: e.target.value })} className={field} /></label>
          <label className="text-sm">Nghĩa<input required value={form.back} onChange={(e) => setForm({ ...form, back: e.target.value })} className={field} /></label>
          <label className="text-sm">Câu ví dụ (không bắt buộc)<input value={form.example} onChange={(e) => setForm({ ...form, example: e.target.value })} className={field} /></label>
          <label className="text-sm">Loại<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as SrsType })} className={field}><option value="vocab">Từ vựng</option><option value="phrasal">Cụm động từ</option><option value="grammar">Ngữ pháp</option></select></label>
          <div><Button type="submit">Thêm từ</Button></div>
        </form>
      </details>
      <input value={query} onChange={(e) => { setQuery(e.target.value); setLimit(20); }} aria-label="Tìm từ" placeholder="Tìm từ" className={`${field} mt-3`} />
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {list.slice(0, limit).map((i) => (
          <li key={i.id} className="flex items-center gap-1 py-1.5">
            <button type="button" aria-label={`Nghe ${i.front}`} onClick={() => speak(i.front.replace(/\([^)]*\)/g, ''))} className="grid size-11 shrink-0 place-items-center rounded-lg text-brand hover:bg-brand-soft"><Volume2 className="size-5" /></button>
            <div className="min-w-0 flex-1"><p className="font-semibold">{i.front}</p><p className="text-sm text-muted">{i.back}</p></div>
            <span className="shrink-0 text-sm text-muted">{intervalLabel(i)}</span>
            <button type="button" aria-label={`Xóa ${i.front}`} onClick={() => { if (window.confirm(`Xóa "${i.front}" khỏi phần ôn?`)) deleteSrsItem(i.id); }} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-pen-soft hover:text-pen"><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="py-4 text-muted">{q ? 'Không tìm thấy từ này.' : 'Chưa có từ nào. Bấm Bắt đầu ở trên để học những từ đầu tiên.'}</p>}
      {list.length > limit && <Button variant="quiet" className="mt-2" onClick={() => setLimit((n) => n + 40)}>Xem thêm</Button>}
    </section>
  );
};
