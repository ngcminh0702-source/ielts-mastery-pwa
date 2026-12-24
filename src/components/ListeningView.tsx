import React, { useMemo, useState } from 'react';
import { Check, Headphones } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { deletePack, useListeningPacks } from '../services/packStore';
import { CHOSEN_KEY, clipQueue, dueRelisten, isExamAudio, listClips, nextClip, readClipProgress, takeClips, takeRequestedClip, type ClipRef, trackName } from '../services/listening';
import { getTodayISO } from '../services/srs';
import type { ListeningPack } from '../services/packTypes';
import { ClipSession } from './listening/ClipSession';
import { SoundSession } from './listening/SoundSession';
import { readSounds, soundToReview, SOUND_TITLES } from '../services/soundLessons';
import { PackImport } from './listening/PackImport';
import { Button, Card, Meter } from './ui';

export const ListeningView: React.FC = () => {
  const { ready, packs } = useListeningPacks();
  const [active, setActive] = useState<{ ref: ClipRef; relisten: boolean } | null>(takeRequestedClip);
  const { examHistory } = useApp();
  const [chosen, setChosen] = useState(() => localStorage.getItem(CHOSEN_KEY) ?? '');
  const progress = useMemo(readClipProgress, [active, packs]);
  const inOrder = useMemo(() => [...packs].sort((a, b) => Number(isExamAudio(a)) - Number(isExamAudio(b))), [packs]);
  const upcoming = useMemo(() => takeClips(clipQueue(packs, progress, chosen), examHistory, 1, chosen)[0], [packs, progress, chosen, examHistory]);
  const pack = packs.find((p) => p.id === chosen) ?? upcoming?.pack ?? inOrder[0];
  const due = useMemo(() => dueRelisten(packs, progress, getTodayISO()), [packs, progress]);
  const next = !pack ? null : upcoming?.pack.id === pack.id ? upcoming : nextClip(pack, progress);

  const [sound, setSound] = useState<number | null>(null);
  const sounds = useMemo(readSounds, [active, sound]);
  const review = soundToReview(sounds);

  if (!ready) return <p className="py-10 text-center text-muted">Đang mở các gói audio…</p>;
  if (!pack) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold">Luyện nghe</h1>
        <Card className="mt-5 p-6 sm:p-8">
          <Headphones className="size-9 text-brand" />
          <h2 className="mt-4 text-xl font-semibold">Nhập gói audio một lần là dùng mãi</h2>
          <p className="mt-2 max-w-prose leading-relaxed text-muted">Gói là file có đuôi .ieltspack, tạo sẵn từ sách nghe trên máy tính của bạn. Nên bắt đầu bằng Basic IELTS Listening. Trên điện thoại, chép file vào Google Drive rồi chọn từ đó.</p>
          <div className="mt-5"><PackImport /></div>
          <p className="text-sm text-muted">Audio chỉ nằm trong trình duyệt này, không gửi đi đâu.</p>
        </Card>
      </div>
    );
  }

  const choose = (id: string) => { localStorage.setItem(CHOSEN_KEY, id); setChosen(id); };
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Luyện nghe</h1>
      {due.length > 0 && (
        <Card className="mt-5 flex flex-wrap items-center justify-between gap-4 border-transparent bg-marker p-5 text-marker-ink">
          <div><p className="font-semibold">Nghe lại đoạn hôm trước</p><p className="text-sm">{due.length} đoạn đang chờ, mỗi đoạn chừng 2 phút</p></div>
          <Button onClick={() => setActive({ ref: due[0], relisten: true })}>Nghe lại</Button>
        </Card>
      )}
      {review && (
        <Card className="mt-5 flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="min-w-0 flex-1 basis-60"><p className="font-semibold">Nên học lại: {SOUND_TITLES[review.n - 1]}</p><p className="text-sm text-muted">Gần đây {review.count} lần biết từ mà nghe không ra vì kiểu này.</p></div>
          <Button variant="secondary" onClick={() => setSound(review.n)}>Học 6 phút</Button>
        </Card>
      )}
      <Card className="mt-5 p-5 sm:p-7">
        <p className="text-muted">{pack.title}</p>
        {next ? (
          <>
            <p className="mt-1 text-xl font-semibold">{trackName(next.track.title)}, đoạn {next.track.clips.indexOf(next.clip) + 1}</p>
            <p className="mt-1 text-muted">{Math.round(next.clip.end - next.clip.start)} giây audio, làm khoảng 12 phút</p>
            <Button size="lg" className="mt-5 w-full sm:w-auto sm:px-8" onClick={() => setActive({ ref: next, relisten: false })}><Headphones className="size-5" /> Nghe đoạn này</Button>
          </>
        ) : <p className="mt-1 text-xl font-semibold">Đã nghe hết gói này. Chọn gói khác bên dưới.</p>}
      </Card>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Gói trên máy này</h2>
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
          {inOrder.map((p) => <PackRow key={p.id} pack={p} current={p.id === pack.id} progress={progress} onChoose={() => choose(p.id)} onOpen={(ref) => setActive({ ref, relisten: false })} />)}
        </ul>
        <div className="mt-4"><PackImport label="Nhập thêm gói" variant="secondary" /></div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Nối âm, nuốt âm</h2>
        <p className="mt-1 text-muted">24 bài ngắn. Hôm nay tự nhắc đúng bài, muốn học lại bài nào thì mở ở đây.</p>
        <ol className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
          {SOUND_TITLES.map((t, i) => { const d = sounds.done[i + 1]; return <li key={t}><button type="button" onClick={() => setSound(i + 1)} className="flex min-h-13 w-full items-center gap-4 px-4 py-2.5 text-left hover:bg-brand-soft sm:px-5"><span className="w-6 shrink-0 text-right text-muted tabular-nums">{i + 1}</span><span className="min-w-0 flex-1 font-medium">{t}</span>{d && <span className="shrink-0 text-sm text-ok">{d.total ? `${Math.round((d.right / d.total) * 100)}%` : 'Đã học'}</span>}</button></li>; })}
        </ol>
      </section>
      {sound && <SoundSession n={sound} onClose={() => setSound(null)} />}

      {active && (
        <ClipSession key={`${active.ref.key}-${active.relisten}`} target={active.ref} relisten={active.relisten} onClose={() => setActive(null)}
          onNext={() => { const fresh = readClipProgress(); const again = dueRelisten(packs, fresh, getTodayISO())[0]; const n = takeClips(clipQueue(packs, fresh, chosen), examHistory, 1, chosen)[0]; setActive(active.relisten && again ? { ref: again, relisten: true } : n ? { ref: n, relisten: false } : null); }} />
      )}
    </div>
  );
};

