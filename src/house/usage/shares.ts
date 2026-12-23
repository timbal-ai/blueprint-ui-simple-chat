import { collate } from "@/house/format";
import { ratio } from "./analysis";

export interface Expense {
  label: string;
  /** In minor units. */
  amount: number;
  requests: number;
  hits: number;
}

export function breakdown(rows: readonly Expense[]) {
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  return {
    total,
    rows: rows.map((row) => ({
      label: row.label,
      spend: row.amount,
      requests: row.requests,
      share: ratio(row.amount, total),
      cache: ratio(row.hits, row.requests),
      unit: ratio(row.amount, row.requests),
    })),
  };
}

export type ShareColumn = keyof ReturnType<typeof breakdown>["rows"][number];
export function orderRows(rows: ReturnType<typeof breakdown>["rows"], key: ShareColumn, descending: boolean) {
  return [...rows].sort((a, b) => {
    const left = a[key],
      right = b[key];
    if (left === null || right === null) return Number(left === null) - Number(right === null);
    return (descending ? -1 : 1) * (typeof left === "number" ? left - Number(right) : collate(left, String(right)));
  });
}

export interface DailyAmounts {
  date: string;
  /** Minor units by series id. Missing categories contribute zero. */
  amounts: Record<string, number>;
}

export function stackDays(days: readonly DailyAmounts[], ids: string[]) {
  const columns = days.map((day) => ids.reduce((sum, id) => sum + (day.amounts[id] ?? 0), 0));
  const totals = new Map(ids.map((id) => [id, days.reduce((sum, day) => sum + (day.amounts[id] ?? 0), 0)]));
  return { columns, totals, high: Math.max(1, ...columns), sum: columns.reduce((sum, n) => sum + n, 0) };
}
