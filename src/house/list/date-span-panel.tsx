import { useLayoutEffect, useRef, useState } from "react";

import { clampDay, monthStart, shiftMonth } from "@/house/controls/calendar-days";
import { CalendarGrid } from "@/house/controls/calendar-grid";
import { pickDay, rangeLabel, type Draft } from "@/house/controls/date-range";
import { monthName, today } from "@/house/format";
import { ChevronLeft, ChevronRight } from "@/house/icons";
import { words } from "@/house/locale";
import type { Period } from "@/house/time/period";

const BOUNDS = { min: "1000-01-01", max: "9998-12-31" };

/**
 * Two days of a person's own, inside the bar's menu: the first press is the
 * first day, the second the last, and the second one applies it. One month at
 * a time, so it fits where the field's other choices were.
 */
export function DateSpanPanel({ value, onPick }: { value: Period | null; onPick: (period: Period) => void }) {
  const now = today();
  const [draft, setDraft] = useState<Draft | undefined>(value ?? undefined);
  const [preview, setPreview] = useState<string>();
  const [cursor, setCursor] = useState(value?.to ?? now);
  const frame = useRef<HTMLDivElement>(null);
  const turned = useRef(false);
  const month = monthStart(cursor);
  const say = words.dateControls;
  const open = draft && !draft.to;

  // The days take the focus when the panel opens and after an arrow; a press on a month's chevron keeps its own.
  useLayoutEffect(() => {
    if (turned.current) {
      turned.current = false;
      return;
    }
    frame.current?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')?.focus({ preventScroll: true });
  }, [cursor]);

  const turn = (step: number) => {
    turned.current = true;
    setCursor(clampDay(shiftMonth(cursor, step), BOUNDS));
  };

  return (
    <div ref={frame} className="p-1.5">
      <div className="table-dates-head">
        <p aria-live="polite">{monthName(month)}</p>
        <button type="button" aria-label={say.previousMonth} onClick={() => turn(-1)} className="table-bar-button">
          <ChevronLeft aria-hidden />
        </button>
        <button type="button" aria-label={say.nextMonth} onClick={() => turn(1)} className="table-bar-button">
          <ChevronRight aria-hidden />
        </button>
      </div>
      <CalendarGrid
        month={month}
        today={now}
        bounds={BOUNDS}
        cursor={cursor}
        selection={draft}
        preview={preview}
        onPreview={open ? setPreview : undefined}
        onMove={(day) => {
          setCursor(day);
          if (open) setPreview(day);
        }}
        onPick={(day) => {
          const next = pickDay(draft ?? { from: day, to: day }, day);
          setPreview(undefined);
          turned.current = true;
          setCursor(day);
          setDraft(next);
          if (next.to) onPick({ from: next.from, to: next.to });
        }}
      />
      <p role="status" className="px-1.5 pt-1.5 text-xs text-ink-secondary">
        {draft?.to ? rangeLabel(draft) : draft ? `${rangeLabel(draft)} – ${words.table.dates.pickTo.toLowerCase()}` : words.table.dates.pickFrom}
      </p>
    </div>
  );
}
