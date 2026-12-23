import { useMemo } from "react";

import { monthName, num } from "@/house/format";
import { words } from "@/house/locale";
import type { PeriodBounds } from "@/house/time/period";
import { describeDay, headings, monthWeeks, moveDay } from "./calendar-days";
import "@/styles/date-grid.css";

export interface CalendarGridProps {
  /** ISO days. Share one cursor across adjacent months for a single tab stop. */
  month: string;
  today: string;
  bounds: PeriodBounds;
  cursor: string;
  onMove: (day: string) => void;
  onPick: (day: string) => void;
  /** Omit `to` for a single date or a pending range. */
  selection?: { from: string; to?: string };
  preview?: string;
  onPreview?: (day?: string) => void;
  /** Keep unavailable dates reachable with the arrow keys. */
  available?: (day:string)=>boolean;
}

/** A month without navigation chrome. The owner decides when to turn the page. */
export function CalendarGrid({ month, today, bounds, cursor, onMove, onPick, selection, preview, onPreview, available }: CalendarGridProps) {
  const weeks = useMemo(() => monthWeeks(month), [month]);
  const { from, to } = selection ?? {};
  const other = to ?? preview ?? from;
  const backwards = from && other && other < from;
  const left = backwards ? other : from;
  const right = backwards ? from : other;
  const say = words.dateControls;
  return (
    <div role="grid" aria-label={monthName(month)} aria-multiselectable={!!to} className="date-grid" onMouseLeave={() => onPreview?.()}>
      <div role="row" className="grid h-8 grid-cols-7 text-xs text-ink-tertiary">
        {headings.map(({ label, short }) => (
          <span role="columnheader" key={label} aria-label={label} className="grid place-items-center">{short}</span>
        ))}
      </div>
      {weeks.map((week, row) => (
        <div key={row} role="row" className="date-week grid grid-cols-7">
          {week.map((day, col) => {
            if (!day) return <span key={col} aria-hidden />;
            const disabled = day < bounds.min || day > bounds.max;
            const endPoint = day === from || day === to;
            const inSpan = left && right && left !== right && day >= left && day <= right;
            const blocked = available && !available(day);
            const label = [describeDay(day), day === from && say.start, day === to && say.end, (disabled||blocked) && say.unavailable];
            return (
              <button
                type="button"
                key={day}
                role="gridcell"
                aria-label={label.filter(Boolean).join(", ")}
                aria-current={day === today ? "date" : undefined}
                aria-selected={endPoint || !!(to && inSpan)}
                disabled={disabled}
                aria-disabled={blocked}
                tabIndex={cursor === day ? 0 : -1}
                data-endpoint={endPoint || undefined}
                data-band={inSpan ? day === left ? "left" : day === right ? "right" : "middle" : undefined}
                data-preview={inSpan && !to || undefined}
                data-round-left={!week[col - 1] || undefined}
                data-round-right={!week[col + 1] || undefined}
                onMouseEnter={() => onPreview?.(disabled ? undefined : day)}
                onClick={() => !blocked && onPick(day)}
                onKeyDown={(event) => {
                  const next = moveDay(day, event.key, event.shiftKey, bounds);
                  if (!next) return;
                  event.preventDefault();
                  event.stopPropagation();
                  onMove(next);
                }}
              >
                <span>{num(Number(day.slice(-2)))}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
