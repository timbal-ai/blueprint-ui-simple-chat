import type { ReactNode } from "react";

import { BlockStates } from "@/blocks/block-states";
import type { BlockStateProps } from "@/blocks/state";
import { addDays, formatDate, formatRelative, formatShortDate, formatTime, isSameDay, startOfDay } from "@/lib/dates";
import { Button } from "@/ui/button";
import { Skeleton } from "@/ui/skeleton";
import type { Tone } from "@/ui/tone";

export interface ActivityItem {
  id: string;
  at: Date;
  /** Who did it. Leave it out for something the system did. */
  actor?: string;
  /** What happened, as a short phrase that reads after the actor: "approved the invoice". */
  summary: ReactNode;
  /** A second line: the comment, the old and new value. */
  detail?: ReactNode;
  /** Colours the marker when the event is a state: done, failed, needs attention. */
  tone?: Tone;
}

export interface ActivityFeedProps extends BlockStateProps {
  /** Newest first. */
  items: ActivityItem[];
  /** There is more history than what is shown. */
  hasMore?: boolean;
  /** Called by "Show earlier". */
  onLoadMore?: () => void;
  /** "Now", for the day headers and the relative times. Defaults to the current time. */
  now?: Date;
}

function dayLabel(day: Date, now: Date) {
  if (isSameDay(day, now)) return "Today";
  if (isSameDay(day, addDays(now, -1))) return "Yesterday";
  return day.getFullYear() === now.getFullYear() ? formatShortDate(day) : formatDate(day);
}

/**
 * What happened to something, newest first: a thin rail of events grouped by
 * day, each with who, what and when. The audit trail of a record, the log of
 * a run, the history of an account.
 *
 * @avoid A conversation with an agent: that is `ChatThread`. Things waiting
 *   for an action: that is `ActionList`.
 * @example
 * <ActivityFeed
 *   items={events.data ?? []}
 *   loading={events.isLoading}
 *   error={events.blockError}
 *   empty={{ title: "No activity yet" }}
 * />
 */
export function ActivityFeed({ items, hasMore, onLoadMore, now = new Date(), loading, error, empty }: ActivityFeedProps) {
  const days: { day: Date; items: ActivityItem[] }[] = [];
  for (const item of items) {
    const last = days[days.length - 1];
    if (last && isSameDay(last.day, item.at)) last.items.push(item);
    else days.push({ day: startOfDay(item.at), items: [item] });
  }

  return (
    <BlockStates
      loading={loading}
      error={error}
      empty={empty}
      isEmpty={items.length === 0}
      skeleton={
        <div className="flex flex-col gap-4 py-1">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="size-2 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-12" />
            </div>
          ))}
        </div>
      }
    >
      <div data-slot="activity-feed" className="flex flex-col gap-4">
        {days.map(({ day, items: dayItems }) => (
          <section key={day.getTime()} className="flex flex-col gap-1">
            <h3 className="text-xs font-medium text-ink-tertiary">{dayLabel(day, now)}</h3>
            <ol className="relative flex flex-col before:absolute before:top-3 before:bottom-3 before:left-[3.5px] before:w-px before:bg-hairline">
              {dayItems.map((item) => (
                <li key={item.id} data-tone={item.tone} className="relative flex gap-3 py-1.5 pl-5">
                  <span
                    aria-hidden
                    className={
                      item.tone
                        ? "absolute top-3 left-0 size-2 rounded-full bg-tone-dot ring-2 ring-card"
                        : "absolute top-3 left-0 size-2 rounded-full bg-ink-disabled ring-2 ring-card"
                    }
                  />
                  <div className="min-w-0 flex-1 text-sm text-ink-secondary">
                    <p className="text-pretty">
                      {item.actor ? <span className="font-medium text-ink">{item.actor} </span> : null}
                      {item.summary}
                    </p>
                    {item.detail ? <div className="mt-0.5 text-ink-tertiary">{item.detail}</div> : null}
                  </div>
                  <time
                    dateTime={item.at.toISOString()}
                    title={`${formatDate(item.at)}, ${formatTime(item.at)}`}
                    className="shrink-0 text-xs leading-5.5 text-ink-tertiary tabular-nums"
                  >
                    {isSameDay(item.at, now) ? formatRelative(item.at, now) : formatTime(item.at)}
                  </time>
                </li>
              ))}
            </ol>
          </section>
        ))}
        {hasMore && onLoadMore ? (
          <Button variant="ghost" size="sm" className="self-start" onClick={onLoadMore}>
            Show earlier
          </Button>
        ) : null}
      </div>
    </BlockStates>
  );
}
