import { hasValue, type TrendValue } from "@/house/figures/trend-math";

export interface BarSeries {
  label: string;
  values: readonly TrendValue[];
  previous?: readonly TrendValue[];
}

export function barGeometry(step: number, count: number, index: number) {
  const group = Math.min(48 * count, step * 0.76);
  const slot = group / Math.max(1, count);
  return { offset: (index + 0.5) * slot - group / 2, width: slot - Math.min(4, slot * 0.14) };
}

export function lastColumn(labels: readonly string[], series: readonly BarSeries[]) {
  return labels.reduce((last, _, index) => series.some((item) => hasValue(item.values[index])) ? index : last, -1);
}
