import type { ChartCardProps } from "./chart-card";
import { chartColor, wholeShares } from "./chart-math";
import { pct } from "@/house/format";

export interface Share {
  label: string;
  value: number;
}

export interface ShareProps extends Pick<ChartCardProps, "title" | "note" | "actions" | "className"> {
  items: readonly Share[];
  format: (value: number) => string;
}

export const positive = (n: number) => Number.isFinite(n) && n > 0 ? n : 0;

/** Angles use raw fractions; only the waffle and its key count whole cells. */
export function shares(items: readonly Share[], format: ShareProps["format"]) {
  const values = items.map(item => positive(item.value));
  const total = values.reduce((sum, n) => sum + n, 0);
  const counts = wholeShares(values);
  let start = 0;
  const rows = values.map((value, index) => {
    const fraction = total ? value / total : 0;
    const cells = counts[index]!;
    const row = { label: items[index]!.label, amount: format(value), color: chartColor(index), start, fraction, cells, percent: pct(fraction) };
    start += fraction;
    return row;
  });
  return { rows, total };
}
