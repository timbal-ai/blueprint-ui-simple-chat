import { useState } from "react";

import { daysBetween, monthName } from "@/house/format";
import { ChevronLeft, ChevronRight } from "@/house/icons";
import { words } from "@/house/locale";
import { dateOf, dayOf } from "@/house/time/period";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { clampDay, describeDay, monthStart, shiftMonth } from "./calendar-days";
import { CalendarGrid } from "./calendar-grid";
import { asPeriod, pickDay, rangeLabel, sameDays, useDatePages, type DateRange, type Draft } from "./date-range";
import "@/styles/date-range.css";

interface DateRangePickerProps {
  value: DateRange;
  today: Date;
  min: Date;
  max: Date;
  presets: { label: string; range: () => DateRange }[];
  applyLabel: string;
  onValueChange: (value: DateRange) => void;
  onCancel: () => void;
  className?: string;
}

/** Keep the report unchanged until Apply. A change of the supplied period
 * (including its available data) starts a fresh editing session. */
export function DateRangePicker(props: DateRangePickerProps) {
  const { from, to } = asPeriod(props.value);
  return <RangeEditor key={`${from}:${to}:${dayOf(props.min)}:${dayOf(props.max)}`} {...props} />;
}

function RangeEditor({ value, min, max, today, presets, applyLabel, onValueChange, onCancel, className }: DateRangePickerProps) {
  const say = words.dateControls;
  const bounds = { min: dayOf(min), max: dayOf(max) };
  const saved = asPeriod(value);
  const [draft, setDraft] = useState<Draft>(saved);
  const [preview, setPreview] = useState<string>();
  const [announcement, setAnnouncement] = useState("");
  const { frame, cursor, first, last, paired, move, show } = useDatePages(clampDay(saved.to, bounds));
  const unchanged = sameDays(draft, saved);
  const valid = draft.from >= bounds.min && !!draft.to && draft.to <= bounds.max && draft.from <= draft.to;
  const label = rangeLabel(draft);
  const detail = draft.to ? say.days(daysBetween(draft.from, draft.to) + 1) : say.chooseEnd;

  function select(day: string) {
    const next = pickDay(draft, day);
    move(day);
    setDraft(next);
    setPreview(undefined);
    setAnnouncement(next.to
      ? `${rangeLabel(next)}, ${say.days(daysBetween(next.from, next.to) + 1)}`
      : say.announceStart(describeDay(day)));
  }

  function turn(step: number) {
    setPreview(undefined);
    show(clampDay(shiftMonth(cursor, step), bounds), shiftMonth(last, step));
  }

  return (
    <div ref={frame} className={cn("date-range text-sm leading-5 text-ink", className)}>
      <div className="date-range-body">
        {presets.length > 0 && (
          <div className="date-presets" role="group" aria-label={say.presets}>
            {presets.map(({ label, range }) => {
              const period = asPeriod(range());
              return (
                <button
                  type="button"
                  key={label}
                  aria-pressed={sameDays(draft, period)}
                  disabled={period.from < bounds.min || period.to > bounds.max || period.to < period.from}
                  onClick={() => {
                    setPreview(undefined);
                    setDraft(period);
                    show(period.to);
                    setAnnouncement(`${label}: ${rangeLabel(period)}`);
                  }}
                >
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}
        <div className="date-pages">
          {(paired ? [first, last] : [last]).map((month, slot) => (
            <div key={slot} className="min-w-0 flex-1">
              <div className="date-page-heading">
                {month === first && (
                  <button type="button" aria-label={say.previousMonth} disabled={first <= monthStart(bounds.min)} onClick={() => turn(-1)}>
                    <ChevronLeft aria-hidden />
                  </button>
                )}
                <p className="text-heading leading-6 font-medium" aria-live="polite">{monthName(month)}</p>
                {month === last && (
                  <button type="button" aria-label={say.nextMonth} disabled={last >= monthStart(bounds.max)} onClick={() => turn(1)}>
                    <ChevronRight aria-hidden />
                  </button>
                )}
              </div>
              <CalendarGrid
                key={month}
                month={month}
                today={dayOf(today)}
                bounds={bounds}
                cursor={cursor}
                selection={draft}
                preview={preview}
                onPreview={draft.to ? undefined : setPreview}
                onMove={(day) => {
                  move(day, true);
                  if (!draft.to) setPreview(day);
                }}
                onPick={select}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="date-range-footer">
        <p key={label} className="tabular-nums">
          <span className="font-medium">{label}{!draft.to && " – "}</span>
          <span className="text-ink-secondary">{draft.to && " · "}{detail}</span>
        </p>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" className="disabled:opacity-50!" disabled={unchanged} onClick={onCancel}>{say.cancel}</Button>
          <Button
            className="min-w-25"
            disabled={!valid || unchanged}
            onClick={() => {
              if (draft.to && valid && !unchanged) onValueChange({ from: dateOf(draft.from), to: dateOf(draft.to) });
            }}
          >
            {unchanged ? say.applied : applyLabel}
          </Button>
        </div>
      </div>
      <span className="sr-only" role="status">{announcement}</span>
    </div>
  );
}
