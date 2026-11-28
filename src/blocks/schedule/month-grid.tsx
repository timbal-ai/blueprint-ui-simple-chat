import { AgendaList } from "@/blocks/schedule/agenda-list";
import { eventsOn, type ScheduleEvent } from "@/blocks/schedule/layout";
import { formatLongDay, formatWeekday, isSameDay, isSameMonth, monthWeeks, type WeekStart } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";

interface MonthGridProps<Event extends ScheduleEvent> {
  month: Date;
  /** The day the schedule is focused on. */
  date: Date;
  events: Event[];
  now: Date;
  weekStart: WeekStart;
  /** Small cells with a dot per busy day, for a phone; the day's events are listed elsewhere. */
  compact?: boolean;
  onEventOpen?: (event: Event) => void;
  onDaySelect: (day: Date) => void;
}

const VISIBLE = 3;

/** The month view: a week per row, a few events per day and the rest behind "+N more". */
export function MonthGrid<Event extends ScheduleEvent>({ month, date, events, now, weekStart, compact, onEventOpen, onDaySelect }: MonthGridProps<Event>) {
  const weeks = monthWeeks(month, weekStart);

  return (
    <div className={cn("flex flex-col overflow-auto overscroll-contain rounded-xl border border-table-border bg-card", compact ? "shrink-0" : "min-h-0 flex-1")}>
      <div className="sticky top-0 z-10 grid grid-cols-7 border-b border-hairline bg-card">
        {weeks[0].map((day) => (
          <div key={day.getTime()} className="flex h-8 items-center justify-center text-xs text-ink-tertiary">
            {formatWeekday(day)}
          </div>
        ))}
      </div>
      <div className="grid flex-1 auto-rows-fr grid-cols-7">
        {weeks.flat().map((day, index) => {
          const dayEvents = eventsOn(events, day);
          const today = isSameDay(day, now);
          const selected = compact && isSameDay(day, date);
          return (
            <div
              key={day.getTime()}
              className={cn(
                "flex min-w-0 flex-col gap-0.5 border-hairline p-1",
                compact ? "min-h-11 items-center" : "min-h-24",
                index % 7 !== 0 && "border-l",
                index >= 7 && "border-t",
              )}
            >
              <button
                type="button"
                aria-label={`${formatLongDay(day)}, ${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}`}
                aria-current={today ? "date" : undefined}
                aria-pressed={compact ? selected : undefined}
                onClick={() => onDaySelect(day)}
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs tabular-nums outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) focus-visible:shadow-(--shadow-focus)",
                  today || selected ? "bg-primary font-medium text-primary-foreground" : "hover:bg-fill-hover",
                  !today && !selected && (isSameMonth(day, month) ? "text-ink" : "text-ink-disabled"),
                  selected && !today && "opacity-70",
                )}
              >
                {day.getDate()}
              </button>
              {compact ? (
                dayEvents.length > 0 ? <span aria-hidden className="size-1 rounded-full bg-ink-tertiary" /> : null
              ) : (
                <>
                  {dayEvents.slice(0, VISIBLE).map((event) => (
                    <MonthEvent key={event.id} event={event} onOpen={onEventOpen} />
                  ))}
                  {dayEvents.length > VISIBLE ? (
                    <Popover>
                      <PopoverTrigger className="rounded-sm px-1 text-left text-xs text-ink-tertiary outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:text-ink focus-visible:shadow-(--shadow-focus)">
                        +{dayEvents.length - VISIBLE} more
                      </PopoverTrigger>
                      <PopoverContent className="w-80 p-1.5">
                        <p className="px-2 pt-1 pb-1.5 text-xs font-medium text-ink-tertiary">{formatLongDay(day)}</p>
                        <AgendaList events={dayEvents} onEventOpen={onEventOpen} />
                      </PopoverContent>
                    </Popover>
                  ) : null}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MonthEvent<Event extends ScheduleEvent>({ event, onOpen }: { event: Event; onOpen?: (event: Event) => void }) {
  const face = "flex w-full min-w-0 items-center gap-1.5 rounded-sm px-1 text-left text-xs text-ink";
  const content = (
    <>
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-tone-dot" />
      <span className="truncate">{event.title}</span>
    </>
  );
  return onOpen ? (
    <button
      type="button"
      data-tone={event.tone ?? "info"}
      onClick={() => onOpen(event)}
      className={cn(face, "outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-fill-hover focus-visible:shadow-(--shadow-focus)")}
    >
      {content}
    </button>
  ) : (
    <div data-tone={event.tone ?? "info"} className={face}>
      {content}
    </div>
  );
}
