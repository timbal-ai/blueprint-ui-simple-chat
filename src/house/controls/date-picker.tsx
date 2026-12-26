import { useId, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

import { dayThisYear, monthName } from "@/house/format";
import { CalendarDays, ChevronLeft, ChevronRight, FieldArrows } from "@/house/icons";
import { words } from "@/house/locale";
import { dateOf } from "@/house/time/period";
import { cn } from "@/lib/utils";
import { describeDay, monthStart } from "./calendar-days";
import { CalendarGrid } from "./calendar-grid";
import { dateBounds, localDay, useSingleDate } from "./single-date";
import "@/styles/date-picker.css";

export interface DatePickerProps {
  label?: string;
  "aria-label"?: string;
  placeholder?: string;
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  min?: Date;
  max?: Date;
  disabled?: boolean;
  className?: string;
}

/** The trigger shows a short weekday this year ("Mon, Dec 15") and the year on any other ("Jan 23, 2027"); its accessible name always has it. */
export function DatePicker({
  label, "aria-label": name, placeholder = words.singleDate.placeholder, value, defaultValue,
  onValueChange, min, max, disabled, className,
}: DatePickerProps) {
  const id = useId();
  const [local, setLocal] = useState(defaultValue);
  const selected = localDay(value === undefined ? local : value);
  const bounds = dateBounds(min, max);
  const unavailable = disabled || bounds.min > bounds.max;
  const { anchor, open, inline, now, cursor, show, close, move, turn } = useSingleDate(selected, bounds, unavailable);
  const month = monthStart(cursor);
  const title = name ?? label ?? placeholder;
  const say = words.dateControls;

  function pick(iso: string) {
    close();
    if (iso === selected) return;
    const next = dateOf(iso);
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }

  function keyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "Tab" && open && !inline) {
      // At either end of the portal, resume the form's natural tab order.
      const stops = anchor.popup.current?.querySelectorAll("button:enabled:not([tabindex='-1'])");
      if (stops && event.target === stops[event.shiftKey ? 0 : stops.length - 1]) close();
    }
  }

  const calendar = open && (
    <div
      id={id}
      ref={anchor.popup}
      role="dialog"
      aria-label={title}
      data-slot="field-popup"
      className="single-date-popup menu-card z-50"
      style={inline ? undefined : anchor.style}
    >
      <div className="single-date-heading flex items-center gap-0.5">
        <p className="flex-1 truncate pl-2 text-heading leading-6 font-medium" aria-live="polite">{monthName(month)}</p>
        <button type="button" aria-label={say.previousMonth} disabled={month <= monthStart(bounds.min)} onClick={() => turn(-1)}>
          <ChevronLeft aria-hidden />
        </button>
        <button type="button" aria-label={say.nextMonth} disabled={month >= monthStart(bounds.max)} onClick={() => turn(1)}>
          <ChevronRight aria-hidden />
        </button>
      </div>
      <CalendarGrid
        month={month}
        bounds={bounds}
        today={now}
        cursor={cursor}
        selection={selected ? { from: selected } : undefined}
        onMove={move}
        onPick={pick}
      />
    </div>
  );

  return (
    <div className={cn("single-date min-w-0 w-full", className)} onKeyDown={keyDown}>
      {label && <span aria-hidden className="field-label">{label}</span>}
      <button
        ref={anchor.trigger}
        type="button"
        className="choice-trigger form-field form-line flex w-full items-center gap-2 bg-card text-left text-body outline-none"
        aria-label={selected ? `${title}, ${describeDay(selected)}` : title}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        disabled={unavailable}
        onClick={open ? close : show}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          show();
        }}
      >
        <CalendarDays aria-hidden className="size-4 shrink-0 text-ink-tertiary" />
        <span className={cn("flex-1 truncate", selected ? "text-(--fg) tabular-nums" : "text-(--fg-subtle)")}>
          {selected ? dayThisYear(selected, now) : placeholder}
        </span>
        <FieldArrows aria-hidden className="size-4 shrink-0 text-ink-tertiary" />
      </button>
      {/* Native dialogs scroll as a single surface, including the calendar. */}
      {calendar && (inline ? calendar : createPortal(calendar, document.body))}
    </div>
  );
}
