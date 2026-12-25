import { en } from '../../services/en';
import React from 'react';
import type { AiMark } from '../../services/aiMark';
import type { CheckItem } from '../../services/outputTasks';
import { selfBand } from '../../services/outputTasks';

export const MarkCard: React.FC<{ mark: AiMark; repeated: { tag: string; count: number }[] }> = ({ mark, repeated }) => (
  <section className="mt-4 rounded-lg border border-line bg-surface p-4 sm:p-5">
    <p className="text-lg font-bold">About band {mark.overall.toFixed(1)}</p>
    <p className="text-sm text-muted">This is an AI guess. Your real score can differ by half a band or more.</p>
    <ul className="mt-4 space-y-3">{mark.criteria.map((c) => <li key={c.name}><span className="font-semibold">{c.name}</span> <span className="tabular-nums">{c.band.toFixed(1)}</span><span className="block text-muted">{c.note}</span></li>)}</ul>
    {mark.fixes.length > 0 && (
      <>
        <h3 className="mt-5 font-semibold">{mark.fixes.length} mistakes to fix first</h3>
        <ol className="mt-2 space-y-4">{mark.fixes.map((f, i) => (
          <li key={i}>
            <p className="text-pen line-through decoration-1">{f.original}</p>
            <p className="font-medium text-ok">{f.better}</p>
            <p className="text-sm text-muted">{f.tag}. {f.why}</p>
          </li>
        ))}</ol>
      </>
    )}
    {repeated.length > 0 && <p className="mt-4 rounded-lg bg-marker p-3 text-marker-ink">Repeated mistakes: {repeated.slice(0, 3).map((r) => `${en(r.tag).toLowerCase()} (${r.count} tasks)`).join(', ')}.</p>}
    {mark.next && <p className="mt-4"><span className="font-semibold">Next time:</span> {mark.next}</p>}
  </section>
);

export const SelfCheck: React.FC<{ items: CheckItem[]; picks: Record<number, number>; onPick: (item: number, level: number) => void }> = ({ items, picks, onPick }) => {
  const band = selfBand(items, picks);
  return (
    <section className="mt-4 rounded-lg border border-line bg-surface p-4 sm:p-5">
      <h3 className="text-lg font-bold">Mark it yourself</h3>
      <p className="text-sm text-muted">For each line, choose the sentence closest to your work.</p>
      {items.map((it, i) => (
        <fieldset key={it.name} className="mt-4">
          <legend className="font-semibold">{it.name}</legend>
          <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">{it.levels.map((l, k) => (
            <label key={k} className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm ${picks[i] === k ? 'border-brand bg-brand-soft' : 'border-line hover:border-brand'}`}>
              <input type="radio" name={`check-${i}`} checked={picks[i] === k} onChange={() => onPick(i, k)} className="size-4 shrink-0 accent-[var(--brand)]" />{l.text}
            </label>
          ))}</div>
        </fieldset>
      ))}
      {band !== null && <p className="mt-4 font-semibold">Your own mark: about band {band.toFixed(1)}</p>}
    </section>
  );
};
