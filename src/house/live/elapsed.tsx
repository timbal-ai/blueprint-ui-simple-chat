import { clock } from "@/house/format";
import { useNow } from "@/house/live/use-now";
import { cn } from "@/lib/utils";

/**
 * How long something has been waiting, running: "04:12", ticking each
 * second, in tabular figures so a column of them does not jitter. Past `warn`
 * minutes the figure turns amber, past `alert` red: the word beside it (a
 * label, the row's state) still says what it is. The ground stays neutral.
 *
 *   <Elapsed since={call.queued_at} label="Waiting" warn={2} alert={5} />
 */
export function Elapsed({
  since,
  label,
  warn,
  alert,
  className,
}: {
  /** When the wait began: an ISO instant or ms. */
  since: string | number;
  /** A word before the clock: "Waiting". */
  label?: string;
  /** Minutes after which the clock is amber. */
  warn?: number;
  /** Minutes after which the clock is red. */
  alert?: number;
  className?: string;
}) {
  const now = useNow();
  const start = typeof since === "number" ? since : new Date(since).getTime();
  const ms = Math.max(0, now - start);
  const minutes = ms / 60_000;
  const tone = alert !== undefined && minutes >= alert ? "danger" : warn !== undefined && minutes >= warn ? "warning" : undefined;
  return (
    <span className={cn("inline-flex items-baseline gap-1.5 whitespace-nowrap", className)}>
      {label ? <span className="text-ink-secondary">{label}</span> : null}
      <time dateTime={`PT${Math.floor(ms / 1000)}S`} data-tone={tone} className={cn("font-medium tabular-nums", tone ? "text-tone-fg" : "text-ink")}>
        {clock(ms)}
      </time>
    </span>
  );
}
