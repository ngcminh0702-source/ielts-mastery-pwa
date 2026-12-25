import React, { useState } from 'react';
import { skillLabel } from '../services/lessonStore';
import { useWide } from './ui';
import { MILESTONES, type MockResult } from '../services/mocks';

const H = 240, L = 34, R = 14, T = 14, B = 30, FROM = 16, TO = 36, LOW = 3.5, HIGH = 8;
const SKILLS = ['Listening', 'Reading', 'Writing', 'Speaking'] as const;

/** Band chung của các lần thi thử, đặt cạnh mốc mục tiêu. Chỉ một đường dữ liệu nên không cần chú giải màu. */
export const BandChart: React.FC<{ results: MockResult[] }> = ({ results }) => {
  const W = useWide() ? 640 : 340;
  const [at, setAt] = useState<number | null>(null);
  const x = (w: number) => L + ((w - FROM) / (TO - FROM)) * (W - L - R);
  const y = (b: number) => T + (1 - (Math.max(LOW, Math.min(HIGH, b)) - LOW) / (HIGH - LOW)) * (H - T - B);
  const pts = results.filter((r) => r.overall !== null);
  const seen = results.filter((r) => Object.keys(r.bands).length > 0);
  const goal = MILESTONES.map((m) => ({ ...m, mid: (m.low + m.high) / 2 }));
  const last = pts[pts.length - 1];
  const active = pts.find((p) => p.week === at);
  return (
    <figure className="mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Mock test band by week, compared with the target" onMouseLeave={() => setAt(null)}>
        {[4, 5, 6, 7, 8].map((b) => <g key={b}><line x1={L} x2={W - R} y1={y(b)} y2={y(b)} stroke="var(--line)" /><text x={L - 8} y={y(b) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">{b}</text></g>)}
        <polyline fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="5 4" points={goal.map((g) => `${x(g.week)},${y(g.mid)}`).join(' ')} />
        {goal.map((g) => (
          <g key={g.week}>
            {g.high > g.low && <line x1={x(g.week)} x2={x(g.week)} y1={y(g.high)} y2={y(g.low)} stroke="var(--muted)" strokeWidth="5" strokeLinecap="round" opacity="0.45" />}
            <circle cx={x(g.week)} cy={y(g.mid)} r="4" fill="var(--surface)" stroke="var(--muted)" strokeWidth="2" />
            <text x={x(g.week) + (g.week === FROM ? 2 : 0)} y={g.week === FROM ? y(g.low) + 20 : y(g.high) - 10} textAnchor={g.week === FROM ? 'start' : 'middle'} fontSize="12" fill="var(--muted)">{g.week === FROM ? 'Target ' : ''}{g.low === g.high ? g.low.toFixed(1) : `${g.low.toFixed(1)}–${g.high.toFixed(1)}`}</text>
          </g>
        ))}
        {pts.length > 1 && <polyline fill="none" stroke="var(--series-1)" strokeWidth="2" points={pts.map((p) => `${x(p.week)},${y(p.overall!)}`).join(' ')} />}
        {pts.map((p) => <circle key={p.week} cx={x(p.week)} cy={y(p.overall!)} r="5" fill="var(--series-1)" stroke="var(--surface)" strokeWidth="2" />)}
        {last && <text x={Math.min(W - R, x(last.week))} y={y(last.overall!) + 20} textAnchor={last.week >= 35 ? 'end' : 'middle'} fontSize="13" fontWeight="700" fill="var(--ink)">M: {last.overall!.toFixed(1)}</text>}
        {[16, 20, 24, 28, 32, 35].map((w) => <text key={w} x={x(w)} y={H - 10} textAnchor={w === 16 ? 'start' : 'middle'} fontSize="12" fill="var(--ink)">{w === 16 ? 'Week 16' : w}</text>)}
        {pts.map((p) => <rect key={p.week} x={x(p.week) - 18} y={T} width="36" height={H - T} fill="transparent" onMouseEnter={() => setAt(p.week)} onClick={() => setAt(p.week)} />)}
      </svg>
      <figcaption className="min-h-5 text-sm text-muted">{active ? `Week ${active.week}: band ${active.overall!.toFixed(1)}` : pts.length ? '' : seen.length ? 'Do all four skills to get an overall band.' : 'Your first mock test is in week 20.'}</figcaption>
      {seen.length > 0 && (
        <div className="mt-2 overflow-x-auto"><table className="w-full min-w-80 text-left tabular-nums">
          <thead className="text-sm text-muted"><tr><th className="py-2 font-medium">Week</th>{SKILLS.map((s) => <th key={s} className="font-medium">{skillLabel(s)}</th>)}<th className="font-medium">Overall</th></tr></thead>
          <tbody className="divide-y divide-line border-y border-line">{seen.map((r) => <tr key={r.week}><td className="py-2">{r.week}</td>{SKILLS.map((s) => <td key={s}>{r.bands[s]?.toFixed(1) ?? '–'}</td>)}<td className="font-semibold">{r.overall?.toFixed(1) ?? '–'}</td></tr>)}</tbody>
        </table></div>
      )}
    </figure>
  );
};
