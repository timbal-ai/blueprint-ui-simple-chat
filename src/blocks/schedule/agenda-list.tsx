import { isAllDay, type ScheduleEvent } from "@/blocks/schedule/layout";
import { formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** A day's events as a list: when, a dot of the event's tone, what. The form a schedule takes where a grid does not fit. */
export function AgendaList<Event extends ScheduleEvent>({
  events,
  onEventOpen,
  emptyLabel = "Nothing scheduled",
  className,
}: {
  events: Event[];
  onEventOpen?: (event: Event) => void;
  emptyLabel?: string;
  className?: string;
}) {
  if (events.length === 0) return <p className={cn("px-2 py-3 text-sm text-ink-tertiary", className)}>{emptyLabel}</p>;
  return (
    <ul className={cn("flex flex-col", className)}>
      {events.map((event) => {
        const content = (
          <>
            <span className="w-28 shrink-0 text-ink-tertiary tabular-nums">
              {isAllDay(event) ? "All day" : `${formatTime(event.start)} – ${formatTime(event.end)}`}
            </span>
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-tone-dot" />
            <span className="min-w-0 flex-1 truncate text-ink">{event.title}</span>
          </>
        );
        const row = "flex min-h-9 w-full items-center gap-2.5 rounded-md px-2 py-1 text-left text-sm";
        return (
          <li key={event.id} data-tone={event.tone ?? "info"}>
            {onEventOpen ? (
              <button
                type="button"
                onClick={() => onEventOpen(event)}
                className={cn(row, "outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-fill-hover focus-visible:shadow-(--shadow-focus)")}
              >
                {content}
              </button>
            ) : (
              <div className={row}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
