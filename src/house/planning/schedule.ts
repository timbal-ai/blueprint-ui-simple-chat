import { addDays, calendarDay } from "@/house/format";

export interface WorkClock {
  person?: string;
  label: string;
  zone: string;
  /** Local minutes since midnight, end exclusive. Overnight shifts may end before they start. */
  from: number;
  to: number;
  /** Sunday = 0. For overnight shifts these are the start days. */
  weekdays?: readonly number[];
}

/** Work forward from instants. A wall time on its own can be missing or ambiguous. */
export function localClock(zone: string) {
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "shortOffset",
  });
  return (ms: number) => {
    const parts = Object.fromEntries(format.formatToParts(ms).map((part) => [part.type, part.value]));
    const { year, month, day, hour, minute, timeZoneName } = parts;
    return {
      date: `${year}-${month}-${day}`,
      time: `${hour}:${minute}`,
      offset: timeZoneName,
      minute: Number(hour) * 60 + Number(minute),
    };
  };
}

function onShift(city: WorkClock, local: ReturnType<ReturnType<typeof localClock>>) {
  const overnight = city.to < city.from;
  const afterMidnight = overnight && local.minute < city.to;
  const weekday = calendarDay(local.date).getUTCDay();
  if (city.weekdays && !city.weekdays.includes(afterMidnight ? (weekday + 6) % 7 : weekday)) return false;
  return afterMidnight || (local.minute >= city.from && (overnight || local.minute < city.to));
}

const minute = 60_000;

/** Test the whole hour, including half-hour offsets and clock jumps inside the interval. */
export function overlapDay(date: string, cities: readonly WorkClock[]) {
  const clocks = cities.map((city) => localClock(city.zone));
  return Array.from({ length: 24 }, (_, hour) => {
    const start = Date.parse(`${date}T00:00:00Z`) + hour * 60 * minute;
    const locals = clocks.map((clock, i) => {
      const first = clock(start);
      let working = onShift(cities[i], first);
      for (let m = 1; working && m < 60; m++) working = onShift(cities[i], clock(start + m * minute));
      return { ...first, working };
    });
    return {
      start: new Date(start).toISOString(),
      locals,
      shared: locals.length > 0 && locals.every((local) => local.working),
    };
  });
}

export interface Interview {
  role?: string;
  break?: boolean;
  available?: { start: string; end: string };
  id: string;
  label: string;
  interviewer: string;
  zone: string;
  /** Positive whole minutes. All timestamps are ISO instants with offset. */
  duration: number;
  busy: readonly { start: string; end: string }[];
}

export function schedule(start: string, sessions: readonly Interview[]) {
  let cursor = Date.parse(start);
  return sessions.map((session) => {
    const begin = cursor;
    cursor += session.duration * minute;
    const clock = localClock(session.zone);
    const outside =
      session.available && (Date.parse(session.available.start) > begin || Date.parse(session.available.end) < cursor);
    const conflict =
      !session.break &&
      (outside ||
        session.busy.some(
          (range) =>
            Date.parse(range.start) < cursor &&
            Date.parse(range.end) > begin &&
            Date.parse(range.end) > Date.parse(range.start),
        ));
    return {
      session,
      start: new Date(begin).toISOString(),
      end: new Date(cursor).toISOString(),
      from: clock(begin),
      to: clock(cursor),
      conflict,
    };
  });
}

export function monday(day: string) {
  return addDays(day, -((calendarDay(day).getUTCDay() + 6) % 7));
}

/** Minute offsets on one local workday. Merge busy intervals before taking their complement. */
export function commonWindows(
  start: number,
  end: number,
  busy: readonly { from: number; to: number }[],
  minimum: number,
) {
  const result: { from: number; to: number }[] = [];
  let cursor = start;
  for (const b of [...busy].sort((a, b) => a.from - b.from)) {
    if (b.to <= cursor || b.to <= b.from || b.from >= end) continue;
    if (b.from - cursor >= minimum) result.push({ from: cursor, to: b.from });
    cursor = Math.max(cursor, b.to);
  }
  if (end - cursor >= minimum) result.push({ from: cursor, to: end });
  return result;
}
