import { useLayoutEffect, useRef, useState } from "react";

import { calendarDay, dayMonthYear, LOCALE } from "@/house/format";
import { dayOf, type Period } from "@/house/time/period";
import { monthStart, shiftMonth } from "./calendar-days";

export type DateRange = { from: Date; to: Date };
export type Draft = { from: string; to?: string };

export function asPeriod({ from, to }: DateRange): Period {
  return { from: dayOf(from), to: dayOf(to) };
}

export function pickDay(current: Draft, day: string): Draft {
  if (current.to) return { from: day };
  return day < current.from ? { from: day, to: current.from } : { from: current.from, to: day };
}

export function sameDays(a: Draft, b: Period) {
  return a.from === b.from && a.to === b.to;
}

const format = new Intl.DateTimeFormat(LOCALE, { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });

export function rangeLabel({ from, to }: Draft) {
  if (!to || from === to) return dayMonthYear(from);
  return format.formatRange(calendarDay(from), calendarDay(to)).replace(/\./g, "").replace(/\s*–\s*/g, " – ");
}

/** The right page follows a preset. Arrow movement only turns a page once the
 * target leaves the visible spread, retaining the other month for context. */
export function visibleEnd(last: string, target: string, paired: boolean) {
  const month = monthStart(target);
  if (!paired || month > last) return month;
  return month < shiftMonth(last, -1) ? shiftMonth(month, 1) : last;
}

export function useDatePages(initial: string) {
  const frame = useRef<HTMLDivElement>(null);
  const restore = useRef(false);
  const [paired, setPaired] = useState(false);
  const [cursor, setCursor] = useState(initial);
  const [anchor, setLast] = useState(() => monthStart(initial));
  const last = paired ? anchor : monthStart(cursor);
  const first = paired ? shiftMonth(last, -1) : last;

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setPaired(entry.contentRect.width >= 560));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!restore.current) return;
    restore.current = false;
    frame.current?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')?.focus();
  }, [cursor, last]);

  function move(day: string, focus = false) {
    restore.current = focus && cursor !== day;
    setCursor(day);
    setLast(visibleEnd(last, day, paired));
  }

  function show(day: string, page = monthStart(day)) {
    setLast(page);
    setCursor(day);
  }

  return { frame, cursor, first, last, paired, move, show };
}
