import { useId, useState } from "react";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor, chartScale, linePaths } from "./chart-math";
import { Plot } from "./plot";
import { visitHistory, type VisitEntry } from "./since-visit-model";

export interface SinceVisitProps {
  title: string;
  opening: number;
  entries: readonly VisitEntry[];
  /** Index of the closing balance the person saw. */
  visit: number;
  format: (value: number) => string;
  formatAxis?: (value: number) => string;
}

export function SinceVisit({ title, opening, entries, visit, format, formatAxis = format }: SinceVisitProps) {
  const text = words.work.charts;
  const [at, setAt] = useState<number | null>(null);
  const wash = useId();
  const { values, moves, delta } = visitHistory(opening, entries, visit);
  const labels = entries.map(entry => entry.label);
  const signed = (n: number) => `${n > 0 ? "+" : ""}${format(n)}`;
  const active = at !== null && entries[at] ? at : null;
  const read = (i: number) => `${labels[i]}${i === visit ? ` · ${text.lastVisit}` : ""}: ${format(values[i])}`;
  const color = chartColor(0);
  return (
    <ChartCard title={title} note={values.length ? format(values[values.length - 1]) : undefined}
      figure={active !== null ? format(values[active]) : delta === null ? text.missing : signed(delta)}
      caption={active !== null ? (active === visit ? `${labels[active]} · ${text.lastVisit}` : labels[active]) : entries[visit] && text.sinceVisit(labels[visit])}>
      <div className="grid items-center gap-6 @2xl/chart:grid-cols-3">
        <Plot label={title} labels={labels} scale={chartScale(values, { zero: false })} format={formatAxis}
          at={at} onAt={setAt} read={read} className={moves.length ? "@2xl/chart:col-span-2" : "col-span-full"} height={162}>
          {({ x, y, height, width }) => (
            <g className="chart-wipe" fill="none">
              <defs><ChartWash id={wash} /></defs>
              {linePaths(values.map((v, i) => i <= visit ? v : null), x, y).map(d => <path key={d} d={d} stroke={chartColor(2)} strokeWidth={2} />)}
              {linePaths(values.map((v, i) => i >= visit ? v : null), x, y).map(d => (
                <g key={d}>
                  {delta !== null && <path d={`${d}V${height}H${x(visit)}Z`} fill={`url(#${wash})`} />}
                  <path d={d} stroke={color} strokeWidth={2} />
                </g>
              ))}
              {delta !== null && <>
                <line x1={x(visit)} x2={x(visit)} y2={height} stroke={chartColor(2)} strokeDasharray="3 3" />
                <text className="chart-label" x={x(visit)} y={-8} textAnchor={x(visit) > width / 2 ? "end" : "start"}>{text.lastVisit}</text>
              </>}
              {values.map((v, i) => (i === visit || i === (active ?? values.length - 1)) &&
                <circle key={i} cx={x(i)} cy={y(v)} r={4.5} stroke="var(--card)" strokeWidth={2} fill={color} />)}
            </g>
          )}
        </Plot>
        {moves.length > 0 && <ul className="divide-y divide-hairline">
          {moves.map(([label, value]) => <li key={label} className="flex flex-wrap justify-between gap-2 py-3 wrap-anywhere text-ink-secondary">
            {label}<span className="font-medium text-ink tabular-nums">{signed(value)}</span>
          </li>)}
        </ul>}
      </div>
    </ChartCard>
  );
}
