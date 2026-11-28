import { useState, type KeyboardEvent } from "react";

import { AgendaList } from "@/blocks/schedule/agenda-list";
import { eventsOn, type ScheduleEvent } from "@/blocks/schedule/layout";
import { MonthGrid } from "@/blocks/schedule/month-grid";
import { TimeGrid } from "@/blocks/schedule/time-grid";
import type { BlockStateProps } from "@/blocks/state";
import { useIsNarrow } from "@/hooks/use-mobile";
import {
  addDays,
  addMonths,
  formatDateRange,
  formatLongDay,
  formatMonth,
  formatWeekday,
  isSameDay,
  startOfDay,
  startOfMonth,
  startOfWeek,
  weekDays,
  type WeekStart,
} from "@/lib/dates";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { ChevronLeft, ChevronRight } from "@/ui/icons";
import { SegmentedControl } from "@/ui/segmented-control";
import { Skeleton } from "@/ui/skeleton";
import { ErrorState } from "@/ui/state";

export type ScheduleView = "day" | "week" | "month";

export interface ScheduleProps<Event extends ScheduleEvent> extends BlockStateProps {
  /** Accessible name of the schedule: what is on it ("Appointments"). */
  label: string;
  events: Event[];
  /** The view shown. Pass it with `onViewChange` to control it; otherwise it starts on `defaultView`. */
  view?: ScheduleView;
  defaultView?: ScheduleView;
  onViewChange?: (view: ScheduleView) => void;
  /** The day in focus. Pass it with `onDateChange` to control it; otherwise it starts on `defaultDate` (today). */
  date?: Date;
  defaultDate?: Date;
  /** Also the moment to fetch the events of the period now on screen. */
  onDateChange?: (date: Date) => void;
  /** Makes an event open its record. */
  onEventOpen?: (event: Event) => void;
  /** A click on a free slot proposes an hour there; the page creates the event. */
  onSlotSelect?: (slot: { start: Date; end: Date }) => void;
  /** The hours always drawn; the grid grows to hold an event outside them. */
  dayStart?: number;
  dayEnd?: number;
  /** 1 starts the week on Monday, 0 on Sunday. */
  weekStart?: WeekStart;
  /** "Now", for today's marker and the time line. Defaults to the current time. */
  now?: Date;
}

const VIEWS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
] as const;

/**
 * See what happens when: timed events on a day, a week or a month, with
 * previous, next and Today in its own header. Overlapping events share the
 * column, all-day events sit above the hours, and on a phone the week becomes
 * a strip of days over that day's list. It fills its container and scrolls
 * inside. PageUp and PageDown change the period, T goes to today.
 *
 * @avoid Work moving through stages: that is `Board`. A list of dated records
 *   nobody reads against the clock: that is `DataTable` sorted by date.
 * @example
 * <Schedule
 *   label="Appointments"
 *   events={appointments.map((item) => ({ id: item.id, title: item.patient, start: item.start, end: item.end }))}
 *   loading={appointments.isLoading}
 *   error={appointments.blockError}
 *   onEventOpen={(event) => setOpenId(event.id)}
 *   onSlotSelect={({ start }) => setDraft({ start })}
 * />
 */
