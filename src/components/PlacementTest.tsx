import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Volume2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GRAMMAR_BLOCKS, PLACEMENT_READING, type PlacementChoice } from '../data/placementTest';
import { loadDeck, type DeckEntry } from '../services/deck';
import { compareDictation } from '../services/dictation';
import { useListeningPacks } from '../services/packStore';
import type { ListeningPack } from '../services/packTypes';
import { DONT_KNOW, placementDictation, placementWords, readPlacement, savePlacement, scorePlacement, type DictationRef, type PlacementState, type PlacementWord } from '../services/placement';
import { speak, stopSpeaking } from '../services/speech';
import { weekOf } from '../services/weekPlan';
import { useClipPlayer } from './listening/useClipPlayer';
import { Button, Meter } from './ui';

type Item =
  | { id: string; kind: 'word'; word: PlacementWord }
  | { id: string; kind: 'choice'; q: PlacementChoice; reading: boolean }
  | { id: string; kind: 'dictation'; ref: DictationRef };

const GROUP: Record<Item['kind'] | 'reading', string> = { word: 'Nghe từ, chọn nghĩa', choice: 'Ngữ pháp', dictation: 'Nghe và chép câu', reading: 'Đọc hiểu' };
const dictId = (r: DictationRef) => `d:${r.packId}/${r.trackId}/${r.sentence}`;
const percent = (n: number) => `${n}%`;
const bandText = (n: number) => n.toFixed(1);

export const PlacementTest: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { packs, ready } = useListeningPacks();
  const loading = !ready;
  const [deck, setDeck] = useState<DeckEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [state, setState] = useState<PlacementState | null>(readPlacement);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { loadDeck().then(setDeck, () => setFailed(true)); }, []);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; stopSpeaking(); };
  }, []);

  const words = useMemo(() => (deck ? placementWords(deck) : []), [deck]);
  const items = useMemo<Item[]>(() => [
    ...words.map((word) => ({ id: `w:${word.w}`, kind: 'word' as const, word })),
    ...GRAMMAR_BLOCKS.flatMap((b) => b.items).map((q) => ({ id: q.id, kind: 'choice' as const, q, reading: false })),
    ...(state?.dictation ?? []).map((ref) => ({ id: dictId(ref), kind: 'dictation' as const, ref })),
    ...PLACEMENT_READING.items.map((q) => ({ id: q.id, kind: 'choice' as const, q, reading: true })),
  ], [words, state?.dictation]);

  const update = (s: PlacementState) => { savePlacement(s); setState(s); };
  const begin = () => update({ startedAt: new Date().toISOString(), answers: {}, heard: {}, dictation: placementDictation(packs) });
  const answered = (i: Item) => !!state && (i.id in state.answers || i.id in state.heard);
  const at = items.findIndex((i) => !answered(i));
  const item = state && at >= 0 ? items[at] : null;
  const done = !!state && deck !== null && !item;
  useEffect(() => { if (done && !state.doneAt) update({ ...state, doneAt: new Date().toISOString() }); }, [done]);
  const group = item ? (item.kind === 'choice' && item.reading ? 'reading' : item.kind) : null;
  useEffect(() => { top.current?.scrollIntoView({ block: 'start' }); }, [group, done]);

  const answer = (id: string, value: string) => state && update({ ...state, answers: { ...state.answers, [id]: value } });
  const canListen = useMemo(() => (loading ? false : placementDictation(packs) !== null), [packs, loading]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Kiểm tra đầu vào" className="fixed inset-0 z-50 overflow-y-auto bg-paper">
      <div ref={top} />
      <header className="sticky top-0 z-10 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
          <button type="button" onClick={onClose} aria-label="Đóng, làm tiếp sau" className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-brand-soft"><X className="size-5" /></button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{group ? GROUP[group] : 'Kiểm tra đầu vào'}</p>
            {item && <Meter value={(at / items.length) * 100} label="Đã làm" className="mt-1.5" />}
          </div>
          {item && <p className="shrink-0 text-sm text-muted tabular-nums">{at + 1}/{items.length}</p>}
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-3 py-5 sm:px-4 sm:py-8">
        {failed ? <p className="rounded-xl border border-line bg-surface p-6">Chưa tải được bộ từ. Kiểm tra mạng rồi mở lại trang.</p>
          : !deck || loading ? <p className="py-10 text-center text-muted">Đang mở…</p>
          : !state ? (
            <div className="notebook rounded-xl border border-line px-6 py-9 sm:px-12">
              <h1 className="text-3xl font-bold text-balance">Xem nên bắt đầu từ tuần nào</h1>
              <p className="mt-3 max-w-prose text-lg leading-relaxed">Khoảng {canListen ? 30 : 20} phút: 25 từ, 20 câu ngữ pháp{canListen ? ', 8 câu nghe chép' : ''} và một bài đọc ngắn. Dừng lúc nào cũng được, lần sau mở ra làm tiếp.</p>
              <p className="mt-3 max-w-prose leading-relaxed">Không biết thì bấm "Chưa biết", đừng đoán. Đoán trúng là web xếp bài khó hơn sức mình.</p>
              {!canListen && <p className="mt-3 max-w-prose rounded-lg bg-marker px-4 py-3 text-marker-ink">Chưa có gói audio Basic nên bài này bỏ phần nghe chép. Muốn đo cả phần nghe thì vào Luyện nghe nhập gói trước.</p>}
              <Button size="lg" className="mt-7" onClick={begin}>Bắt đầu <ArrowRight className="size-5" /></Button>
            </div>
          ) : item ? (
            <div className="rounded-xl border border-line bg-surface px-4 pb-5 pt-5 sm:px-8 sm:pt-7">
              {item.kind === 'word' && <WordItem key={item.id} word={item.word} onAnswer={(v) => answer(item.id, v)} />}
              {item.kind === 'choice' && <ChoiceItem key={item.id} q={item.q} reading={item.reading} onAnswer={(v) => answer(item.id, v)} />}
              {item.kind === 'dictation' && <DictationItem key={item.id} target={item.ref} packs={packs} draft={state.draft?.id === item.id ? state.draft : undefined} onDraft={(d) => update({ ...state, draft: { ...d, id: item.id } })} onDone={(h) => { const { draft: _, ...rest } = state; update(h ? { ...rest, heard: { ...state.heard, [item.id]: h } } : { ...rest, answers: { ...state.answers, [item.id]: DONT_KNOW } }); }} />}
            </div>
          ) : <Result words={words} state={state} deckSize={deck.length} onUpdate={update} onRestart={begin} onClose={onClose} />}
      </main>
    </div>
  );
};

