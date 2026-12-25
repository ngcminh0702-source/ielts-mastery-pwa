import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { TaskData } from '../../services/outputTasks';
import { Button, useWide } from '../ui';

const color = (i: number) => `var(--series-${(i % 5) + 1})`;
const H = 300, L = 46, R = 12, T = 14, B = 34;

/** Mốc trục đẹp: 0, bước tròn, tới trên giá trị lớn nhất. */
export function niceTicks(max: number): number[] {
  if (max <= 0) return [0, 1];
  const raw = max / 5;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw)!;
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => Number((i * step).toFixed(6)));
}

/** Tên dài thì xuống hai dòng cho vừa bề ngang của nhóm. */
function wrapLabel(name: string, width: number): string[] {
  const words = name.split(' ');
  if (name.length * 6.5 <= width || words.length < 2) return [name];
  let cut = 1;
  while (cut < words.length - 1 && words.slice(0, cut + 1).join(' ').length <= name.length / 2 + 1) cut++;
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}

type Numeric = Extract<TaskData, { cols: string[] }>;
const Grid: React.FC<{ ticks: number[]; y: (v: number) => number; W: number }> = ({ ticks, y, W }) => (
  <>{ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--line)" /><text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">{t}</text></g>)}</>
);

const Table: React.FC<{ d: Numeric }> = ({ d }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm tabular-nums">
      <thead><tr className="border-b border-line text-left"><th className="py-2 pr-3 font-semibold" /><>{d.cols.map((c) => <th key={c} className="px-3 py-2 text-right font-semibold">{c}</th>)}</></tr></thead>
      <tbody>{d.rows.map(([name, ...v]) => <tr key={name} className="border-b border-line last:border-0"><th className="py-2 pr-3 text-left font-medium">{name}</th>{v.map((x, i) => <td key={i} className="px-3 py-2 text-right">{x}</td>)}</tr>)}</tbody>
    </table>
  </div>
);

const Legend: React.FC<{ names: string[]; line?: boolean }> = ({ names, line }) => (
  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">{names.map((n, i) => <li key={n} className="flex items-center gap-1.5"><span className={line ? 'h-0.5 w-4' : 'size-3 rounded-sm'} style={{ background: color(i) }} />{n}</li>)}</ul>
);

