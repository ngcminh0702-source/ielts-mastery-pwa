import React, { useMemo, useState } from 'react';
import { Check, Headphones } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { deletePack, useListeningPacks } from '../services/packStore';
import { CHOSEN_KEY, clipQueue, dueRelisten, isExamAudio, listClips, nextClip, readClipProgress, takeClips, takeRequestedClip, type ClipRef, trackName } from '../services/listening';
import { getTodayISO } from '../services/srs';
import { useStudyLog } from '../services/studyLog';
import { lessonForToday } from '../services/today';
import { weekOf } from '../services/weekPlan';
import type { ListeningPack } from '../services/packTypes';
import { ClipSession } from './listening/ClipSession';
import { SoundSession } from './listening/SoundSession';
import { readSounds, soundToReview, SOUND_TITLES } from '../services/soundLessons';
import { PackImport } from './listening/PackImport';
import { Button, Card, Meter } from './ui';

export const ListeningView: React.FC = () => {
  const { ready, packs } = useListeningPacks();
  const [active, setActive] = useState<{ ref: ClipRef; relisten: boolean } | null>(takeRequestedClip);
  const { examHistory, progress: study } = useApp();
  const week = weekOf(lessonForToday(study.currentLessonDay || 1, useStudyLog()[getTodayISO()]));
  const [chosen, setChosen] = useState(() => localStorage.getItem(CHOSEN_KEY) ?? '');
  const progress = useMemo(readClipProgress, [active, packs]);
  const inOrder = useMemo(() => [...packs].sort((a, b) => Number(isExamAudio(a)) - Number(isExamAudio(b))), [packs]);
  const upcoming = useMemo(() => takeClips(clipQueue(packs, progress, chosen), examHistory, 1, chosen, week)[0], [packs, progress, chosen, examHistory, week]);
  const pack = packs.find((p) => p.id === chosen) ?? upcoming?.pack ?? inOrder[0];
  const due = useMemo(() => dueRelisten(packs, progress, getTodayISO()), [packs, progress]);
  const next = !pack ? null : upcoming?.pack.id === pack.id ? upcoming : nextClip(pack, progress);

  const [sound, setSound] = useState<number | null>(null);
  const sounds = useMemo(readSounds, [active, sound]);
  const review = soundToReview(sounds);

  if (!ready) return <p className="py-10 text-center text-muted">Loading audio packs…</p>;
  if (!pack) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold">Listening</h1>
        <Card className="mt-5 p-6 sm:p-8">
          <Headphones className="size-9 text-brand" />
          <h2 className="mt-4 text-xl font-semibold">Import your audio pack</h2>
          <p className="mt-2 max-w-prose leading-relaxed text-muted">Gói là file có đuôi .ieltspack, tạo sẵn từ sách nghe trên máy tính của bạn. Nên bắt đầu bằng Basic IELTS Listening. Trên điện thoại, chép file vào Google Drive rồi chọn từ đó.</p>
          <div className="mt-5"><PackImport /></div>
          <p className="text-sm text-muted">Nhập một lần là dùng mãi. Audio chỉ nằm trong trình duyệt này, không gửi đi đâu.</p>
        </Card>
      </div>
    );
  }

  const choose = (id: string) => { localStorage.setItem(CHOSEN_KEY, id); setChosen(id); };
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Listening</h1>
      {due.length > 0 && (
        <Card className="mt-5 flex flex-wrap items-center justify-between gap-4 border-transparent bg-marker p-5 text-marker-ink">
          <div><p className="font-semibold">Listen again</p><p className="text-sm">{due.length} clips from before, about 2 minutes each</p></div>
          <Button onClick={() => setActive({ ref: due[0], relisten: true })}>Start</Button>
        </Card>
      )}
      {review && (
        <Card className="mt-5 flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="min-w-0 flex-1 basis-60"><p className="font-semibold">Study again: {SOUND_TITLES[review.n - 1]}</p><p className="text-sm text-muted">You missed this sound pattern {review.count} times recently.</p></div>
          <Button variant="secondary" onClick={() => setSound(review.n)}>Study, 6 min</Button>
        </Card>
      )}
      <Card className="mt-5 p-5 sm:p-7">
        <p className="text-muted">{pack.title}</p>
        {next ? (
          <>
            <p className="mt-1 text-xl font-semibold">{trackName(next.track.title)}, clip {next.track.clips.indexOf(next.clip) + 1}</p>
            <p className="mt-1 text-muted">{Math.round(next.clip.end - next.clip.start)} seconds of audio, about 12 minutes of work</p>
            <Button size="lg" className="mt-5 w-full sm:w-auto sm:px-8" onClick={() => setActive({ ref: next, relisten: false })}><Headphones className="size-5" /> Start this part</Button>
          </>
        ) : <p className="mt-1 text-xl font-semibold">You finished this pack. Choose another one below.</p>}
      </Card>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Your audio packs</h2>
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
          {inOrder.map((p) => <PackRow key={p.id} pack={p} current={p.id === pack.id} progress={progress} onChoose={() => choose(p.id)} onOpen={(ref) => setActive({ ref, relisten: false })} />)}
        </ul>
        <div className="mt-4"><PackImport label="Import more packs" variant="secondary" /></div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Connected speech</h2>
        <p className="mt-1 text-muted">24 short lessons. Today shows the right one for you. Open any lesson here to do it again.</p>
        <ol className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
          {SOUND_TITLES.map((t, i) => { const d = sounds.done[i + 1]; return <li key={t}><button type="button" onClick={() => setSound(i + 1)} className="flex min-h-13 w-full items-center gap-4 px-4 py-2.5 text-left hover:bg-brand-soft sm:px-5"><span className="w-6 shrink-0 text-right text-muted tabular-nums">{i + 1}</span><span className="min-w-0 flex-1 font-medium">{t}</span>{d && <span className="shrink-0 text-sm text-ok">{d.total ? `${Math.round((d.right / d.total) * 100)}%` : 'Đã học'}</span>}</button></li>; })}
        </ol>
      </section>
      {sound && <SoundSession n={sound} onClose={() => setSound(null)} />}

      {active && (
        <ClipSession key={`${active.ref.key}-${active.relisten}`} target={active.ref} relisten={active.relisten} onClose={() => setActive(null)}
          onNext={() => { const fresh = readClipProgress(); const again = dueRelisten(packs, fresh, getTodayISO())[0]; const n = takeClips(clipQueue(packs, fresh, chosen), examHistory, 1, chosen, week)[0]; setActive(active.relisten && again ? { ref: again, relisten: true } : n ? { ref: n, relisten: false } : null); }} />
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
        <div className="min-w-0 flex-1 basis-56"><p className="font-semibold">{pack.title}</p><p className="text-sm text-muted">Level {pack.level}, {done}/{clips.length} clips done</p>{isExamAudio(pack) && <p className="text-sm text-muted">Do this test in Tests first. Practising here will show you the answers.</p>}</div>
        {current ? <span className="inline-flex items-center gap-1 text-sm font-medium text-ok"><Check className="size-4" /> Current</span> : <Button size="sm" variant="secondary" onClick={onChoose}>Use this pack</Button>}
      </div>
      <Meter value={(done / Math.max(1, clips.length)) * 100} label={`Progress: ${pack.title}`} className="mt-3" />
      <details className="mt-2">
        <summary className="inline-flex min-h-11 items-center text-sm font-medium text-brand">Choose another clip</summary>
        <div className="mt-1 max-h-96 space-y-2 overflow-y-auto">
          {pack.tracks.map((t) => {
            const list = clips.filter((c) => c.track.id === t.id);
            return list.length ? (
              <div key={t.id} className="flex flex-wrap items-center gap-1.5"><span className="w-28 shrink-0 truncate text-sm text-muted" title={t.title}>{trackName(t.title)}</span>
                {list.map((c, i) => <button key={c.key} type="button" aria-label={`${trackName(t.title)}, clip ${i + 1}`} onClick={() => onOpen(c)} className={`size-10 rounded-md border text-sm font-semibold ${progress[c.key]?.done ? 'border-transparent bg-ok-soft text-ok' : 'border-line hover:border-brand'}`}>{i + 1}</button>)}
              </div>) : null;
          })}
        </div>
        <Button size="sm" variant="danger" className="mt-3" onClick={() => { if (window.confirm(`Xóa gói ${pack.title} khỏi trình duyệt này? File gốc trên máy và tiến độ vẫn còn.`)) void deletePack(pack.id); }}>Delete this pack</Button>
      </details>
    </li>
  );
};
