import { config } from "@/app/config";
import { words as configured, type Words } from "@/house/locale";

/**
 * How the product writes a number, an amount, a date and a time: in the
 * config's language, currency and time zone. Every function takes what an API
 * sends (numbers that may be null or strings, ISO dates) and answers "—" when
 * there is nothing to write.
 *
 * `formatFor` builds the same set for another language, currency or clock
 * (the tests read both languages through it); the named exports are the
 * config's.
 */

type Numeric = number | string | null | undefined;
const value = (n: Numeric) => (n == null || n === "" || Number.isNaN(Number(n)) ? null : Number(n));
const NONE = "—";

/** A calendar day is a date, not an instant: read at noon UTC it is the same day everywhere. */
export const calendarDay = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`);
/** Short month names carry a dot in some languages ("dic."): a table reads better without it. */
const plain = (text: string) => text.replace(/\./g, "");

export interface FormatSettings {
  words: Words;
  currency: string;
  /** The clock times and "today" are read on; the system's when left out. */
  timeZone?: string;
}

export function formatFor({ words, currency, timeZone }: FormatSettings) {
  const locale = words.intl;
  // Spanish leaves 4 digits unparted ("3331 €" over "11.112 €"); in a column of figures the thousands line up, so they are always parted.
  const useGrouping = true;
  const numbers = new Map<number, Intl.NumberFormat>();
  const numberFormat = (digits: number) => {
    let format = numbers.get(digits);
    if (!format) numbers.set(digits, (format = new Intl.NumberFormat(locale, { maximumFractionDigits: digits, useGrouping })));
    return format;
  };
  const MONEY = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0, useGrouping });
  const MONEY_CENTS = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping });
  const COMPACT = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const PERCENT = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  const PERCENT_MOVED = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" });
  // Where the language puts the currency's sign: before the figure ("$76K") or after it, with no space in a short amount ("76 k€").
  const parts = MONEY.formatToParts(1);
  const sign = parts.find((part) => part.type === "currency")?.value ?? currency;
  const signFirst = parts.findIndex((part) => part.type === "currency") < parts.findIndex((part) => part.type === "integer");
  const { thousand, million, billion, gap } = words.money;

  const UTC_DAY = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
  const DAY = UTC_DAY({ weekday: "short", day: "numeric", month: "short" });
  const DAY_MONTH = UTC_DAY({ day: "numeric", month: "short" });
  const DAY_MONTH_YEAR = UTC_DAY({ day: "numeric", month: "short", year: "numeric" });
  const LONG_DAY = UTC_DAY({ weekday: "long", day: "numeric", month: "long" });
  const MONTH = UTC_DAY({ month: "long", year: "numeric" });
  const WEEKDAY = UTC_DAY({ weekday: "short" });
  const TIME = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone });
  const DATE_TIME = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone });
  const RELATIVE = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });

  /** "1,380"; `digits` keeps up to that many decimals: `num(6.14, 1)` → "6.1". */
  const num = (n: Numeric, digits = 0) => (value(n) === null ? NONE : numberFormat(digits).format(value(n)!));
  /** "$1,240": whole units. `cents` keeps two decimals, for a column of exact amounts. */
  const money = (n: Numeric, cents = false) => (value(n) === null ? NONE : (cents ? MONEY_CENTS : MONEY).format(value(n)!));
  /**
   * An amount at the size a figure needs: "$1.04M", "$76K", "$4,350" ("1,04 M€",
   * "76 k€", "4.350 €" in Spanish). Thousands carry no decimals, millions up to
   * two; under ten thousand it is the full amount.
   */
  const moneyShort = (n: Numeric) => {
    const amount = value(n);
    if (amount === null) return NONE;
    const size = Math.abs(amount);
    if (size < 10_000) return MONEY.format(amount);
    // A thousand thousands is a million: 999,600 is "$1M", not "$1,000K".
    const tier = size >= 999_500_000 ? { by: 1e9, unit: billion, digits: 2 } : size >= 999_500 ? { by: 1e6, unit: million, digits: 2 } : { by: 1e3, unit: thousand, digits: 0 };
    const figure = `${numberFormat(tier.digits).format(size / tier.by)}${gap}${tier.unit}`;
    const minus = amount < 0 ? "-" : "";
    return signFirst ? `${minus}${sign}${figure}` : `${minus}${figure}${sign}`;
  };
  /** "12K", "1.4M". */
  const compact = (n: Numeric) => (value(n) === null ? NONE : COMPACT.format(value(n)!));
  /** "63%" from 0.63: a share is sent as 0–1. */
  const pct = (share: Numeric) => (value(share) === null ? NONE : PERCENT.format(value(share)!));
  /** "+12%" / "−3%" from a share that moved (0.12, −0.03), with a real minus sign. */
  const pctMoved = (share: Numeric) => (value(share) === null ? NONE : PERCENT_MOVED.format(value(share)!).replace("-", "−"));
  /** "+12.4%" / "−3.1%", with a real minus sign so a column of changes lines up. */
  const signed = (n: Numeric, suffix = "", digits = 1) => {
    const amount = value(n);
    if (amount === null) return NONE;
    const mark = amount > 0 ? "+" : amount < 0 ? "−" : "";
    return `${mark}${numberFormat(digits).format(Math.abs(amount))}${suffix}`;
  };

  /** "2026-12-21" → "Mon, Dec 21" */
  const day = (iso?: string | null) => (iso ? plain(DAY.format(calendarDay(iso))) : NONE);
  /** "2026-12-21" → "Dec 21" */
  const dayMonth = (iso?: string | null) => (iso ? plain(DAY_MONTH.format(calendarDay(iso))) : NONE);
  /** "2026-12-21" → "Dec 21, 2026" */
  const dayMonthYear = (iso?: string | null) => (iso ? plain(DAY_MONTH_YEAR.format(calendarDay(iso))) : NONE);
  /** "2026-12-21" → "Monday, December 21" */
  const longDay = (iso?: string | null) => (iso ? LONG_DAY.format(calendarDay(iso)) : NONE);
  /** "2026-12" → "December 2026" */
  const monthName = (iso?: string | null) => (iso ? MONTH.format(calendarDay(`${iso.slice(0, 7)}-01`)) : NONE);
  /** "2026-12-21" → "Mon" */
  const weekday = (iso?: string | null) => (iso ? plain(WEEKDAY.format(calendarDay(iso))) : NONE);
  /** An instant → "4:04 PM" ("16:04" in Spanish), on the config's clock. */
  const time = (iso?: string | null) => (iso ? TIME.format(new Date(iso)) : NONE);
  /** An instant → "Dec 18 at 4:04 PM", on the config's clock. */
  const dateTime = (iso?: string | null) => (iso ? plain(DATE_TIME.format(new Date(iso))) : NONE);

  /** An instant → "now", "12 min ago", "3 hr ago", "2 days ago". */
  const ago = (iso?: string | null, now = Date.now()): string => {
    if (!iso) return NONE;
    const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
    if (seconds < 45) return words.time.now;
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return plain(RELATIVE.format(-minutes, "minute"));
    const hours = Math.round(minutes / 60);
    if (hours < 24) return plain(RELATIVE.format(-hours, "hour"));
    return plain(RELATIVE.format(-Math.round(hours / 24), "day"));
  };

  /** Today on the config's clock, "2026-12-21". */
  const today = (now = new Date()): string => new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);

  const otherYear = (iso: string, now: string) => iso.slice(0, 4) !== now.slice(0, 4);
  /** A day that may fall in another year (a due date, an expiry): "Mon, Dec 21" this year, "Jan 23, 2027" on any other. */
  const dayThisYear = (iso?: string | null, now = today()) => (iso && otherYear(iso, now) ? dayMonthYear(iso) : day(iso));
  /** The same for a column, with no weekday: "Dec 21" this year, "Jan 23, 2027" on any other. */
  const shortDate = (iso?: string | null, now = today()) => (iso && otherYear(iso, now) ? dayMonthYear(iso) : dayMonth(iso));

  /** "Good morning" before 12:00, "Good afternoon" until 18:00 (the language's own hours), on the config's clock. */
  const greeting = (now = new Date()): string => {
    const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone }).format(now));
    const { morning, afternoon, evening } = words.time.greeting;
    return hour < morning.until ? morning.text : hour < afternoon.until ? afternoon.text : evening;
  };

  /** Sorts two labels the way the language reads them, numbers by value: "Unit 2" before "Unit 10". */
  const collate = (a: string, b: string) => a.localeCompare(b, locale, { numeric: true });

  return { locale, num, money, moneyShort, compact, pct, pctMoved, signed, day, dayMonth, dayMonthYear, dayThisYear, shortDate, longDay, monthName, weekday, time, dateTime, ago, today, greeting, collate };
}

/** Minutes → "45 min", "4 h", "4 h 9 min". */
export function minutes(total: Numeric): string {
  const m = value(total);
  if (m === null) return NONE;
  if (m < 60) return `${Math.round(m)} min`;
  const hours = Math.floor(m / 60);
  const rest = Math.round(m % 60);
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** Minutes as a wait read at a glance, in its largest unit: "40 min", "5 h", "6 d". */
export function stretch(total: Numeric): string {
  const m = value(total);
  if (m === null) return NONE;
  if (m < 60) return `${Math.round(m)} min`;
  return m < 1440 ? `${Math.floor(m / 60)} h` : `${Math.floor(m / 1440)} d`;
}

/** Milliseconds as a running clock: "04:12", "1:04:12". */
export function clock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const two = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}

/** `2026-12-21` plus `n` days. */
export function addDays(iso: string, n: number): string {
  const date = calendarDay(iso);
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
}

/** Whole days from `from` to `to`, both calendar days. */
export function daysBetween(from: string, to: string): number {
  return Math.round((calendarDay(to).getTime() - calendarDay(from).getTime()) / 86_400_000);
}

const house = formatFor({ words: configured, currency: config.currency, timeZone: config.timeZone });

export const LOCALE = house.locale;
export const { num, money, moneyShort, compact, pct, pctMoved, signed, day, dayMonth, dayMonthYear, dayThisYear, shortDate, longDay, monthName, weekday, time, dateTime, ago, today, greeting, collate } = house;

/** Exact document amounts: add signed minor units, format only at the edge.
 * Unlike `money(n, true)`, honour the currency's own zero, two or three decimals. */
export function minorCurrency(currency = config.currency, locale = LOCALE) {
  const formatter = new Intl.NumberFormat(locale, { style: "currency", currency, useGrouping: true });
  const { maximumFractionDigits = 0, currency: code } = formatter.resolvedOptions();
  const unit = 10 ** maximumFractionDigits;
  const symbol = formatter.formatToParts(0).find((part) => part.type === "currency")?.value;
  const format = (minor: number, showCode = false) => {
    if (!Number.isSafeInteger(minor)) return NONE;
    const amount = formatter.format(minor / unit);
    return showCode && code && symbol !== code ? `${amount}\u00a0${code}` : amount;
  };
  return { unit, format };
}
