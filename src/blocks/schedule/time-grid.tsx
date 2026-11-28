import type { CSSProperties, MouseEvent } from "react";

import { eventsOn, isAllDay, placeEvents, type ScheduleEvent } from "@/blocks/schedule/layout";
import { formatLongDay, formatTime, formatWeekday, isSameDay, minutesOfDay, startOfDay } from "@/lib/dates";
import { cn } from "@/lib/utils";

interface TimeGridProps<Event extends ScheduleEvent> {
  days: Date[];
  events: Event[];
  now: Date;
  /** First and last hour drawn. */
  fromHour: number;
  toHour: number;
  onEventOpen?: (event: Event) => void;
  onSlotSelect?: (slot: { start: Date; end: Date }) => void;
  onDayOpen?: (day: Date) => void;
}

const COLUMNS = {
  1: "grid-cols-[3.5rem_minmax(0,1fr)]",
  7: "grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]",
} as const;

const percent = (value: number) => `${(value * 100).toFixed(3)}%`;
const atHour = (day: Date, hour: number, minute = 0) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);
const hourLabel = (hour: number) => formatTime(atHour(new Date(2000, 0, 1), hour)).replace(":00", "");

/** Days side by side, hours down: the day and week views. Scrolls inside its frame under a pinned header. */
export function TimeGrid<Event extends ScheduleEvent>({ days, events, now, fromHour, toHour, onEventOpen, onSlotSelect, onDayOpen }: TimeGridProps<Event>) {
  const hours = Array.from({ length: toHour - fromHour }, (_, index) => fromHour + index);
  const span = (toHour - fromHour) * 60;
  const columns = COLUMNS[days.length === 1 ? 1 : 7];
  const allDay = days.map((day) => eventsOn(events, day).filter(isAllDay));
  const nowAt = (minutesOfDay(now) - fromHour * 60) / span;

  const selectSlot = (event: MouseEvent<HTMLButtonElement>, day: Date, hour: number) => {
    const lowerHalf = event.nativeEvent.offsetY > event.currentTarget.clientHeight / 2;
    const start = atHour(day, hour, lowerHalf ? 30 : 0);
    onSlotSelect?.({ start, end: new Date(start.getTime() + 60 * 60_000) });
  };

  return (
    <div className="min-h-0 flex-1 overflow-auto overscroll-contain rounded-xl border border-table-border bg-card">
      <div className={cn("sticky top-0 z-20 grid border-b border-hairline bg-card", columns)}>
        <div />
        {days.map((day) => {
          const today = isSameDay(day, now);
          const head = (
            <>
              <span className={today ? "text-ink" : "text-ink-tertiary"}>{formatWeekday(day)}</span>
              <span className={cn("flex size-6 items-center justify-center rounded-full tabular-nums", today ? "bg-primary font-medium text-primary-foreground" : "text-ink")}>
                {day.getDate()}
              </span>
            </>
          );
          const face = "flex h-10 items-center justify-center gap-1.5 border-l border-hairline text-xs";
          return onDayOpen && days.length > 1 ? (
            <button
              key={day.getTime()}
              type="button"
              aria-label={formatLongDay(day)}
              aria-current={today ? "date" : undefined}
              onClick={() => onDayOpen(day)}
              className={cn(face, "outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-fill-hover focus-visible:shadow-(--shadow-focus)")}
            >
              {head}
            </button>
          ) : (
            <div key={day.getTime()} aria-label={formatLongDay(day)} aria-current={today ? "date" : undefined} className={face}>
              {head}
            </div>
          );
        })}
        {allDay.some((list) => list.length > 0) ? (
          <>
            <div className="flex items-start justify-end border-t border-hairline px-2 py-1.5 text-xs text-ink-tertiary">All day</div>
            {allDay.map((list, index) => (
              <div key={days[index].getTime()} className="flex min-w-0 flex-col gap-0.5 border-t border-l border-hairline p-0.5">
                {list.map((event) => (
                  <EventChip key={event.id} event={event} onOpen={onEventOpen} className="h-6 flex-row items-center" />
                ))}
              </div>
            ))}
          </>
        ) : null}
      </div>

      <div className={cn("grid", columns)}>
        <div aria-hidden>
          {hours.map((hour) => (
            <div key={hour} className="relative h-14">
              <span className="absolute -top-2 right-2 text-xs text-ink-tertiary tabular-nums">{hour === fromHour ? "" : hourLabel(hour)}</span>
            </div>
          ))}
        </div>
        {days.map((day) => (
          <div key={day.getTime()} role="group" aria-label={formatLongDay(day)} className="relative border-l border-hairline">
            {hours.map((hour) =>
              onSlotSelect ? (
                <button
                  key={hour}
                  type="button"
                  tabIndex={-1}
                  aria-label={`New event, ${formatLongDay(day)}, ${formatTime(atHour(day, hour))}`}
                  onClick={(event) => selectSlot(event, day, hour)}
                  className="block h-14 w-full border-b border-hairline outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) last:border-0 hover:bg-fill-hover"
                />
              ) : (
                <div key={hour} className="h-14 border-b border-hairline last:border-0" />
              ),
            )}
            {placeEvents(events, day).map(({ event, from, to, lane, lanes }) => {
              const top = Math.max(from - fromHour * 60, 0);
              const bottom = Math.min(to - fromHour * 60, span);
              const box = {
                "--top": percent(top / span),
                "--height": percent((bottom - top) / span),
                "--left": percent(lane / lanes),
                "--width": percent(1 / lanes),
              } as CSSProperties;
              return (
                <div key={event.id} style={box} className="absolute top-(--top) left-(--left) z-10 h-(--height) w-(--width) p-px pr-1">
                  <EventChip event={event} onOpen={onEventOpen} timed short={to - from < 45} className="h-full" />
                </div>
              );
            })}
            {isSameDay(day, now) && nowAt >= 0 && nowAt <= 1 ? (
              <div aria-hidden style={{ "--top": percent(nowAt) } as CSSProperties} className="pointer-events-none absolute inset-x-0 top-(--top) z-10 h-px bg-brand">
                <span className="absolute -top-1 -left-1 size-2 rounded-full bg-brand" />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function EventChip<Event extends ScheduleEvent>({
  event,
  onOpen,
  timed,
  short,
  className,
}: {
  event: Event;
  onOpen?: (event: Event) => void;
  timed?: boolean;
  /** Too short for two lines: the title only. */
  short?: boolean;
  className?: string;
}) {
  const face = cn(
    "flex w-full min-w-0 flex-col overflow-hidden rounded-md border-l-2 border-tone-dot bg-tone-bg px-1.5 py-0.5 text-left text-xs text-tone-fg",
    className,
  );
  const content = (
    <>
      <span className="truncate font-medium">{event.title}</span>
      {timed && !short ? <span className="truncate opacity-80 tabular-nums">{formatTime(event.start)}</span> : null}
    </>
  );
  const name = timed
    ? `${event.title}, ${formatTime(event.start)} to ${formatTime(event.end)}`
    : `${event.title}, all day, ${formatLongDay(startOfDay(event.start))}`;
  return onOpen ? (
    <button
      type="button"
      data-tone={event.tone ?? "info"}
      aria-label={name}
      onClick={() => onOpen(event)}
      className={cn(face, "outline-none focus-visible:shadow-(--shadow-focus)")}
    >
      {content}
    </button>
  ) : (
    <div data-tone={event.tone ?? "info"} className={face}>
      {content}
    </div>
  );
}
