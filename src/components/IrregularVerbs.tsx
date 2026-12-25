import React, { useMemo, useState } from 'react';
import { Check, Plus, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GROUPS, IRREGULAR_VERBS, sayVerb, searchVerbs, type IrregularVerb, type VerbGroup } from '../data/irregularVerbs';
import { speak } from '../services/speech';
import { Button } from './ui';

const field = 'h-11 w-full rounded-lg border-2 border-line bg-surface px-3 text-base focus:border-brand focus:outline-none';
const forms = (s: string) => s.split('/').join(' / ');

const Row: React.FC<{ verb: IrregularVerb }> = ({ verb: v }) => {
  const { srsItems, addSrsItem } = useApp();
  const front = `${v.base} (past, past participle)`;
  const saved = srsItems.some((i) => i.front === front);
  return (
    <li className="p-3 sm:px-4">
      <div className="grid grid-cols-3 gap-2 text-lg"><strong className="break-words">{v.base}</strong><span className="break-words">{forms(v.past)}</span><span className="break-words">{forms(v.pp)}</span></div>
      <div className="mt-1 flex items-center gap-1">
        <p className="min-w-0 flex-1 text-muted">{v.meaning}{v.rare && <span className="ml-2 rounded bg-brand-soft px-1.5 py-0.5 text-xs">rare</span>}</p>
        <button type="button" onClick={() => speak(sayVerb(v), { rate: 0.85 })} aria-label={`Play: ${v.base}`} className="grid size-10 shrink-0 place-items-center rounded-lg text-brand hover:bg-brand-soft"><Volume2 className="size-5" /></button>
        {saved ? <span className="inline-flex min-h-10 items-center gap-1 px-2 text-sm font-medium text-ok"><Check className="size-4" /> Saved</span>
          : <Button size="sm" variant="quiet" aria-label={`Save to my words: ${v.base}`} onClick={() => addSrsItem({ type: 'grammar', front, back: `${forms(v.past)}, ${forms(v.pp)}`, structureNote: v.meaning })}><Plus className="size-4" /> Save</Button>}
      </div>
    </li>
  );
};

export const IrregularVerbs: React.FC = () => {
  const [query, setQuery] = useState('');
  const [show, setShow] = useState<'all' | 'common' | 'useful' | VerbGroup>('all');
  // Đang tìm thì tìm trong cả bảng, không để bộ lọc giấu mất từ cần tra.
  const verbs = useMemo(() => (query.trim() ? searchVerbs(query) : IRREGULAR_VERBS.filter((v) => show === 'all' || (show === 'common' ? v.common : show === 'useful' ? !v.rare : v.group === show))), [query, show]);
  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-2">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type go, went or đi" aria-label="Search irregular verbs" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={`${field} sm:!w-auto sm:flex-1`} />
        <select aria-label="Show" value={show} disabled={!!query.trim()} onChange={(e) => setShow(e.target.value as typeof show)} className={`${field} sm:!w-auto`}>
          <option value="all">All {IRREGULAR_VERBS.length} verbs</option>
          <option value="common">Most common ({IRREGULAR_VERBS.filter((v) => v.common).length})</option>
          <option value="useful">Without rare verbs ({IRREGULAR_VERBS.filter((v) => !v.rare).length})</option>
          {(Object.keys(GROUPS) as VerbGroup[]).map((g) => <option key={g} value={g}>{GROUPS[g]}</option>)}
        </select>
      </div>
      {verbs.length === 0 ? <p className="mt-6 max-w-prose leading-relaxed" aria-live="polite">"{query.trim()}" is not in this list. If you spelled it correctly, it is probably a regular verb: add <b>-ed</b> for both past forms, for example work, worked, worked.</p> : <>
        <div className="mt-4 grid grid-cols-3 gap-2 px-3 text-sm font-semibold text-muted sm:px-4" aria-hidden="true"><span>Base</span><span>Past</span><span>Past participle</span></div>
        <ul aria-label="Irregular verbs" className="mt-1 divide-y divide-line rounded-xl border border-line bg-surface">{verbs.map((v) => <Row key={v.base} verb={v} />)}</ul>
      </>}
    </div>
  );
};
