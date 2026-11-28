import { LOCALE } from "@/lib/format";

/** 0 is Sunday, 1 is Monday. The week starts on Monday unless a piece is told otherwise. */
export type WeekStart = 0 | 1;

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Same day of the month, clamped to the target month's last day (31 Jan + 1 month is 28 Feb). */
export function addMonths(date: Date, months: number) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  target.setHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
  return target;
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function startOfWeek(date: Date, weekStart: WeekStart = 1) {
  const day = startOfDay(date);
  return addDays(day, -((day.getDay() - weekStart + 7) % 7));
}

export function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** The seven days of the week that starts on `start`. */
export function weekDays(start: Date) {
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

/** The whole weeks a month view shows: from the week of the 1st to the week of the last day. */
export function monthWeeks(month: Date, weekStart: WeekStart = 1) {
  const first = startOfWeek(startOfMonth(month), weekStart);
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const weeks: Date[][] = [];
  for (let start = first; start <= last; start = addDays(start, 7)) weeks.push(weekDays(start));
  return weeks;
}

/** Minutes since midnight. */
export function minutesOfDay(date: Date) {
  return date.getHours() * 60 + date.getMinutes();
}

const dayFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", year: "numeric" });
const shortDayFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" });
const timeFormat = new Intl.DateTimeFormat(LOCALE, { hour: "numeric", minute: "2-digit" });
const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric" });
const weekdayFormat = new Intl.DateTimeFormat(LOCALE, { weekday: "short" });
const longDayFormat = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" });
const relativeFormat = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });

/** "28 Nov 2026". */
export const formatDate = (date: Date) => dayFormat.format(date);
/** "Nov 23 – 29, 2026": a span of days, with the parts they share said once. */
export const formatDateRange = (start: Date, end: Date) => dayFormat.formatRange(start, end);
/** "28 Nov": a date whose year is obvious from where it sits. */
export const formatShortDate = (date: Date) => shortDayFormat.format(date);
/** "2:30 PM". */
export const formatTime = (date: Date) => timeFormat.format(date);
/** "November 2026". */
export const formatMonth = (date: Date) => monthFormat.format(date);
/** "Sat". */
export const formatWeekday = (date: Date) => weekdayFormat.format(date);
/** "Saturday, November 28": the accessible name of a day. */
export const formatLongDay = (date: Date) => longDayFormat.format(date);

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["minute", 60_000],
  ["hour", 3_600_000],
  ["day", 86_400_000],
  ["week", 604_800_000],
];

/** "5 minutes ago", "yesterday", "in 2 days"; a plain date once it is more than four weeks away. */
export function formatRelative(date: Date, now = new Date()) {
  const diff = date.getTime() - now.getTime();
  const size = Math.abs(diff);
  if (size < 60_000) return "just now";
  if (size > 4 * 604_800_000) return formatDate(date);
  const [unit, ms] = [...STEPS].reverse().find(([, step]) => size >= step) ?? STEPS[0];
  return relativeFormat.format(Math.round(diff / ms), unit);
}
