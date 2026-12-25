import { en } from '../../services/en';
import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { SectionTheoryCard } from '../../data/duolingoPath';
import { useApp } from '../../context/AppContext';
import { speak } from '../../services/speech';
import { Button } from '../ui';

/** Nghĩa tiếng Việt được che đi, bấm mới hiện: để não thử hiểu tiếng Anh trước. */
export const HiddenVi: React.FC<{ text?: string }> = ({ text }) => {
  const { settings } = useApp();
  const [open, setOpen] = useState(false);
  if (!text) return null;
  if (open || settings.showVietnamese) return <p className="text-sm text-muted">{text}</p>;
  return (
    <button type="button" onClick={() => setOpen(true)} className="min-h-9 text-sm font-medium text-brand underline decoration-dotted underline-offset-4">
      Show Vietnamese
    </button>
  );
};

const Listen: React.FC<{ text: string }> = ({ text }) => (
  <button type="button" onClick={() => speak(text, { rate: 0.95 })} aria-label={`Play: ${text}`} className="grid size-10 shrink-0 place-items-center rounded-lg text-brand hover:bg-brand-soft">
    <Volume2 className="size-5" />
  </button>
);

export const TheoryPanel: React.FC<{ card: SectionTheoryCard; tips?: string[]; cta: string; onStart: () => void }> = ({ card, tips = [], cta, onStart }) => {
  const { addSrsItem, srsItems } = useApp();
  const [full, setFull] = useState(false);
  const formulas = full ? card.formulas ?? [] : (card.formulas ?? []).slice(0, 2);
  const known = new Set(srsItems.map((i) => i.front.toLowerCase()));
  const hasMore = (card.formulas?.length ?? 0) > 2 || !!card.ideaFramework?.length || !!card.examTraps?.length || tips.length > 0;

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-bold leading-tight text-balance">{en(card.title)}</h2>
        <p className="mt-3 max-w-[65ch] text-lg leading-relaxed">{card.bilingualSummary.vi}</p>
      </div>

      {formulas.length > 0 && (
        <div className="space-y-5">
          {formulas.map((f, i) => (
            <div key={i} className="border-t border-line pt-4">
              <p className="text-sm text-muted">{en(f.label)}</p>
              <p className="mt-1 text-lg font-semibold">{f.pattern}</p>
              {f.exampleEn && (
                <div className="mt-2 flex items-start gap-1">
                  <Listen text={f.exampleEn} />
                  <div className="pt-1.5"><p className="leading-relaxed">{en(f.exampleEn)}</p><HiddenVi text={f.exampleVi} /></div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!!card.keyVocab?.length && (
        <div>
          <h3 className="font-semibold">Key words</h3>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {card.keyVocab.map((v, i) => {
              const saved = known.has(v.term.toLowerCase());
              return (
                <li key={i} className="flex items-start gap-1 py-2">
                  <Listen text={v.term} />
                  <div className="min-w-0 flex-1 pt-1.5">
                    <p><strong className="font-semibold">{v.term}</strong> {v.ipa && <span className="text-sm text-muted">{v.ipa}</span>}</p>
                    {v.exampleEn && <p className="text-sm">{v.exampleEn}</p>}
                    <HiddenVi text={v.meaningVi} />
                  </div>
                  <Button size="sm" variant="quiet" disabled={saved} onClick={() => addSrsItem({ type: 'vocab', front: v.term, back: v.meaningVi, example: v.exampleEn, structureNote: v.paraphrase ? `Other ways to say it: ${v.paraphrase}` : undefined })}>
                    {saved ? 'Saved' : 'Save'}
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {full && (
        <div className="space-y-6">
          {!!card.ideaFramework?.length && (
            <div>
              <h3 className="font-semibold">Ideas</h3>
              {card.ideaFramework.map((x, i) => (
                <div key={i} className="mt-3 border-t border-line pt-3"><p className="font-medium">{en(x.angle)}</p><p className="text-sm text-muted">{x.hintVi}</p><p className="mt-1">{x.sampleEn}</p></div>
              ))}
            </div>
          )}
          {!!card.examTraps?.length && (
            <div className="rounded-lg bg-pen-soft p-4">
              <h3 className="font-semibold text-pen">Common traps</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">{card.examTraps.map((t, i) => <li key={i}>{t}</li>)}</ul>
            </div>
          )}
          {tips.length > 0 && <ul className="list-disc space-y-1.5 pl-5 text-muted">{tips.map((t, i) => <li key={i}>{t}</li>)}</ul>}
        </div>
      )}

      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 bg-surface/95 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {hasMore && <Button variant="quiet" size="lg" onClick={() => setFull((v) => !v)}>{full ? 'Show less' : 'Read more'}</Button>}
        <Button size="lg" onClick={onStart} className="flex-1 sm:flex-none">{cta}</Button>
      </div>
    </div>
  );
};
