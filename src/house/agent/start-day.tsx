import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Check } from "@/house/icons";
import { cn } from "@/lib/utils";
import "@/styles/start-page.css";

export interface DayStop {
  id: string;
  /** Its hour, already written: `time(stop.at)`. */
  at: string;
  title: string;
  /** Who or where, in one grey line. */
  note?: string;
  /** Where its record is. */
  to?: string;
  /** `past` steps back, `now` opens up; what is left has none. */
  when?: "past" | "now";
  /** What this hour needs to see or settle: a list to tick, a person, a small chart. Under the title, no frame around it. */
  children?: ReactNode;
}

/**
 * The day from the first hour to the last, for the `day` opening of `StartPage`: one line down the page, what has
 * passed in grey, the hour it is now open with what it needs, and what is left. For a day somebody lives in order:
 * a round, a shoot, an event. Hours that overlap between people or rooms are `ResourceTimeline`'s.
 */
export function StartDay({ label, stops, className }: { label: string; stops: readonly DayStop[]; className?: string }) {
  return (
    <ol aria-label={label} className={cn("start-day", className)}>
      {stops.map((stop) => (
        <li key={stop.id} data-when={stop.when} aria-current={stop.when === "now" ? "time" : undefined}>
          <time className="text-body text-ink-secondary tabular-nums">{stop.at}</time>
          <span aria-hidden className="start-dot">
            {stop.when === "past" ? <Check /> : null}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className={cn("font-medium text-pretty", stop.when === "now" ? "text-title text-ink-strong" : stop.when === "past" ? "text-body text-ink-secondary" : "text-body text-ink")}>
              {stop.to ? (
                <Link to={stop.to} className="rounded-lg outline-none hover:underline focus-visible:shadow-(--shadow-focus)">
                  {stop.title}
                </Link>
              ) : (
                stop.title
              )}
            </p>
            {stop.note ? <p className="text-body text-ink-secondary">{stop.note}</p> : null}
            {stop.children ? <div className="mt-3 min-w-0">{stop.children}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
