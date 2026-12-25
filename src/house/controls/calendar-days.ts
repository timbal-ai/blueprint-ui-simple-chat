import { addDays, calendarDay, LOCALE, weekday } from "@/house/format";
import type { PeriodBounds } from "@/house/time/period";

// Keep dates as calendar days. Only the picker's public API uses local midnights.
export const monthStart = (iso: string) => `${iso.slice(0, 7)}-01`;
export const clampDay = (iso: string, { min, max }: PeriodBounds) => iso < min ? min : iso > max ? max : iso;

/** Jan 31 → Feb 28/29, never March. */
export function shiftMonth(iso: string, step: number) {
  const date = calendarDay(iso);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + step + 1, 0));
  last.setUTCDate(Math.min(last.getUTCDate(), date.getUTCDate()));
  return last.toISOString().slice(0, 10);
}

const firstWeekday = LOCALE === "en-US" ? 0 : 1;
const column = (iso: string) => (calendarDay(iso).getUTCDay() + 7 - firstWeekday) % 7;
const full = new Intl.DateTimeFormat(LOCALE, { dateStyle: "full", timeZone: "UTC" });
const weekdayName = new Intl.DateTimeFormat(LOCALE, { weekday: "long", timeZone: "UTC" });
export const describeDay = (iso: string) => full.format(calendarDay(iso));
export const headings = Array.from({ length: 7 }, (_, i) => {
  const date = addDays("2023-01-01", i + firstWeekday);
  return { label: weekdayName.format(calendarDay(date)), short: weekday(date).slice(0, 2) };
});

/** Always reserve six weeks so moving a month doesn't move the buttons below. */
export function monthWeeks(iso: string) {
  const start = monthStart(iso);
  const offset = column(start);
  const end = shiftMonth(start, 1);
  return Array.from({ length: 6 }, (_, row) => headings.map((_, col) => {
    const day = addDays(start, row * 7 + col - offset);
    return day >= start && day < end ? day : null;
  }));
}

export function moveDay(iso: string, key: string, shift: boolean, bounds: PeriodBounds) {
  let target: string;
  switch (key) {
    case "ArrowLeft": target = addDays(iso, -1); break;
    case "ArrowRight": target = addDays(iso, 1); break;
    case "ArrowUp": target = addDays(iso, -7); break;
    case "ArrowDown": target = addDays(iso, 7); break;
    case "Home": target = addDays(iso, -column(iso)); break;
    case "End": target = addDays(iso, 6 - column(iso)); break;
    case "PageUp": target = shiftMonth(iso, shift ? -12 : -1); break;
    case "PageDown": target = shiftMonth(iso, shift ? 12 : 1); break;
    default: return null;
  }
  return clampDay(target, bounds);
}
