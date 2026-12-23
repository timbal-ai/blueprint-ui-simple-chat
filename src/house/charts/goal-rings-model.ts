import { chartColor } from "./chart-math";
import { positive, type Share } from "./share-model";
import { num, pct } from "@/house/format";
import { words } from "@/house/locale";

export interface Goal extends Share {
  target: number;
  format?: (value: number) => string;
}

/** Each goal carries equal weight; excess on one cannot make up a shortfall on another. */
export function goalProgress(goals: readonly Goal[]) {
  const rows = goals.map(({ label, value, target, format = num }, index) => {
    const ratio = positive(target) ? positive(value) / target : null;
    return {
      label, color: chartColor(index), progress: Math.min(1, ratio ?? 0),
      amount: `${format(positive(value))} / ${format(positive(target))}`,
      percent: ratio === null ? words.work.charts.missing : pct(ratio),
      valid: ratio !== null,
    };
  });
  const valid = rows.filter(row => row.valid);
  const average = valid.length ? pct(valid.reduce((sum, row) => sum + row.progress, 0) / valid.length) : words.work.charts.missing;
  return { rows, average };
}
