import { useState } from "react";
import { words } from "@/house/locale";

import { ChartCard, ChartKey } from "./chart-card";
import { chartColor, chartScale } from "./chart-math";
import { ComparisonPlot, type ComparisonProps } from "./comparison-plot";
import { byGap, type ComparisonPair } from "./gap-chart-model";

export interface GapChartProps extends ComparisonProps {
  rows: readonly ComparisonPair[];
  before: string;
  after: string;
  formatGap?: (distance: number) => string;
  /** No large figure: for a chart read as a ranking, beside one that already leads with its number. The key still reads the row under the pointer. */
  quiet?: boolean;
}

/** Widest distance first; the blue endpoint tells which way the value moved. */
export function GapChart({ rows, before, after, format, formatAxis = format, formatGap = format, quiet = false, ...card }: GapChartProps) {
  const [at, setAt] = useState<number | null>(null);
  const data = byGap(rows);
  const row = data[at ?? 0] ?? data[0];
  const text = words.work.charts;
  const scale = chartScale(data.flatMap((item) => [item.before, item.after]), { zero: false, steps: 5 });
  return (
    <ChartCard {...card} figure={quiet && row ? undefined : row ? formatGap(row.gap) : text.missing} caption={row && `${text.compare.gap} · ${row.label}`}
      legend={row && <ChartKey items={[
        { label: before, color: chartColor(1), value: quiet && at === null ? undefined : format(row.before) },
        { label: after, color: chartColor(0), value: quiet && at === null ? undefined : format(row.after) },
      ]} />}>
      {row && <ComparisonPlot label={card.title} labels={data.map((item) => item.label)} scale={scale} format={formatAxis} at={at} onAt={setAt}
        read={(index) => {
          const item = data[index]!;
          return `${item.label}, ${before}: ${format(item.before)}, ${after}: ${format(item.after)}, ${text.compare.gap}: ${formatGap(item.gap)}`;
        }}>
        {({ x }, index) => {
          const item = data[index]!;
          const a = x(item.before);
          const b = x(item.after);
          return (
            <g className="chart-wipe">
              <line x1={a} x2={b} stroke={chartColor(3)} strokeWidth={4} />
              <circle cx={a} r={Math.abs(a - b) < 6 ? 7 : 5} fill={chartColor(1)} />
              <circle cx={b} r={5} fill={chartColor(0)} stroke="var(--card)" strokeWidth={1.5} />
            </g>
          );
        }}
      </ComparisonPlot>}
    </ChartCard>
  );
}
