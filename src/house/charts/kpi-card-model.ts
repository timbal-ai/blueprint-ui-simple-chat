import { hasValue } from "@/house/figures/trend-math";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import type { TimePoint } from "./time-chart";

export interface Metric {
  points: readonly TimePoint[];
  format: (value: number) => string;
  higherIsBetter?: boolean;
}

export function metricReading({ points, format, higherIsBetter = true }: Metric, at: number | null) {
  const values = points.map(point => point.value);
  const first = values.findIndex(hasValue);
  const last = values.reduce((index: number, value, i) => hasValue(value) ? i : index, -1);
  const index = at !== null && points[at] ? at : last;
  const value = values[index];
  const base = values[first];
  const ratio = hasValue(value) && base ? (value - base) / Math.abs(base) : null;
  const text = words.work.charts;
  return {
    values, index,
    figure: hasValue(value) ? format(value) : text.missing,
    caption: at === null && first !== last ? text.since(points[first].label) : points[index]?.label,
    change: ratio === null || !ratio ? null : {
      text: `${ratio > 0 ? "+" : "−"}${num(Math.abs(ratio) * 100, 1)}%`,
      up: ratio > 0, good: ratio > 0 === higherIsBetter,
    },
  };
}
