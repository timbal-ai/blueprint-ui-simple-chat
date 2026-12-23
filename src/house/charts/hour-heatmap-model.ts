import { num } from "@/house/format";

export function hourlyTotals(rows: readonly (readonly (number | null)[])[]) {
  const days = Array<number>(7).fill(0);
  const hours = Array<number>(24).fill(0);
  let peak = -1;
  let max = 0;
  const cells = Array.from({ length: 168 }, (_, i) => {
    const day = i % 7;
    const hour = Math.floor(i / 7);
    const value = rows[day]?.[hour];
    if (value == null || !Number.isFinite(value) || value < 0) return null;
    days[day] += value;
    hours[hour] += value;
    if (value > max) {
      max = value;
      peak = i;
    }
    return value;
  });
  const labels = hours.map((_, i) => `${num(i).padStart(2, "0")}:00`);
  return { cells, days, hours, peak, labels };
}
