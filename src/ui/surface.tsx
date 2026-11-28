import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The frame a region of the page sits in: the table's frame (12px, one firm
 * edge, the card fill), with an optional header row. One frame per region:
 * never put a `Surface` inside a `Surface`, and never wrap a table in one,
 * since a table draws this frame itself.
 */
function Surface({
  title,
  description,
  actions,
  flush = false,
  className,
  children,
}: {
  /** What the region is. Sentence case, no full stop. */
  title?: ReactNode;
  /** One line of live values under the title: a count, a range. */
  description?: ReactNode;
  /** Controls that act on the whole region, on the right of the header. */
  actions?: ReactNode;
  /** Drop the body's padding, for rows or media that run to the frame's edge. */
  flush?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const hasHeader = Boolean(title ?? actions);
  return (
    <section
      data-slot="surface"
      className={cn("flex min-w-0 flex-col overflow-hidden rounded-xl border border-table-border bg-card", className)}
    >
      {hasHeader ? (
        <header className="flex min-h-12 shrink-0 items-center justify-between gap-3 px-5 pt-3">
          <div className="min-w-0">
            {title ? <h2 className="truncate text-sm font-medium text-ink">{title}</h2> : null}
            {description ? <p className="truncate text-xs text-ink-tertiary">{description}</p> : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cn("min-h-0 min-w-0 flex-1", flush ? null : hasHeader ? "px-5 pt-3 pb-5" : "p-5")}>{children}</div>
    </section>
  );
}

export { Surface };
