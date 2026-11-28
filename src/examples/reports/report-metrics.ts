import {
  formatCompact,
  formatInteger,
  formatPercent,
  formatSeconds,
  formatSecondsTick,
  formatSigned,
  formatUsd,
} from "@/lib/format";
import type { MetricKey, Point, Totals } from "@/examples/reports/reports-data";

type NumericPointKey = { [K in keyof Point]: Point[K] extends number ? K : never }[keyof Point];

export interface MetricMeta {
  /** The segment's label. */
  label: string;
  /** How the number is computed. Shown behind the info tooltip, not on the screen. */
  hint: string;
  format: (value: number) => string;
  /** Shorter form for axis ticks. */
  axis: (value: number) => string;
  /** Totals compare in percent, rates in percentage points. */
  change: "percent" | "points";
  /** Amounts (runs, time, money) are read from zero; a rate near 100% on a zero baseline would be a flat line. */
  baseline: "zero" | "fit";
  /** The highest value the metric can take; the axis never runs past it. */
  ceiling?: number;
  current: NumericPointKey;
  previous: NumericPointKey;
}

export const METRIC_KEYS: MetricKey[] = ["runs", "success", "p95", "cost"];

export const METRICS: Record<MetricKey, MetricMeta> = {
  runs: {
    label: "Runs",
    hint: "Agent runs started in the period.",
    format: formatInteger,
    axis: formatCompact,
    change: "percent",
    baseline: "zero",
    current: "runs",
    previous: "previousRuns",
  },
  success: {
    label: "Success",
    hint: "Share of runs that finished without an error.",
    format: (value) => formatPercent(value),
    axis: (value) => `${value}%`,
    change: "points",
    baseline: "fit",
    ceiling: 100,
    current: "success",
    previous: "previousSuccess",
  },
  p95: {
    label: "p95",
    hint: "95% of runs finished within this time, weighted by run volume.",
    format: formatSeconds,
    axis: formatSecondsTick,
    change: "percent",
    baseline: "zero",
    current: "p95",
    previous: "previousP95",
  },
  cost: {
    label: "Cost",
    hint: "Model spend for every run in the period.",
    format: (value) => formatUsd(value),
    axis: (value) => `$${formatCompact(value)}`,
    change: "percent",
    baseline: "zero",
    current: "cost",
    previous: "previousCost",
  },
};

/**
 * This period against the one before it, as text ("+12.4%", "−0.3 pt"); null
 * when there is nothing to compare with. Stated, not judged: whether a change
 * is good is the reader's call, so it carries no colour.
 */
export function metricChange(key: MetricKey, totals: Totals, previous: Totals): string | null {
  const meta = METRICS[key];
  const before = previous[key];
  if (!before) return null;

  const value = meta.change === "points" ? totals[key] - before : ((totals[key] - before) / before) * 100;
  // A change that rounds to nothing reads "0.0%", not "+0.0%" or "−0.0%".
  return formatSigned(Math.abs(value) < 0.05 ? 0 : value, meta.change === "points" ? " pt" : "%");
}
