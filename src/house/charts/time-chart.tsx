import { useId, useState, type ReactNode } from "react";

import { changeOf, hasValue, type TrendValue } from "@/house/figures/trend-math";
import { num } from "@/house/format";
import { words } from "@/house/locale";

import { ChartCard, ChartKey, type ChartKeyItem } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { bandPath, chartScale, linePaths } from "./chart-math";
import { Plot } from "./plot";

export interface TimePoint {
  label: string;
  value: TrendValue;
  /** The range around an estimate. */
  low?: number;
  high?: number;
}

export interface TimeEvent {
  /** The index of its point. */
  at: number;
  label: string;
}

export interface TimeChartProps {
  title: string;
  note?: ReactNode;
  points: readonly TimePoint[];
  format: (value: number) => string;
  formatAxis?: (value: number) => string;
  /** From this point on the values are an estimate: a dashed line inside its range. */
  forecastFrom?: number;
  /** The same points one period earlier. */
  previous?: readonly TrendValue[];
  /** What happened, on the day it happened. */
  events?: readonly TimeEvent[];
  /** `step` for a value that holds until it changes, like a price. */
  shape?: "smooth" | "step";
  /** Whether a rise is good news (default true). */
  higherIsBetter?: boolean;
  /** Start the scale at zero (default false: a line shows movement). */
  zero?: boolean;
  actions?: ReactNode;
  renderFigure?: (value: number) => ReactNode;
  tickSpacing?: number;
  height?: number;
}

/** One value over time: what it is now, how it moved, what is expected and what happened on the way. */
export function TimeChart({ title, note, points, format, formatAxis = format, forecastFrom, previous, events = [], shape = "smooth", higherIsBetter = true, zero = false, actions, height, renderFigure, tickSpacing }: TimeChartProps) {
  const text = words.work.charts;
  const wash = useId();
  const [at, setAt] = useState<number | null>(null);
  const start = forecastFrom ?? points.length;
  const values = points.map((point) => point.value);
  const actual = values.map((value, index) => (index < start ? value : null));
  // The estimate leaves from the last real value, so the line has no hole.
  const estimate = values.map((value, index) => (index >= start - 1 && forecastFrom !== undefined ? value : null));
  const scale = chartScale([...values, ...(previous ?? []), ...points.flatMap((point) => [point.low ?? null, point.high ?? null])], { zero });
  const now = actual.reduce<number>((found, value, index) => (hasValue(value) ? index : found), -1);
  const reading = at ?? now;
  const value = values[reading];
  const base = previous ? previous[reading] : at === null ? actual.find(hasValue) : undefined;
  const ratio = changeOf(value, base);
  const event = events.find((entry) => entry.at === at);
  const expected = reading >= start;
  const caption = at !== null ? [points[at]?.label, event?.label ?? (expected ? text.forecast : null)].filter(Boolean).join(" · ") : previous ? text.previous : points[0] ? text.since(points[0].label) : null;
  const legend: ChartKeyItem[] = [];
  if (previous || forecastFrom !== undefined) legend.push({ label: text.actual, color: "var(--chart-1)" });
  if (forecastFrom !== undefined) legend.push({ label: text.forecast, color: "var(--chart-1)", mark: "dash" });
  if (previous) legend.push({ label: text.previous, color: "var(--chart-earlier)", mark: "dash" });
  const read = (index: number) => {
    const point = points[index];
    if (!point) return "";
    const range = hasValue(point.low) && hasValue(point.high) ? text.range(format(point.low), format(point.high)) : null;
    return [`${point.label}: ${hasValue(point.value) ? format(point.value) : text.missing}`, index >= start ? text.forecast : null, range, events.find((entry) => entry.at === index)?.label].filter(Boolean).join(", ");
  };

  return (
    <ChartCard
      title={title}
      note={note}
      figure={hasValue(value) ? (renderFigure ?? format)(value) : text.missing}
      change={ratio === null ? null : { text: `${ratio < 0 ? "−" : "+"}${num(Math.abs(ratio) * 100, 1)}%`, up: ratio >= 0, good: ratio === 0 || ratio > 0 === higherIsBetter }}
      caption={caption}
      actions={actions}
      legend={legend.length ? <ChartKey items={legend} /> : undefined}
    >
      <Plot label={title} labels={points.map((point) => point.label)} scale={scale} format={formatAxis} read={read} at={at} onAt={setAt} height={height} tickSpacing={tickSpacing}>
        {({ x, y, height: floor, at: active }) => {
          const lines = linePaths(actual, x, y, shape);
          const ranged = points.flatMap((point, index) => {
            if (index === start - 1 && hasValue(point.value)) return [{ x: x(index), low: y(point.value), high: y(point.value) }];
            return index >= start && hasValue(point.low) && hasValue(point.high) ? [{ x: x(index), low: y(point.low), high: y(point.high) }] : [];
          });
          return (
            <>
              <defs>
                <ChartWash id={wash} />
              </defs>
              <g className="chart-wipe" fill="none" strokeLinecap="round" strokeLinejoin="round">
                {ranged.length > 1 ? <path d={bandPath(ranged.map((point) => ({ x: point.x, y: point.high })), ranged.map((point) => ({ x: point.x, y: point.low })))} fill="var(--chart-1)" opacity={0.1} /> : null}
                {lines.map((line, index) => {
                  const from = line.match(/^M(-?[\d.]+)/)?.[1];
                  const run = line.includes("C") || line.includes("H") ? line : null;
                  return run ? <path key={index} d={`${line}V${floor}H${from}Z`} fill={`url(#${wash})`} /> : null;
                })}
                {previous ? linePaths(previous, x, y, shape).map((line, index) => <path key={index} d={line} stroke="var(--chart-earlier)" strokeWidth={1.5} strokeDasharray="3 4" />) : null}
                {lines.map((line, index) => <path key={index} d={line} stroke="var(--chart-1)" strokeWidth={2} />)}
                {linePaths(estimate, x, y, shape).map((line, index) => <path key={index} d={line} stroke="var(--chart-1)" strokeWidth={2} strokeDasharray="1 5" />)}
              </g>
              {events.map((entry) => {
                const mark = values[entry.at];
                return hasValue(mark) ? <circle key={`${entry.at}-${entry.label}`} cx={x(entry.at)} cy={y(mark)} r={4} fill="var(--card)" stroke="var(--ink)" strokeWidth={1.5} /> : null;
              })}
              {active === null && now >= 0 && hasValue(values[now]) ? <circle cx={x(now)} cy={y(values[now])} r={4} fill="var(--card)" stroke="var(--chart-1)" strokeWidth={2} /> : null}
              {active !== null && hasValue(values[active]) ? <circle cx={x(active)} cy={y(values[active])} r={5} fill="var(--chart-1)" stroke="var(--card)" strokeWidth={2} /> : null}
            </>
          );
        }}
      </Plot>
    </ChartCard>
  );
}
