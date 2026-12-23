import { useId, useState } from "react";
import { hasValue, type TrendValue } from "@/house/figures/trend-math";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor, chartScale, linePaths, place } from "./chart-math";
import { Plot } from "./plot";

export interface LineMeasure {
  label: string;
  values: readonly TrendValue[];
  format: (value: number) => string;
  formatAxis?: (value: number) => string;
}

export interface DualLineChartProps {
  title: string;
  labels: readonly string[];
  left: LineMeasure;
  right: LineMeasure;
}

export function DualLineChart({ title, labels, left, right }: DualLineChartProps) {
  const wash = useId();
  const [at, setAt] = useState<number | null>(null);
  const current = at !== null && at < labels.length ? at : labels.length - 1;
  const lines = [left, right].map((line, i) => {
    const values = labels.map((_, j) => line.values[j] ?? null);
    const scale = chartScale(values, { zero: false });
    const axis = line.formatAxis ?? line.format;
    const format = (j: number) => hasValue(values[j]) ? line.format(values[j]) : words.work.charts.missing;
    return { ...line, values, scale, axis, format, color: chartColor(i), dash: i ? "4 4" : undefined };
  });
  const second = lines[1];
  const margin = 12 + Math.max(...second.scale.ticks.map(tick => second.axis(tick).length)) * 7;
  return (
    <ChartCard title={title} note={labels[current]}>
      <div className="mb-4 grid grid-cols-2 gap-3">
        {lines.map(({ label, format, color, dash }) => (
          <div key={label} className="min-w-0 wrap-anywhere">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <svg aria-hidden width={18} height={4} className="shrink-0">
                <path d="M0 2H18" stroke={color} strokeWidth={2} strokeDasharray={dash} />
              </svg>
              {label}
            </div>
            <p className="chart-figure mt-1 font-medium tabular-nums">{format(current)}</p>
          </div>
        ))}
      </div>
      <div style={{ paddingRight: margin }}>
        <Plot label={title} labels={labels} scale={lines[0].scale} format={lines[0].axis} at={at} onAt={setAt}
          read={j => [labels[j], ...lines.map(line => `${line.label}: ${line.format(j)}`)].join(", ")}>
          {({ x, width, height }) => (
            <>
              <defs><ChartWash id={wash} from={0.24} /></defs>
              {second.scale.ticks.map(tick => (
                <text key={tick} x={width + 10} y={place(tick, second.scale, height)} dominantBaseline="central" className="chart-label">{second.axis(tick)}</text>
              ))}
              {lines.map(({ values, scale, dash, color, label }) => {
                const y = (value: number) => place(value, scale, height);
                return (
                  <g key={label} className="chart-wipe" fill="none" strokeLinecap="round">
                    {!dash && linePaths(values, x, y).map((d, j) => d.includes("C") && <path key={j} d={`${d}V${height}H${d.slice(1).split(",")[0]}Z`} fill={`url(#${wash})`} />)}
                    {linePaths(values, x, y).map((d, j) => <path key={j} d={d} strokeWidth={2} stroke={color} strokeDasharray={dash} />)}
                    {values.map((value, i) => hasValue(value) && (current === i || (!hasValue(values[i - 1]) && !hasValue(values[i + 1]))) &&
                      <circle key={i} cx={x(i)} cy={y(value)} r={4.5} fill={color} stroke="var(--card)" strokeWidth={2} />)}
                  </g>
                );
              })}
            </>
          )}
        </Plot>
      </div>
    </ChartCard>
  );
}
