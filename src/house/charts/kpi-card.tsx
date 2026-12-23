import { useId, useState } from "react";
import { hasValue, nearestIndex, runsOf } from "@/house/figures/trend-math";
import { words } from "@/house/locale";
import { ChartCard, type ChartChange } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor, chartScale, linePaths } from "./chart-math";
import { metricReading, type Metric } from "./kpi-card-model";
import { Plot } from "./plot";

export interface KpiCardProps extends Metric {
  titleMark?: React.ReactNode;
  actions?: React.ReactNode;
  note?: string;
  traceHeight?: number;
  comparison?: { change: ChartChange; caption: string };
  title: string;
  size?: "small" | "normal";
}

export function KpiCard({ title, titleMark, size = "normal", actions, note, traceHeight, comparison, ...metric }: KpiCardProps) {
  const [at, setAt] = useState<number | null>(null);
  const reading = metricReading(metric, at);
  const { change, caption } = at === null && comparison ? comparison : reading;
  const small = size === "small";
  return (
    <ChartCard title={title} titleMark={titleMark} actions={actions} note={note} figure={reading.figure} change={change} caption={caption ?? "—"}
      className={small ? "p-4 [&_.chart-figure]:text-2xl [&>div]:mt-2 [&>div:first-child]:mt-0" : undefined}>
      <MetricTrace {...metric} label={title} at={at} onAt={setAt} height={traceHeight??(small ? 32 : 88)} />
    </ChartCard>
  );
}

export function MetricTrace({ label, at, onAt, height, ...metric }: Metric & {
  label: string; at: number | null; onAt: (index: number | null) => void; height: number;
}) {
  const wash = useId();
  const { values, index } = metricReading(metric, at);
  const color = chartColor(0);
  const runs = runsOf(values);
  return (
    <Plot label={label} labels={metric.points.map(point => point.label)} format={metric.format}
      scale={chartScale(values, { zero: false, steps: 8 })} height={height} at={at} onAt={onAt}
      read={i => `${metric.points[i].label}: ${hasValue(values[i]) ? metric.format(values[i]) : words.work.charts.missing}`}
      customAxes={(x, _, width) => nearestIndex(x, 0, width, values.length)} cursor>
      {({ x, y }) => (
        <>
          <defs><ChartWash id={wash} /></defs>
          <g className="chart-wipe" fill="none" strokeLinecap="round">
            {linePaths(values, x, y).map((line, i) => {
              const run = runs[i];
              return run.length === 1 ? <circle key={i} cx={x(run[0])} cy={y(values[run[0]]!)} r={3} fill={color} /> : (
                <g key={i}>
                  {height > 40 && <path d={`${line}V${height}H${x(run[0])}Z`} fill={`url(#${wash})`} />}
                  <path d={line} stroke={color} strokeWidth={2} />
                </g>
              );
            })}
            {hasValue(values[index]) && <circle cx={x(index)} cy={y(values[index])} r={4.5} fill={color} stroke="var(--card)" strokeWidth={2} />}
          </g>
        </>
      )}
    </Plot>
  );
}
