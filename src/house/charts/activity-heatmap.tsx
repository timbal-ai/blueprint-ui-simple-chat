import { useState, type ReactNode } from "react";
import { day, num } from "@/house/format";
import { words } from "@/house/locale";
import { activityWeeks } from "./activity-heatmap-model";
import { ChartCard } from "./chart-card";
import { HeatGrid, HeatKey } from "./heat-grid";

export interface ActivityHeatmapProps {
  title: string;
  note?: ReactNode;
  /** ISO day of the first observation, followed by consecutive calendar days. */
  start: string;
  values: readonly (number | null)[];
  format?: (value: number) => string;
}

export function ActivityHeatmap({ title, note, start, values, format = num }: ActivityHeatmapProps) {
  const { heat, missing } = words.work.charts;
  const [at, setAt] = useState<number | null>(null);
  const { cells, labels, date, total } = activityWeeks(start, values);
  const value = at === null ? (cells.some((v) => v !== null) ? total : null) : cells[at];
  const show = (v: number | null) => (v == null ? missing : format(v));
  return (
    <ChartCard title={title} note={note} figure={show(value)} caption={at === null ? heat.total : day(date(at))} legend={<HeatKey />}>
      {cells.length > 0 && (
        <HeatGrid
          title={title}
          cells={cells}
          labels={labels}
          at={at}
          onAt={setAt}
          read={(i) => `${day(date(i))}: ${show(cells[i])}`}
        />
      )}
    </ChartCard>
  );
}
