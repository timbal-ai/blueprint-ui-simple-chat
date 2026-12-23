import { useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { HeatGrid, HeatKey } from "./heat-grid";
import { weekdays } from "./heat-grid-model";
import { hourlyTotals } from "./hour-heatmap-model";

export interface HourHeatmapProps {
  title: string;
  note?: ReactNode;
  /** Monday through Sunday, each midnight through 23:00 in local time. */
  rows: readonly (readonly (number | null)[])[];
  format?: (value: number) => string;
}

export function HourHeatmap({ title, note, rows, format = num }: HourHeatmapProps) {
  const { heat, missing } = words.work.charts;
  const [at, setAt] = useState<number | null>(null);
  const totals = hourlyTotals(rows);
  const { cells, days, hours, peak, labels } = totals;
  const index = at ?? peak;
  const value = (i: number) => (cells[i] == null ? missing : format(cells[i]));
  const when = (i: number) => `${weekdays[i % 7]} ${labels[Math.floor(i / 7)]}`;
  const sums = (i: number) => `${heat.day}: ${format(days[i % 7])} · ${heat.hour}: ${format(hours[Math.floor(i / 7)])}`;
  return (
    <ChartCard
      title={title}
      note={note}
      figure={index >= 0 ? value(index) : cells.includes(0) ? format(0) : missing}
      caption={index === -1 ? heat.total : index === peak ? `${heat.peak} · ${when(index)}` : when(index)}
      legend={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <HeatKey />
          <span className="text-xs text-ink-secondary tabular-nums">{index >= 0 && sums(index)}</span>
        </div>
      }
    >
      {cells.some((v) => v !== null) && (
        <HeatGrid
          title={title}
          cells={cells}
          labels={labels}
          totals={totals}
          at={at}
          onAt={setAt}
          read={(i) => `${when(i)}: ${value(i)}, ${sums(i)}`}
        />
      )}
    </ChartCard>
  );
}