export function Schedule<Event extends ScheduleEvent>({
  label,
  events,
  view: controlledView,
  defaultView = "week",
  onViewChange,
  date: controlledDate,
  defaultDate,
  onDateChange,
  onEventOpen,
  onSlotSelect,
  dayStart = 7,
  dayEnd = 20,
  weekStart = 1,
  now = new Date(),
  loading,
  error,
  empty,
}: ScheduleProps<Event>) {
  const narrow = useIsNarrow();
  const [ownView, setOwnView] = useState(defaultView);
  const [ownDate, setOwnDate] = useState(() => startOfDay(defaultDate ?? now));
  const view = controlledView ?? ownView;
  const date = startOfDay(controlledDate ?? ownDate);

  const setView = (next: ScheduleView) => {
    setOwnView(next);
    onViewChange?.(next);
  };
  const setDate = (next: Date) => {
    setOwnDate(startOfDay(next));
    onDateChange?.(startOfDay(next));
  };
  const step = (direction: 1 | -1) =>
    setDate(view === "month" ? addMonths(date, direction) : addDays(date, direction * (view === "week" ? 7 : 1)));

  const week = weekDays(startOfWeek(date, weekStart));
  const days = view === "day" ? [date] : week;
  const period =
    view === "month" ? formatMonth(date) : view === "week" ? formatDateRange(week[0], week[6]) : `${formatLongDay(date)}, ${date.getFullYear()}`;

  const from = view === "month" ? startOfWeek(startOfMonth(date), weekStart) : days[0];
  const to = view === "month" ? addDays(startOfMonth(addMonths(startOfMonth(date), 1)), 7) : addDays(days[days.length - 1], 1);
  const inPeriod = events.filter((event) => event.start < to && event.end > from);
  const timed = inPeriod.filter((event) => !event.allDay && isSameDay(event.start, event.end));
  const fromHour = Math.min(dayStart, ...timed.map((event) => event.start.getHours()));
  const toHour = Math.max(dayEnd, ...timed.map((event) => (event.end.getMinutes() > 0 ? event.end.getHours() + 1 : event.end.getHours())));

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("input, textarea, [contenteditable='true'], [role='radiogroup']")) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "PageDown") step(1);
    else if (event.key === "PageUp") step(-1);
    else if (event.key.toLowerCase() === "t") setDate(now);
    else return;
    event.preventDefault();
  };

  const agenda = (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl border border-table-border bg-card p-1.5">
      <AgendaList events={eventsOn(events, date)} onEventOpen={onEventOpen} />
    </div>
  );

  return (
    <section data-slot="schedule" aria-label={label} onKeyDown={onKeyDown} className="flex min-h-0 flex-1 flex-col gap-3">
      <header className="flex flex-wrap items-center gap-x-2 gap-y-2">
        <Button size="sm" onClick={() => setDate(now)}>
          Today
        </Button>
        <div className="flex items-center">
          <Button variant="ghost" size="sm" iconOnly aria-label={`Previous ${view}`} onClick={() => step(-1)}>
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="sm" iconOnly aria-label={`Next ${view}`} onClick={() => step(1)}>
            <ChevronRight />
          </Button>
        </div>
        <h3 aria-live="polite" className="text-sm font-medium text-ink tabular-nums">
          {period}
        </h3>
        {!loading && !error && inPeriod.length === 0 ? <p className="text-sm text-ink-tertiary">{empty?.title ?? "Nothing scheduled"}</p> : null}
        <SegmentedControl label="View" value={view} onChange={setView} options={VIEWS} className="ml-auto" />
      </header>

      {error ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center rounded-xl border border-table-border bg-card">
          <ErrorState message={error.message} onRetry={error.onRetry} />
        </div>
      ) : loading ? (
        <div aria-busy="true" className="grid min-h-0 flex-1 grid-cols-7 gap-2 overflow-hidden rounded-xl border border-table-border bg-card p-3 max-sm:grid-cols-1">
          <span className="sr-only">Loading</span>
          {["mt-10 h-20", "mt-24 h-14", "mt-6 h-28", "mt-32 h-16", "mt-14 h-24", "mt-20 h-14", "mt-8 h-20"].map((shape, index) => (
            <div key={index} className={cn("flex flex-col", index > 2 && "max-sm:hidden")}>
              <Skeleton className="h-4 w-10" />
              <Skeleton className={cn("w-full rounded-md", shape)} />
            </div>
          ))}
        </div>
      ) : view === "month" ? (
        <>
          <MonthGrid
            month={date}
            date={date}
            events={events}
            now={now}
            weekStart={weekStart}
            compact={narrow}
            onEventOpen={onEventOpen}
            onDaySelect={(day) => {
              setDate(day);
              if (!narrow) setView("day");
            }}
          />
          {narrow ? agenda : null}
        </>
      ) : view === "week" && narrow ? (
        <>
          <div role="group" aria-label="Day" className="grid grid-cols-7 gap-1">
            {week.map((day) => {
              const selected = isSameDay(day, date);
              return (
                <button
                  key={day.getTime()}
                  type="button"
                  aria-label={formatLongDay(day)}
                  aria-pressed={selected}
                  onClick={() => setDate(day)}
                  className={cn(
                    "flex h-12 flex-col items-center justify-center rounded-lg text-xs outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) focus-visible:shadow-(--shadow-focus)",
                    selected ? "bg-primary text-primary-foreground" : "text-ink-tertiary hover:bg-fill-hover",
                  )}
                >
                  {formatWeekday(day)}
                  <span className={cn("text-sm font-medium tabular-nums", !selected && "text-ink")}>{day.getDate()}</span>
                </button>
              );
            })}
          </div>
          {agenda}
        </>
      ) : (
        <TimeGrid
          days={days}
          events={events}
          now={now}
          fromHour={fromHour}
          toHour={toHour}
          onEventOpen={onEventOpen}
          onSlotSelect={onSlotSelect}
          onDayOpen={(day) => {
            setDate(day);
            setView("day");
          }}
        />
      )}
    </section>
  );
}
