import { useState } from "react";
import { ChartCard } from "@/house/charts/chart-card";
import { chartColor, chartScale, linePaths } from "@/house/charts/chart-math";
import { Plot } from "@/house/charts/plot";
import { dateTime, num, time } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { byImpact, type Issue } from "./model";

export type { Issue } from "./model";
export interface HourlyImpactProps {
  label: string;
  unit: string;
  items: readonly Issue[];
  start: string;
  marker: { label: string; at: string };
  className?: string;
}

export function HourlyImpact({ label, unit, items, start, marker, className }: HourlyImpactProps) {
  const say = words.work.delivery.impact;
  const hour = (i: number) => time(new Date(Date.parse(start) + i * 3600000).toISOString());
  const offset = (Date.parse(marker.at) - Date.parse(start)) / 3600000;
  const [at, setAt] = useState<number | null>(null);
  const rows = byImpact(items);
  const count = Math.max(0, ...items.map(item => item.hourly.length));
  const index = at !== null && at < count ? at : null;
  const scale = chartScale(items.flatMap(item => item.hourly));
  const value = (item: Issue, i: number | null) => i === null ? `${num(item.affected)} ${unit}` : num(item.hourly[i] ?? null);
  return (
    <ChartCard title={label} className={className} note={`${marker.label} · ${dateTime(marker.at)}`}
      figure={rows[0] && value(rows[0], index)}
      caption={rows[0] && [rows[0].label, index !== null && hour(index)].filter(Boolean).join(" · ")}>
      {!items.length ? <PanelEmpty>{say.empty}</PanelEmpty> : <>
        {!!count && <Plot tickSpacing={96} label={say.hourly} labels={Array.from({ length: count }, (_, i) => hour(i))}
          scale={scale} format={n => num(n, 2)} at={index} onAt={setAt}
          read={i => [hour(i), ...rows.map(item => `${item.label}: ${value(item, i)}`)].join(", ")}>
          {({ x, y, height, step }) => <g className="chart-wipe" fill="none">
            {offset >= 0 && offset < count && <path d={`M${x(0) + Math.min(offset, count - 1) * step} 0v${height}`} stroke="var(--ink)" strokeDasharray="4 4" />}
            {rows.map((item, i) => {
              const point = index ?? item.hourly.length - 1;
              return <g key={item.id} stroke={chartColor(i)} strokeWidth={2}>
                {linePaths(item.hourly, x, y).map((d, k) => <path key={k} d={d} />)}
                {item.hourly[point] !== undefined && <circle cx={x(point)} cy={y(item.hourly[point])} r={4} fill="var(--card)" />}
              </g>;
            })}
          </g>}
        </Plot>}
        <ol className="mt-4 divide-y divide-hairline">
          {rows.map((item, i) => (
            <li key={item.id} className="flex items-center gap-3 py-3">
              <i className="size-2 rounded-full" style={{ background: chartColor(i) }} />
              <div className="min-w-0 flex-1 wrap-anywhere">
                <p className="font-medium">{item.label}</p>
                <p className="text-xs text-ink-secondary">{item.detail}</p>
              </div>
              <p className="tabular-nums">{value(item, index)}</p>
            </li>
          ))}
        </ol>
      </>}
    </ChartCard>
  );
}
