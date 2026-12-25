import { calendarDay, daysBetween, LOCALE } from "@/house/format";

/** "Dec": the number is under it already. Asked for alone: beside a day, Catalan writes "21 de des". */
export const monthWord = (date: string, locale = LOCALE) => new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(calendarDay(date)).replace(".", "");

export interface TimelineRow {
  id: string;
  label: string;
  /** One quiet line under the name: a trade, a room's size. */
  meta?: string;
}

export interface TimelineState {
  label: string;
  /** Solid is what happens now, soft what is agreed, outline what still waits, faint what is over. */
  look: "solid" | "soft" | "outline" | "faint";
  /** A colour of the theme; without one, the accent. */
  hue?: string;
}

export interface TimelineItem {
  id: string;
  row: string;
  /** Whole days, both counted. */
  start: string;
  end: string;
  label: string;
  meta?: string;
  state: string;
}

export interface PlacedItem<T extends TimelineItem = TimelineItem> {
  item: T;
  /** First column, from 0, and how many it takes of those on screen. */
  column: number;
  span: number;
  lane: number;
  /** Free days after it in its lane, which a label longer than its bar may use. */
  room: number;
  /** It goes on before, or after, the days on screen. */
  before: boolean;
  after: boolean;
}

/** The row's items that touch the window, cut to it, each in the first lane free on its days. */
export function placeItems<T extends TimelineItem>(items: readonly T[], from: string, days: number): PlacedItem<T>[] {
  const lanes: number[] = [];
  const placed = items
    .map((item) => ({ item, start: daysBetween(from, item.start), end: daysBetween(from, item.end) }))
    .filter(({ start, end }) => end >= start && end >= 0 && start < days)
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .map(({ item, start, end }) => {
      const column = Math.max(0, start);
      const last = Math.min(days - 1, end);
      const free = lanes.findIndex((busyUntil) => busyUntil < column);
      const lane = free < 0 ? lanes.length : free;
      lanes[lane] = last;
      return { item, column, span: last - column + 1, lane, room: 0, before: start < 0, after: end >= days };
    });
  for (const place of placed) {
    const end = place.column + place.span;
    const next = placed.filter((other) => other.lane === place.lane && other.column >= end).map((other) => other.column);
    place.room = Math.min(days, ...next) - end;
  }
  return placed;
}

/** Where `now` ("2026-12-21T09:00", the business's own clock) falls, as a share of the window; null outside it. */
export function nowShare(now: string | undefined, from: string, days: number): number | null {
  if (!now) return null;
  const [hours = 0, minutes = 0] = (now.slice(11, 16) || "00:00").split(":").map(Number);
  const share = (daysBetween(from, now) + (hours + minutes / 60) / 24) / days;
  return share >= 0 && share < 1 ? share : null;
}
