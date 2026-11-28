import { useRef, useState, type KeyboardEvent } from "react";

import {
  addDays,
  addMonths,
  formatLongDay,
  formatMonth,
  formatWeekday,
  isSameDay,
  isSameMonth,
  monthWeeks,
  startOfDay,
  startOfMonth,
  type WeekStart,
} from "@/lib/dates";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { ChevronLeft, ChevronRight } from "@/ui/icons";

const KEY_STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

interface CalendarProps {
  value?: Date | null;
  onChange: (date: Date) => void;
  /** Days before this one cannot be picked. */
  min?: Date;
  /** Days after this one cannot be picked. */
  max?: Date;
  /** 1 starts the week on Monday (the default), 0 on Sunday. */
  weekStart?: WeekStart;
  className?: string;
}

/**
 * One month to pick a day from: the month and its arrows, then a grid of
 * 32px days. Today wears a hairline ring, the chosen day is ink. It is the
 * body of `DatePicker`; use it on its own when the month should stay on screen.
 *
 * Keyboard is the grid pattern: arrows move by a day or a week, Page Up and
 * Page Down by a month, Home and End to the ends of the week, Enter picks.
 *
 * @avoid Showing events or bookings. That is the `Schedule` block.
 * @example
 * <Calendar value={day} onChange={setDay} min={new Date()} />
 */
function Calendar({ value, onChange, min, max, weekStart = 1, className }: CalendarProps) {
  const today = startOfDay(new Date());
  const [focused, setFocused] = useState(() => startOfDay(value ?? today));
  const gridRef = useRef<HTMLDivElement>(null);
  const month = startOfMonth(focused);
  const weeks = monthWeeks(month, weekStart);
  const disabled = (day: Date) => Boolean((min && day < startOfDay(min)) || (max && day > startOfDay(max)));

  const move = (next: Date, focus = true) => {
    setFocused(next);
    if (!focus) return;
    // The day's button exists only after the month it is in has rendered.
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus());
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEP[event.key];
    let next: Date | undefined;
    if (step !== undefined) next = addDays(focused, step);
    else if (event.key === "PageUp") next = addMonths(focused, -1);
    else if (event.key === "PageDown") next = addMonths(focused, 1);
    else if (event.key === "Home") next = addDays(focused, -((focused.getDay() - weekStart + 7) % 7));
    else if (event.key === "End") next = addDays(focused, 6 - ((focused.getDay() - weekStart + 7) % 7));
    if (!next) return;
    event.preventDefault();
    move(next);
  };

  return (
    <div data-slot="calendar" className={cn("flex w-fit flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2 pl-2">
        <p aria-live="polite" className="text-sm font-medium text-ink">
          {formatMonth(month)}
        </p>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="sm" iconOnly aria-label="Previous month" onClick={() => move(addMonths(focused, -1), false)}>
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="sm" iconOnly aria-label="Next month" onClick={() => move(addMonths(focused, 1), false)}>
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div ref={gridRef} role="grid" aria-label={formatMonth(month)} onKeyDown={onKeyDown} className="flex flex-col gap-0.5">
        <div role="row" className="grid grid-cols-7">
          {weeks[0].map((day) => (
            <span key={day.getDay()} role="columnheader" className="flex h-7 w-8 items-center justify-center text-xs text-ink-tertiary">
              {formatWeekday(day).slice(0, 2)}
            </span>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={week[0].getTime()} role="row" className="grid grid-cols-7">
            {week.map((day) => {
              const selected = Boolean(value && isSameDay(day, value));
              const isToday = isSameDay(day, today);
              return (
                <span key={day.getTime()} role="gridcell" aria-selected={selected} className="flex size-8 items-center justify-center">
                  {isSameMonth(day, month) ? (
                    <button
                      type="button"
                      tabIndex={isSameDay(day, focused) ? 0 : -1}
                      disabled={disabled(day)}
                      aria-label={formatLongDay(day)}
                      aria-current={isToday ? "date" : undefined}
                      onClick={() => {
                        setFocused(day);
                        onChange(day);
                      }}
                      className={cn(
                        "flex size-8 items-center justify-center rounded-lg text-sm tabular-nums outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) focus-visible:shadow-(--shadow-focus) disabled:pointer-events-none disabled:text-ink-disabled motion-reduce:transition-none",
                        selected
                          ? "bg-primary font-medium text-primary-foreground"
                          : cn("text-ink hover:bg-fill-hover", isToday && "shadow-[inset_0_0_0_1px_var(--border)]"),
                      )}
                    >
                      {day.getDate()}
                    </button>
                  ) : null}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export { Calendar };
export type { CalendarProps };