const Options: React.FC<{ options: string[]; onPick: (v: string) => void; wide?: boolean }> = ({ options, onPick, wide }) => (
  <>
    <div className={`grid gap-2.5 ${wide ? '' : 'sm:grid-cols-2'}`}>
      {options.map((o) => <button key={o} type="button" onClick={() => onPick(o)} className="min-h-14 rounded-lg border-2 border-line bg-surface px-4 py-2 text-left font-medium hover:border-brand">{o}</button>)}
    </div>
    <Button variant="quiet" className="mt-4" onClick={() => onPick(DONT_KNOW)}>Chưa biết</Button>
  </>
);

const WordItem: React.FC<{ word: PlacementWord; onAnswer: (v: string) => void }> = ({ word, onAnswer }) => {
  const [shown, setShown] = useState(false);
  const say = () => speak(word.w, { rate: 0.95 });
  useEffect(() => { say(); return stopSpeaking; }, []);
  return (
    <div>
      <div className="flex min-h-32 flex-col items-center justify-center gap-3">
        <button type="button" onClick={say} aria-label="Nghe lại từ" className="grid size-24 place-items-center rounded-full bg-brand text-on-brand hover:bg-brand-strong"><Volume2 className="size-10" /></button>
        {shown ? <p className="text-2xl font-bold">{word.w}</p> : <button type="button" onClick={() => setShown(true)} className="min-h-11 rounded-lg px-3 text-sm text-muted underline underline-offset-4">Không nghe được tiếng? Hiện chữ</button>}
      </div>
      <div className="mt-5"><Options options={word.choices} onPick={onAnswer} /></div>
    </div>
  );
};