const Plot: React.FC<{ d: Numeric }> = ({ d }) => {
  const [at, setAt] = useState<number | null>(null);
  // Màn hẹp thì vẽ khung hẹp hơn để chữ không bị thu nhỏ theo hình.
  const W = useWide() ? 640 : 360;
  const ticks = niceTicks(Math.max(...d.rows.flatMap((r) => r.slice(1) as number[])));
  const top = ticks[ticks.length - 1];
  const y = (v: number) => T + (H - T - B) * (1 - v / top);
  const isLine = d.type === 'line';
  const groups = isLine ? d.cols : d.rows.map((r) => r[0]);
  const band = (W - L - R) / groups.length;
  const cx = (i: number) => L + band * (i + 0.5);
  // Cột: mỗi nhóm một hạng mục, mỗi màu một năm hoặc một nhóm người.
  const bw = Math.min(26, (band * 0.72) / d.cols.length);
  const readout = at === null ? null : isLine
    ? `${d.cols[at]}: ${d.rows.map((r) => `${r[0]} ${r[at + 1]}`).join(', ')}`
    : `${d.rows[at][0]}: ${d.cols.map((c, i) => `${c} ${d.rows[at][i + 1]}`).join(', ')}`;
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${d.title}, unit: ${d.unit}`} onMouseLeave={() => setAt(null)}>
        <Grid ticks={ticks} y={y} W={W} />
        {isLine && at !== null && <line x1={cx(at)} x2={cx(at)} y1={T} y2={H - B} stroke="var(--muted)" strokeDasharray="3 3" />}
        {isLine
          ? d.rows.map(([name, ...v], s) => (
            <g key={name}>
              <polyline fill="none" stroke={color(s)} strokeWidth="2" points={v.map((x, i) => `${cx(i)},${y(x)}`).join(' ')} />
              {v.map((x, i) => <circle key={i} cx={cx(i)} cy={y(x)} r="4.5" fill={color(s)} stroke="var(--surface)" strokeWidth="2" />)}
            </g>
          ))
          : d.rows.map(([name, ...v], g) => (
            <g key={name} opacity={at === null || at === g ? 1 : 0.45}>
              {v.map((x, i) => {
                const left = cx(g) - (bw * v.length) / 2 + bw * i + 1;
                const w = bw - 2, h = H - B - y(x), r = Math.min(4, w / 2, h);
                return <path key={i} fill={color(i)} d={`M${left},${H - B}v${-(h - r)}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}v${h - r}z`} />;
              })}
            </g>
          ))}
        <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--muted)" />
        {groups.map((g, i) => <text key={g} x={cx(i)} y={H - 16} textAnchor="middle" fontSize={groups.length > 5 ? 11 : 12} fill="var(--ink)">{wrapLabel(g, band).map((l, k) => <tspan key={k} x={cx(i)} dy={k ? 13 : 0}>{l}</tspan>)}</text>)}
        {groups.map((g, i) => <rect key={g} x={L + band * i} y={T} width={band} height={H - T} fill="transparent" onMouseEnter={() => setAt(i)} onClick={() => setAt(i)} />)}
      </svg>
      <Legend names={isLine ? d.rows.map((r) => r[0]) : d.cols} line={isLine} />
      <p className="mt-1 min-h-5 text-sm text-muted tabular-nums">{readout}</p>
    </>
  );
};

/** Mỗi cột số liệu là một hình tròn. Số ghi ngoài hình để miếng nhỏ vẫn đọc được. */
const Pies: React.FC<{ d: Numeric }> = ({ d }) => {
  const at = (turn: number, r: number) => [120 + r * Math.sin(turn * 2 * Math.PI), 120 - r * Math.cos(turn * 2 * Math.PI)].map((n) => n.toFixed(1)).join(',');
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {d.cols.map((col, c) => {
          const values = d.rows.map((r) => r[c + 1] as number);
          const total = values.reduce((a, b) => a + b, 0) || 1;
          let from = 0;
          return (
            <div key={col} className="text-center">
              <p className="font-semibold">{col}</p>
              <svg viewBox="0 0 240 240" className="mx-auto w-full max-w-52" role="img" aria-label={`${col}: ${d.rows.map((r, i) => `${r[0]} ${values[i]}${d.unit}`).join(', ')}`}>
                {values.map((v, i) => {
                  const start = from, end = from + v / total;
                  from = end;
                  const [x, y] = at((start + end) / 2, 104).split(',').map(Number);
                  return (
                    <g key={d.rows[i][0]}>
                      <path fill={color(i)} stroke="var(--surface)" strokeWidth="2" d={`M120,120L${at(start, 86)}A86,86 0 ${end - start > 0.5 ? 1 : 0} 1 ${at(end, 86)}Z`} />
                      <text x={x} y={y + 7} textAnchor="middle" fontSize="21" fill="var(--ink)">{v}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
          );
        })}
      </div>
      <Legend names={d.rows.map((r) => r[0])} />
    </>
  );
};

/** Hình của đề Task 1, vẽ từ số liệu tự soạn. */
export const TaskFigure: React.FC<{ data: TaskData }> = ({ data: d }) => {
  const [table, setTable] = useState(false);
  return (
    <figure className="mt-4 rounded-lg border border-line p-3 sm:p-4">
      <figcaption className="mb-2 font-semibold">{d.title}{'unit' in d && <span className="font-normal text-muted"> ({d.unit})</span>}</figcaption>
      {d.type === 'process' && (
        <ol className="flex flex-wrap items-center gap-2">
          {d.steps.map((s, i) => <li key={s} className="flex items-center gap-2"><span className="rounded-lg border border-line bg-brand-soft px-3 py-2 text-sm"><b className="mr-1.5 tabular-nums">{i + 1}</b>{s}</span>{i < d.steps.length - 1 && <ArrowRight aria-hidden className="size-4 shrink-0 text-muted" />}</li>)}
        </ol>
      )}
      {d.type === 'map' && (
        <div className="grid gap-3 sm:grid-cols-2">{([['Before', d.before], ['After', d.after]] as const).map(([name, items]) => <div key={name} className="rounded-lg border border-line p-3"><p className="font-semibold">{name}</p><ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div>
      )}
      {'cols' in d && (d.type === 'table' || table ? <Table d={d} /> : d.type === 'pie' ? <Pies d={d} /> : <Plot d={d} />)}
      {(d.type === 'line' || d.type === 'bar' || d.type === 'pie') && <Button size="sm" variant="quiet" className="-ml-3 mt-1" onClick={() => setTable(!table)}>{table ? 'Show chart' : 'Show table'}</Button>}
    </figure>
  );
};
