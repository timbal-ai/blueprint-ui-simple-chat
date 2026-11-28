import { addDays, isSameDay, minutesOfDay, startOfDay } from "@/lib/dates";
import type { Tone } from "@/ui/tone";

export interface ScheduleEvent {
  id: string;
  start: Date;
  end: Date;
  title: string;
  /** Takes the whole day (or several): shown in the row above the hours. */
  allDay?: boolean;
  /** The event's colour, mapped by the page from its kind or state. */
  tone?: Tone;
}

export interface PlacedEvent<Event> {
  event: Event;
  /** Minutes from midnight, clipped to the day. */
  from: number;
  to: number;
  /** Which lane of its overlap group it sits in, and how many lanes the group has. */
  lane: number;
  lanes: number;
}

/** Does the event touch this day at all. */
export function isOnDay(event: ScheduleEvent, day: Date) {
  const start = startOfDay(day);
  return event.start < addDays(start, 1) && event.end > start;
}

/** Shown in the all-day row: flagged so, or running across midnight. */
export function isAllDay(event: ScheduleEvent) {
  return Boolean(event.allDay) || !isSameDay(event.start, new Date(event.end.getTime() - 1));
}

/** The day's events by start time, the longer one first when two start together. */
export function eventsOn<Event extends ScheduleEvent>(events: Event[], day: Date) {
  return events
    .filter((event) => isOnDay(event, day))
    .sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime());
}

/**
 * Lays a day's timed events side by side where they overlap: events that
 * touch form a group, each takes the first free lane, and the group is as
 * wide as its busiest moment.
 */
export function placeEvents<Event extends ScheduleEvent>(events: Event[], day: Date): PlacedEvent<Event>[] {
  const placed: PlacedEvent<Event>[] = [];
  let group: PlacedEvent<Event>[] = [];
  let groupEnd = 0;
  const closeGroup = () => {
    const lanes = Math.max(...group.map((item) => item.lane), 0) + 1;
    for (const item of group) item.lanes = lanes;
    placed.push(...group);
    group = [];
  };

  for (const event of eventsOn(events, day).filter((candidate) => !isAllDay(candidate))) {
    const from = minutesOfDay(event.start);
    // An event shorter than half an hour still gets a row tall enough to read.
    const to = Math.max(minutesOfDay(event.end) || 24 * 60, from + 30);
    if (group.length > 0 && from >= groupEnd) closeGroup();
    const taken = new Set(group.filter((item) => item.to > from).map((item) => item.lane));
    let lane = 0;
    while (taken.has(lane)) lane += 1;
    group.push({ event, from, to, lane, lanes: 1 });
    groupEnd = Math.max(groupEnd, to);
  }
  if (group.length > 0) closeGroup();
  return placed;
}
