import { addDays, calendarDay, dayMonth } from "@/house/format";

/** Align the first observation to its weekday. Nulls are gaps, not quiet days. */
export function activityWeeks(start: string, values: readonly (number | null)[]) {
  const offset = (calendarDay(start).getUTCDay() + 6) % 7;
  const columns = values.length ? Math.ceil((offset + values.length) / 7) : 0;
  const cells = Array.from({ length: columns * 7 }, (_, i) => {
    const value = values[i - offset];
    return value !== null && Number.isFinite(value) && value >= 0 ? value : null;
  });
  const date = (i: number) => addDays(start, i - offset);
  const labels = Array.from({ length: columns }, (_, i) => dayMonth(date(i * 7)));
  return { labels, cells, date, total: cells.reduce<number>((sum, v) => sum + (v ?? 0), 0) };
}
