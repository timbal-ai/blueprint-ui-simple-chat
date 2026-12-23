import { Tile } from "@/house/reliability/marks";
import { ClockHistory } from "@/house/icons";
import { useMemo, type PointerEvent } from "react";
import { addDays, dayMonth, minutes, num, today } from "@/house/format";
import { ChartWash } from "./chart-fill";
import { useId } from "react";
import { words } from "@/house/locale";
import type { HealthDay } from "@/house/reliability/day-series";
import { cn } from "@/lib/utils";
import { ChartCard } from "./chart-card";
import { chartColor } from "./chart-math";
import { uptimeWindow, windowDays } from "./uptime-strips-model";
import { useMarkReader } from "./use-mark-reader";

export interface UptimeStripsProps {
  historyNote?: string;
  title: string;
  end: string;
  services: readonly { label: string; days: readonly HealthDay[] }[];
  className?: string;
}

export function UptimeStrips({ title, end, services, className, historyNote }: UptimeStripsProps) {
  const gradient = useId();
  const t = words.work.reliability.days;
  const colors = ["var(--status-green)", "var(--status-amber)", "var(--status-red)"];
  const text = words.work.charts;
  const { rows, uptime } = useMemo(() => uptimeWindow(services, end), [services, end]);
  const percent = (n: number | null) => n === null ? text.missing : `${num(n * 100, n < 1 && n > 0.99995 ? 4 : historyNote ? 3 : 2)}%`;
  const rowAt = (i: number) => rows[Math.floor(i / windowDays)];
  const describe = (i: number) => `${rowAt(i).label} · ${rowAt(i).readings[i % windowDays].reading}`;
  const { at, reader, pick } = useMarkReader(title, rows.length * windowDays, describe, windowDays);
  const current = at === null ? uptime : rowAt(at).readings[at % windowDays].uptime;
  const outages = historyNote && new Set(rows.flatMap(row => row.readings.filter(r => r.rank === 2).map(r => r.date))).size;
  return (
    <ChartCard title={title} titleMark={historyNote && <Tile icon={ClockHistory}/>} className={cn("[&_.chart-figure+p_span]:whitespace-normal [&_.chart-figure+p_span]:wrap-anywhere", className)} figure={historyNote ? <span className="flex flex-wrap items-baseline gap-2 whitespace-normal"><span className="text-display">{num(Number(outages))}</span><span className="text-body font-normal text-ink-secondary">{words.work.reliability.chart.dayCount}</span></span> : percent(current)}
      note={historyNote}
      legend={historyNote && <div className="flex flex-wrap gap-4 text-xs">{[t.ok,t.slow,t.down].map((state,i)=><span key={state} className="flex items-center gap-1"><i className="h-3 w-2 rounded-sm" style={{background:colors[i]}} />{state}</span>)}{at !== null && <span className="text-ink-secondary">{describe(at)}</span>}</div>}
      caption={historyNote ? undefined : at === null ? text.uptime : describe(at)}>
      {historyNote && <svg aria-hidden width="0" height="0"><defs>{colors.map((color,i)=><ChartWash key={color} id={`${gradient}${i}`} color={color} from={1} to={0.84} />)}</defs></svg>}
      <div {...reader} className="chart-reader grid touch-pan-y gap-4">
        {rows.map(({ label, count, readings, uptime: ratio }, row) => {
          const start = row * windowDays;
          const move = (event: PointerEvent<HTMLDivElement>) => {
            const rect = event.currentTarget.getBoundingClientRect();
            pick(start + Math.max(0, Math.min(windowDays - 1, Math.floor((event.clientX - rect.left) / rect.width * windowDays))));
          };
          return (
            <div key={label} className="min-w-0">
              <p className="mb-1 flex flex-wrap items-baseline gap-x-2 wrap-anywhere">
                <span className={cn("font-medium", historyNote && "text-sm")}>{label}</span>
                {historyNote && count > 0 && <span className="text-xs text-ink-secondary">{t.down} · {minutes(Math.round((1 - (ratio ?? 1)) * count * 1440))}</span>}
                {count < windowDays && <span className="text-xs text-ink-secondary">{text.monitored(num(count))}</span>}
                <span className="ml-auto tabular-nums">{percent(ratio)}</span>
              </p>
              <div className={cn("chart-wipe flex items-end",historyNote ? "h-11 sm:h-5" : "h-9")} style={{ gap: "min(2px, 0.34cqw)" }} onPointerDown={move} onPointerMove={move}>
                {readings.map(({ date, rank }, i) => {
                  const active = at === start + i;
                  if (historyNote && rank >= 0) return <svg aria-hidden key={date} width="0" className="chart-fade min-w-0 flex-1 rounded-sm" style={{outline:active?"1px solid var(--select)":undefined,opacity:active || at === null || rank>0 ? 1 : 0.65, height:active || rank > 0 ? "100%" : "78%"}}>
                    <rect width="100%" height="100%" fill={`url(#${gradient}${rank})`} />
                  </svg>;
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
        <span>{dayMonth(addDays(end, 1 - windowDays))}</span><span>{historyNote && end === today() ? words.time.today : dayMonth(end)}</span>
      </div>}
    </ChartCard>
  );
}