const ChoiceItem: React.FC<{ q: PlacementChoice; reading: boolean; onAnswer: (v: string) => void }> = ({ q, reading, onAnswer }) => (
  <div>
    {reading && (
      <article className="mb-6 border-b border-line pb-6">
        <h2 className="text-xl font-bold">{PLACEMENT_READING.title}</h2>
        {PLACEMENT_READING.paragraphs.map((p) => <p key={p.slice(0, 20)} className="mt-3 max-w-prose leading-relaxed">{p}</p>)}
      </article>
    )}
    <h2 className="mb-5 text-xl font-semibold leading-relaxed">{q.q.replace('___', '_____')}</h2>
    <Options options={q.options} onPick={onAnswer} wide={q.options.some((o) => o.length > 30)} />
  </div>
);

const DictationItem: React.FC<{ target: DictationRef; packs: ListeningPack[]; draft?: { text: string; plays: number }; onDraft: (d: { text: string; plays: number }) => void; onDone: (h: { heard: number; total: number } | null) => void }> = ({ target, packs, draft, onDraft, onDone }) => {
  const track = packs.find((p) => p.id === target.packId)?.tracks.find((t) => t.id === target.trackId);
  const s = track?.sentences[target.sentence];
  const player = useClipPlayer(target.packId, track?.file ?? '');
  // Lưu cả chữ đang gõ và số lần đã nghe, để thoát ra vào lại không mất bài mà cũng không có thêm lượt.
  const { text, plays } = draft ?? { text: '', plays: 0 };
  const MAX_PLAYS = 3;
  const missing = !s || player.status === 'missing';
  if (missing) return <div><h2 className="text-xl font-bold">Không mở được audio câu này</h2><p className="mt-2 text-muted">Gói nghe đã bị xóa khỏi trình duyệt. Bỏ qua câu này, web không tính là sai.</p><Button className="mt-5" onClick={() => onDone(null)}>Bỏ qua</Button></div>;
  const submit = (e: React.FormEvent) => { e.preventDefault(); const r = compareDictation(s.text, text); onDone({ heard: r.heard, total: r.total }); };
  return (
    <form onSubmit={submit} className="space-y-5">
      <div><h2 className="text-xl font-bold">Gõ lại câu nghe được</h2><p className="mt-1 text-muted">Nghe tối đa {MAX_PLAYS} lần. Chỗ nào không ra thì bỏ trống.</p></div>
      <Button size="lg" variant="secondary" disabled={player.status !== 'ready' || player.playing || plays >= MAX_PLAYS} onClick={() => { onDraft({ text, plays: plays + 1 }); void player.play(Math.max(0, s.start - 0.12), s.end + 0.15); }}>
        <Volume2 className="size-5" /> {player.status === 'loading' ? 'Đang mở audio' : plays >= MAX_PLAYS ? 'Hết lượt nghe' : plays ? `Nghe lại (còn ${MAX_PLAYS - plays})` : 'Nghe'}
      </Button>
      <input value={text} onChange={(e) => onDraft({ text: e.target.value, plays })} aria-label="Câu bạn nghe được" placeholder="Gõ những gì nghe được" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} className="min-h-13 w-full rounded-lg border-2 border-line bg-surface px-4 text-lg focus:border-brand focus:outline-none" />
      <div className="flex justify-end"><Button size="lg" type="submit" disabled={plays === 0}>Câu tiếp</Button></div>
    </form>
  );
};

