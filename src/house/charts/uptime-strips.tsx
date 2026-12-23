import { useMemo, type PointerEvent } from "react";
import { addDays, dayMonth, num } from "@/house/format";
import { words } from "@/house/locale";
import type { HealthDay } from "@/house/reliability/day-series";
import { cn } from "@/lib/utils";
import { ChartCard } from "./chart-card";
import { chartColor } from "./chart-math";
import { uptimeWindow, windowDays } from "./uptime-strips-model";
import { useMarkReader } from "./use-mark-reader";

export interface UptimeStripsProps {
  title: string;
  end: string;
  services: readonly { label: string; days: readonly HealthDay[] }[];
  className?: string;
}

export function UptimeStrips({ title, end, services, className }: UptimeStripsProps) {
  const text = words.work.charts;
  const { rows, uptime } = useMemo(() => uptimeWindow(services, end), [services, end]);
  const percent = (n: number | null) => n === null ? text.missing : `${num(n * 100, n < 1 && n > 0.99995 ? 4 : 2)}%`;
  const rowAt = (i: number) => rows[Math.floor(i / windowDays)];
  const describe = (i: number) => `${rowAt(i).label} · ${rowAt(i).readings[i % windowDays].reading}`;
  const { at, reader, pick } = useMarkReader(title, rows.length * windowDays, describe, windowDays);
  const current = at === null ? uptime : rowAt(at).readings[at % windowDays].uptime;
  return (
    <ChartCard title={title} className={cn("[&_.chart-figure+p_span]:whitespace-normal [&_.chart-figure+p_span]:wrap-anywhere", className)} figure={percent(current)}
      caption={at === null ? text.uptime : describe(at)}>
      <div {...reader} className="chart-reader grid touch-pan-y gap-4">
        {rows.map(({ label, count, readings, uptime: ratio }, row) => {
          const start = row * windowDays;
          const move = (event: PointerEvent<HTMLDivElement>) => {
            const rect = event.currentTarget.getBoundingClientRect();
            pick(start + Math.max(0, Math.min(windowDays - 1, Math.floor((event.clientX - rect.left) / rect.width * windowDays))));
          };
          return (
            <div key={label}>
              <p className="mb-1 flex flex-wrap items-baseline gap-x-2 wrap-anywhere">
                <span className="font-medium">{label}</span>
                {count < windowDays && <span className="text-xs text-ink-secondary">{text.monitored(num(count))}</span>}
                <span className="ml-auto tabular-nums">{percent(ratio)}</span>
              </p>
              <div className="chart-wipe flex h-9 items-end" style={{ gap: "min(2px, 0.34cqw)" }} onPointerDown={move} onPointerMove={move}>
                {readings.map(({ date, rank }, i) => {
                  const active = at === start + i;
                  return <i key={date} className="chart-fade h-full flex-1 rounded-xs"
                    style={{ opacity: active || at === null ? 1 : 0.4,
                      height: rank < 0 ? "25%" : rank === 2 ? "100%" : "82%",
                      background: rank === 2 ? "var(--warning-fill)" : chartColor(active ? 0 : rank < 0 ? 4 : 3) }} />;
                })}
              </div>
            </div>
          );
        })}
      </div>
      {rows.length > 0 && <div className="mt-2 flex justify-between text-xs text-ink-secondary">
        <span>{dayMonth(addDays(end, 1 - windowDays))}</span><span>{dayMonth(end)}</span>
      </div>}
    </ChartCard>
  );
}
