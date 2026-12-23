import { LOCALE } from "@/house/format";
import { words } from "@/house/locale";

const WEEKDAY = new Intl.DateTimeFormat(LOCALE, { weekday: "short" });
const DATE = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" });
const DATE_YEAR = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", year: "numeric" });
const say = words.chat;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const DAY = 24 * 60 * 60 * 1000;

/**
 * When a conversation started, as the chats list says it: how long ago while it
 * is recent ("now", "34 min", "3 h"), then "yesterday", the weekday inside
 * the week, and a short date ("Dec 13", with the year when it is not this one).
 */
export function historyAgo(created: Date, now: Date = new Date()): string {
  const minutes = Math.floor((now.getTime() - created.getTime()) / 60000);
  if (minutes < 1) return say.now;
  if (minutes < 60) return say.minutes(minutes);
  const days = Math.round((startOfDay(now) - startOfDay(created)) / DAY);
  if (days <= 0) return say.hours(Math.floor(minutes / 60));
  if (days === 1) return say.yesterday;
  if (days < 7) return WEEKDAY.format(created).replace(".", "");
  const format = created.getFullYear() === now.getFullYear() ? DATE : DATE_YEAR;
  return format.format(created).replace(/\./g, "");
}

/** A run's `created_at` as a date, or null when it has none or it does not parse. */
export function runDate(createdAt: string | undefined): Date | null {
  if (!createdAt) return null;
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? null : date;
}
