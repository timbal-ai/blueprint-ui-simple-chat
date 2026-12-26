import { addDays, calendarDay, daysBetween, LOCALE } from "@/house/format";
import { words } from "@/house/locale";

/**
 * A stretch of calendar days, as a report reads it: ISO days, both ends
 * included. A preset is a period worked out from today and from the last day
 * there is data for, so "Last 7 days" ends on the last closed day, not on a
 * day the data does not have yet.
 */
export interface Period {
  from: string;
  to: string;
}

export interface PeriodPreset {
  id: string;
  label: string;
  range: (today: string, last: string) => Period;
}

/** What the data can be asked about: its first and last day. */
export interface PeriodBounds {
  min: string;
  max: string;
}

const formats = new Map<string, { dayMonth: Intl.DateTimeFormat; dayMonthYear: Intl.DateTimeFormat }>();
const formatsOf = (locale: string) => {
  let found = formats.get(locale);
  if (!found) {
    found = {
      dayMonth: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }),
      dayMonthYear: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
    };
    formats.set(locale, found);
  }
  return found;
};
const plain = (text: string) => text.replace(/\./g, "");

/** The days a period spans, both ends counted. */
export const lengthOf = (period: Period) => daysBetween(period.from, period.to) + 1;

const monday = (day: string) => addDays(day, -((calendarDay(day).getUTCDay() + 6) % 7));
const firstOfMonth = (day: string) => `${day.slice(0, 7)}-01`;

/** The whole week and the whole month a day is in, the days to come included: what a due date is looked up by. */
export const weekOf = (day: string): Period => ({ from: monday(day), to: addDays(monday(day), 6) });
export const monthOf = (day: string): Period => ({ from: firstOfMonth(day), to: addDays(firstOfMonth(addDays(firstOfMonth(day), 32)), -1) });

/** The presets a report can offer, in the order the picker lists them. Only those inside the data's bounds are shown. */
export const PERIOD_PRESETS: PeriodPreset[] = [
  { id: "today", label: words.period.today, range: (today) => ({ from: today, to: today }) },
  { id: "yesterday", label: words.period.yesterday, range: (today) => ({ from: addDays(today, -1), to: addDays(today, -1) }) },
  { id: "7d", label: words.period.last7, range: (_, last) => ({ from: addDays(last, -6), to: last }) },
  { id: "week", label: words.period.thisWeek, range: (today, last) => ({ from: monday(today), to: last }) },
  { id: "last-week", label: words.period.lastWeek, range: (today) => ({ from: addDays(monday(today), -7), to: addDays(monday(today), -1) }) },
  { id: "30d", label: words.period.last30, range: (_, last) => ({ from: addDays(last, -29), to: last }) },
  { id: "month", label: words.period.thisMonth, range: (today, last) => ({ from: firstOfMonth(today), to: last }) },
  { id: "last-month", label: words.period.lastMonth, range: (today) => ({ from: firstOfMonth(addDays(firstOfMonth(today), -1)), to: addDays(firstOfMonth(today), -1) }) },
];

const inside = (period: Period, bounds: PeriodBounds) => period.from <= period.to && period.from >= bounds.min && period.to <= bounds.max;

/** The presets whose whole period the data covers. A preset the data cannot answer is not offered. */
export function presetsWithin(presets: PeriodPreset[], today: string, bounds: PeriodBounds): PeriodPreset[] {
  return presets.filter((preset) => inside(preset.range(today, bounds.max), bounds));
}

/** The period just before, of the same length: what a report compares against. */
export function previousPeriod(period: Period): Period {
  const length = lengthOf(period);
  return { from: addDays(period.from, -length), to: addDays(period.from, -1) };
}

/** Whether the data reaches back far enough to compare `period` with the one before it. */
export function canCompare(period: Period, bounds: PeriodBounds): boolean {
  return previousPeriod(period).from >= bounds.min;
}

/** "Dec 14", "Dec 14 – 20", "Nov 28 – Dec 4", with the year only when it is not this one; in the config's language unless `locale` says another. */
export function formatPeriod(period: Period, today: string, locale = LOCALE): string {
  const sameYear = period.from.slice(0, 4) === today.slice(0, 4) && period.to.slice(0, 4) === today.slice(0, 4);
  const { dayMonth, dayMonthYear } = formatsOf(locale);
  const format = sameYear ? dayMonth : dayMonthYear;
  const end = plain(format.format(calendarDay(period.to)));
  if (period.from === period.to) return end;
  if (period.from.slice(0, 7) === period.to.slice(0, 7)) {
    // One month: the language says where the month goes ("Dec 14 – 20", "14–20 dic").
    return plain(format.formatRange(calendarDay(period.from), calendarDay(period.to)));
  }
  return `${plain(format.format(calendarDay(period.from)))} – ${end}`;
}

/**
 * How a period is written in the address: a preset's id keeps a link relative
 * ("this month" stays this month tomorrow), any other range is its two days.
 */
export function periodToParam(period: Period, presets: PeriodPreset[], today: string, last: string): string {
  return presetOf(period, presets, today, last)?.id ?? `${period.from}..${period.to}`;
}

/** The period an address names, inside the data's bounds; `null` when it names none the data has. */
export function periodFromParam(param: string, presets: PeriodPreset[], today: string, bounds: PeriodBounds): Period | null {
  const preset = presets.find((item) => item.id === param);
  const days = /^(\d{4}-\d{2}-\d{2})\.\.(\d{4}-\d{2}-\d{2})$/.exec(param);
  const range = preset ? preset.range(today, bounds.max) : days ? { from: days[1], to: days[2] } : null;
  return range && inside(range, bounds) ? range : null;
}

/** The preset a period is, if it is one. */
export function presetOf(period: Period, presets: PeriodPreset[], today: string, last: string): PeriodPreset | undefined {
  return presets.find((item) => {
    const range = item.range(today, last);
    return range.from === period.from && range.to === period.to;
  });
}

/** A calendar day as the local midnight a date picker works in, and back. */
export const dateOf = (day: string) => new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10)));
export const dayOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
