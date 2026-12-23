import { useId, useState } from "react";
import { hasValue, type TrendValue } from "@/house/figures/trend-math";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor, chartScale, linePaths, place } from "./chart-math";
import { Plot, TipRow } from "./plot";

export interface LineMeasure {
  /** Suffix shared by the summary and the formatted readings. */
  unit?: string;
  summary?: string;
  comparison?: string;
  label: string;
  values: readonly TrendValue[];
  format: (value: number) => string;
  formatAxis?: (value: number) => string;
}

export interface DualLineChartProps {
  titleMark?: React.ReactNode;
  actions?: React.ReactNode;
  events?: readonly (string | undefined)[];
  title: string;
  labels: readonly string[];
  left: LineMeasure;
  right: LineMeasure;
}

export function DualLineChart({ title, titleMark, labels, left, right, actions, events }: DualLineChartProps) {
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
    <ChartCard title={title} titleMark={titleMark} note={[labels[current],events?.[current]].filter(Boolean).join(" · ")} actions={actions}>
      <div className="mb-4 grid grid-cols-2 gap-3">
        {lines.map(({ label, format, color, dash, summary, comparison, unit }) => {
          const reading = at === null && summary ? summary : format(current);
          const suffix = unit && reading.endsWith(` ${unit}`) ? ` ${unit}` : "";
          return (
          <div key={label} className="min-w-0 wrap-anywhere">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <svg aria-hidden width={18} height={4} className="shrink-0">
                <path d="M0 2H18" stroke={color} strokeWidth={2} strokeDasharray={dash} />
              </svg>
              {label}
            </div>
            <p className="mt-1 text-2xl font-medium tabular-nums">
              {reading.slice(0, reading.length - suffix.length)}
              {suffix && <span className="text-body font-normal text-ink-secondary">{suffix}</span>}
            </p>
            {comparison&&<p className="text-xs text-ink-secondary">{comparison}</p>}
          </div>
          );
        })}
      </div>
      <div style={{ paddingRight: margin }}>
        <Plot label={title} labels={labels} scale={lines[0].scale} format={lines[0].axis} at={at} onAt={setAt}
          height={actions?146:200}
          tip={events?j=><><p>{labels[j]} {events[j]}</p>{lines.map(line=><TipRow key={line.label} color={line.color} label={line.label} value={line.format(j)}/>)}</>:undefined}
          read={j => [labels[j],events?.[j], ...lines.map(line => `${line.label}: ${line.format(j)}`)].filter(Boolean).join(", ")}>
          {({ x, width, height }) => (
            <>
              <defs><ChartWash id={wash} from={0.24} /></defs>
              {events?.map((event,i)=>event&&<line key={i} x1={x(i)} x2={x(i)} y2={height} stroke="var(--ink-tertiary)" strokeDasharray="3 4"/>)}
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