const Result: React.FC<{ words: PlacementWord[]; state: PlacementState; deckSize: number; onUpdate: (s: PlacementState) => void; onRestart: () => void; onClose: () => void }> = ({ words, state, deckSize, onUpdate, onRestart, onClose }) => {
  const { progress, startAtLesson, settings, updateSettings } = useApp();
  const r = useMemo(() => scorePlacement(words, state, deckSize), [words, state, deckSize]);
  const current = progress.currentLessonDay || 1;
  const target = (r.week - 1) * 7 + 1;
  const moved = state.previousDay !== undefined;
  const apply = () => {
    onUpdate({ ...state, previousDay: current });
    startAtLesson(target);
    if (settings.dailyMinutes !== r.minutes) updateSettings({ autoMinutes: true });
  };
  const back = () => { const { previousDay, ...rest } = state; startAtLesson(previousDay ?? 1); onUpdate(rest); };
  const rows: [string, number, string][] = [
    ['Từ vựng khi nghe', r.vocabPct, `Biết khoảng ${r.vocabSize.toLocaleString('vi-VN')} từ trong ${deckSize.toLocaleString('vi-VN')} từ của web`],
    ['Ngữ pháp', r.grammarPct, r.grammar.filter((g) => g.right < 4).map((g) => `tuần ${g.fromWeek} đến ${g.toWeek} đúng ${g.right}/${g.total}`).join(', ') || 'Khối nào cũng vững'],
    ['Đọc hiểu', r.readingPct, `${PLACEMENT_READING.items.length} câu, một bài`],
    ...(r.listenPct === null ? [] : [['Nghe chép câu', r.listenPct, 'Phần trăm số từ nghe ra được'] as [string, number, string]]),
  ];
  const missed = r.grammar.flatMap((g) => g.missed);
  return (
    <div className="space-y-6">
      <section className="notebook rounded-xl border border-line px-6 py-8 sm:px-12">
        <h1 className="text-3xl font-bold text-balance">{moved ? `Đã chuyển sang tuần ${r.week}` : `Nên bắt đầu từ tuần ${r.week}`}</h1>
        <p className="mt-3 max-w-prose text-lg leading-relaxed">Mỗi ngày {r.minutes} phút. Trình độ hiện tại ước chừng band {bandText(r.band[0])} đến {bandText(r.band[1])}. Đây là số đoán từ một bài ngắn, sai lệch nửa band là bình thường.</p>
        {r.listenPct === null && <p className="mt-3 max-w-prose">Bài này chưa có phần nghe, nên tuần gợi ý có thể hơi cao so với sức nghe thật.</p>}
        <div className="mt-6 flex flex-wrap gap-2">
          {moved ? <><Button size="lg" onClick={onClose}>Về Hôm nay</Button><Button size="lg" variant="secondary" onClick={back}>Quay lại tuần {weekOf(state.previousDay ?? 1)}</Button></>
            : target === current ? <Button size="lg" onClick={onClose}>Đang ở đúng tuần này, học thôi</Button>
            : <><Button size="lg" onClick={apply}>Chuyển sang tuần {r.week}</Button><Button size="lg" variant="secondary" onClick={onClose}>Giữ tuần {weekOf(current)}</Button></>}
        </div>
      </section>
      <section className="rounded-xl border border-line bg-surface p-5 sm:p-7">
        <h2 className="text-xl font-bold">Từng phần</h2>
        <dl className="mt-4 space-y-5">
          {rows.map(([name, value, note]) => (
            <div key={name}><dt className="flex items-baseline justify-between gap-3 font-semibold">{name}<span className="tabular-nums">{percent(value)}</span></dt><dd className="mt-1.5"><Meter value={value} label={name} /><p className="mt-1.5 text-sm text-muted">{note}</p></dd></div>
          ))}
        </dl>
        <p className="mt-6 leading-relaxed">{r.weak.length ? <><strong>Yếu nhất:</strong> {r.weak.join(', ').toLowerCase()}. </> : null}{r.strong.length ? <><strong>Đang tốt:</strong> {r.strong.join(', ').toLowerCase()}.</> : null}</p>
        {missed.length > 0 && <p className="mt-2 leading-relaxed"><strong>Ngữ pháp nên ôn:</strong> {missed.slice(0, 8).join(', ')}{missed.length > 8 ? ` và ${missed.length - 8} mục nữa` : ''}.</p>}
        <Button variant="quiet" className="mt-5" onClick={() => { if (window.confirm('Làm lại từ đầu? Kết quả lần này sẽ mất.')) onRestart(); }}>Làm lại bài kiểm tra</Button>
      </section>
    </div>
  );
};
