import { useRef, type MouseEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { ChevronLeft, ChevronRight } from "@/house/icons";
import { words } from "@/house/locale";

export interface CalendarBarView<View extends string = string> {
  value: View;
  /** One word: "Week". It also names the arrows ("Previous week"). */
  label: string;
}

export interface CalendarBarProps<View extends string = string> {
  /** Accessible name of the group: what it moves ("Time off calendar"). */
  label: string;
  /** The period on screen, in words: "Dec 14 – 20, 2026". */
  period: string;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  /** False while today is already on screen: the Today button is disabled. */
  canToday?: boolean;
  /** The views the calendar has, in the switch on the right. Leave it out when there is one. */
  views?: readonly CalendarBarView<View>[];
  view?: View;
  /** `View` is read from `views` and `view`, so a `useState` setter fits as it is. */
  onViewChange?: (view: NoInfer<View>) => void;
  /** One quiet line after the period: "Nothing scheduled", "3 away". */
  meta?: ReactNode;
  /** The calendar's own buttons, after the view switch. */
  actions?: ReactNode;
  className?: string;
}

/**
 * The house's options row for anything laid out on time, kept beside 
 * the base: Today, previous and next, the period in words, and on the right the
 * view switch and the calendar's own buttons. It sits above a the base
 * calendar that has no header of its own (`ResourceTimeline`, `ShiftSchedule`,
 * `DayAgenda`, `GanttChart`). `WeekCalendar` and `MonthCalendar` bring their
 * own Today, arrows and period, so they go without it. It holds no state: the page
 * keeps the date and the view, works out the period and feeds the calendar.
 * Put `useCalendarKeys` on the element that wraps both, so PageUp, PageDown
 * and T move the calendar. On a phone the view switch drops to a second line.
 *
 * @avoid A date to fill in: that is `DatePicker`. Pages of a list: that is
 *   `Pagination`.
 * @example
 * const move = { onPrevious: () => step(-1), onNext: () => step(1), onToday: () => setDate(today) };
 * const onKeyDown = useCalendarKeys(move);
 * <section aria-label="Bookings" onKeyDown={onKeyDown} className="flex flex-col gap-3">
 *   <CalendarBar
 *     label="Bookings calendar"
 *     period={formatPeriod({ from, to }, today)}
 *     canToday={!(from <= today && today <= to)}
 *     views={[{ value: "14", label: "2 weeks" }, { value: "28", label: "4 weeks" }]}
 *     view={view}
 *     onViewChange={setView}
 *     {...move}
 *   />
 *   <ResourceTimeline from={from} days={Number(view)} … />
 * </section>
 */
export function CalendarBar<View extends string = string>({
  label,
  period,
  onPrevious,
  onNext,
  onToday,
  canToday = true,
  views,
  view,
  onViewChange,
  meta,
  actions,
  className,
}: CalendarBarProps<View>) {
  const bar = useRef<HTMLDivElement>(null);
  const unit = views?.find((option) => option.value === view)?.label.toLowerCase() ?? words.time.period;
  const hasViews = views !== undefined && views.length > 1;
  const hasMeta = meta !== undefined && meta !== null && meta !== false && meta !== "";
  const hasActions = actions !== undefined && actions !== null && actions !== false;

  function today(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    onToday();
    // Once today is on screen the button is disabled and lets go of the focus: the bar takes it, so the keys still reach the calendar.
    requestAnimationFrame(() => {
      const focused = document.activeElement;
      if (button.disabled && (focused === button || focused === document.body)) bar.current?.focus({ preventScroll: true });
    });
  }

  return (
    <div
      ref={bar}
      role="group"
      aria-label={label}
      tabIndex={-1}
      data-slot="calendar-bar"
      className={cn("flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 outline-none", className)}
    >
      {/* This side takes the spare width, so the other sits at the right edge on one line and under Today once it wraps. */}
      <div className="flex min-w-0 grow flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <Button variant="secondary" size="sm" disabled={!canToday} onClick={today}>
            {words.time.today}
          </Button>
          <div className="flex items-center">
            <IconButton aria-label={words.time.previous(unit)} variant="ghost" size="sm" onClick={onPrevious}>
              <ChevronLeft />
            </IconButton>
            <IconButton aria-label={words.time.next(unit)} variant="ghost" size="sm" onClick={onNext}>
              <ChevronRight />
            </IconButton>
          </div>
        </div>
        <p aria-live="polite" aria-atomic="true" className="text-sm font-medium whitespace-nowrap text-ink tabular-nums">
          {period}
        </p>
        {hasMeta ? <div className="min-w-0 truncate text-sm text-ink-secondary">{meta}</div> : null}
      </div>
      {hasViews || hasActions ? (
        <div className="flex min-w-0 items-center gap-2">
          {hasViews ? (
            <SegmentedControl
              aria-label={words.table.view}
              size="sm"
              options={[...views]}
              value={view}
              onValueChange={(next) => onViewChange?.(next as View)}
            />
          ) : null}
          {actions}
        </div>
      ) : null}
    </div>
  );
}
