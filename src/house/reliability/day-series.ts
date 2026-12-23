import { addDays, dayMonth, minutes, num } from "@/house/format";
import { words } from "@/house/locale";

export interface HealthDay { date: string; down: number; slow: number }
export interface LoadDay { date: string; rows: number; previous: number | null; unusual?: boolean }

export function history(days: readonly HealthDay[], end: string, count: number) {
  const byDate = new Map(days.map(day => [day.date, day]));
  const t = words.work.reliability.days;
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(end, index + 1 - count);
    const day = byDate.get(date);
    const detail = !day ? t.missing : [
      day.down && `${t.down} ${minutes(day.down)}`,
      day.slow && `${t.slow} ${minutes(day.slow)}`,
    ].filter(Boolean).join(" · ") || t.ok;
    return { date, reading: `${dayMonth(date)} · ${detail}`, rank: !day ? -1 : day.down ? 2 : day.slow ? 1 : 0 };
  });
}

export function volumes(days: readonly LoadDay[]) {
  const t = words.work.reliability.days;
  const max = days.reduce((peak, day) => Math.max(peak, day.rows, day.previous ?? 0), 1);
  return [...days].sort((a,b) => a.date.localeCompare(b.date)).map(day => ({
    date: day.date, rank: day.unusual ? 1 : 0,
    height: 100 * day.rows / max, prior: day.previous === null ? null : 100 * day.previous / max,
    reading: `${dayMonth(day.date)} · ${t.rows}: ${num(day.rows)} · ${t.prior}: ${num(day.previous)}${day.unusual ? ` · ${t.unusual}` : ""}`,
  }));
}
