import { addDays, dayMonth, dayMonthYear } from "@/house/format";
import type { TrendValue } from "@/house/figures/trend-math";

/** The sample's today: the series run to it, and its last two days are not posted yet. */
const TODAY = "2026-12-21";
const DAYS = 30;
const NOT_POSTED = 2;

const first = addDays(TODAY, -(DAYS - 1));
const earlierFirst = addDays(first, -DAYS);
const isos = (from: string) => Array.from({ length: DAYS }, (_, index) => addDays(from, index));

export const CURRENT_DAYS = isos(first);
export const EARLIER_DAYS = isos(earlierFirst);
export const TICKS = CURRENT_DAYS.map(dayMonth);
export const CURRENT_LABEL = `${dayMonthYear(CURRENT_DAYS[0])} – ${dayMonthYear(CURRENT_DAYS.at(-1))}`;
export const EARLIER_LABEL = `${dayMonthYear(EARLIER_DAYS[0])} – ${dayMonthYear(EARLIER_DAYS.at(-1))}`;

/** A made-up daily series: a base, a weekly swing and a slow drift, the same every run. */
const series = (base: number, swing: number, drift: number, seed: number) =>
  Array.from({ length: DAYS }, (_, index) => {
    const week = Math.sin(((index + seed) / 7) * Math.PI * 2);
    const noise = Math.sin((index + 1) * (seed + 3.7)) * 0.35;
    return Math.max(0, Math.round(base + swing * (week + noise) + drift * index));
  });

/** The days the API has not posted yet are `null`: a gap, never a zero. */
const posted = (values: number[]): TrendValue[] => values.map((value, index) => (index >= DAYS - NOT_POSTED ? null : value));

export const SESSIONS = { current: posted(series(410, 70, 3.2, 1)), earlier: series(300, 60, 1.1, 4) };
export const ORDERS = { current: posted(series(38, 9, 0.25, 2)), earlier: series(34, 8, 0.1, 5) };
export const RETURNS = { current: posted(series(42, 6, -0.4, 3).map((value) => value / 1000)), earlier: series(55, 6, 0, 6).map((value) => value / 1000) };
export const BASKET = { current: posted(series(64, 5, 0.2, 7)) };