const PackRow: React.FC<{ pack: ListeningPack; current: boolean; progress: ReturnType<typeof readClipProgress>; onChoose: () => void; onOpen: (ref: ClipRef) => void }> = ({ pack, current, progress, onChoose, onOpen }) => {
  const clips = useMemo(() => listClips(pack), [pack]);
  const done = clips.filter((c) => progress[c.key]?.done).length;
  return (
    <li className="px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-56"><p className="font-semibold">{pack.title}</p><p className="text-sm text-muted">Trình độ {pack.level}, đã nghe {done}/{clips.length} đoạn</p>{isExamAudio(pack) && <p className="text-sm text-muted">Làm đề này trong Thi thử trước, rồi hãy luyện ở đây kẻo lộ đáp án.</p>}</div>
        {current ? <span className="inline-flex items-center gap-1 text-sm font-medium text-ok"><Check className="size-4" /> Đang học</span> : <Button size="sm" variant="secondary" onClick={onChoose}>Học gói này</Button>}
      </div>
      <Meter value={(done / Math.max(1, clips.length)) * 100} label={`Tiến độ ${pack.title}`} className="mt-3" />
      <details className="mt-2">
        <summary className="inline-flex min-h-11 items-center text-sm font-medium text-brand">Chọn đoạn khác</summary>
        <div className="mt-1 max-h-96 space-y-2 overflow-y-auto">
          {pack.tracks.map((t) => {
            const list = clips.filter((c) => c.track.id === t.id);
            return list.length ? (
              <div key={t.id} className="flex flex-wrap items-center gap-1.5"><span className="w-28 shrink-0 truncate text-sm text-muted" title={t.title}>{trackName(t.title)}</span>
                {list.map((c, i) => <button key={c.key} type="button" aria-label={`${trackName(t.title)}, đoạn ${i + 1}`} onClick={() => onOpen(c)} className={`size-10 rounded-md border text-sm font-semibold ${progress[c.key]?.done ? 'border-transparent bg-ok-soft text-ok' : 'border-line hover:border-brand'}`}>{i + 1}</button>)}
              </div>) : null;
          })}
        </div>
        <Button size="sm" variant="danger" className="mt-3" onClick={() => { if (window.confirm(`Xóa gói ${pack.title} khỏi trình duyệt này? File gốc trên máy và tiến độ vẫn còn.`)) void deletePack(pack.id); }}>Xóa gói khỏi trình duyệt</Button>
      </details>
    </li>
  );
};
