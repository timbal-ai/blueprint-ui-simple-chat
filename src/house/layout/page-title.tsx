import type { ReactNode } from "react";

import { Info } from "@/house/icons";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";

/**
 * The one large title of the house: a screen's in the header's title form
 * (the shell's frame draws it, `PageBody` in a centred column) and a record's
 * at the top of its own page (`RecordPage`). The title is 28 px at weight
 * 500. Its «i» explains it; a live value or the record's line goes below.
 *
 * It is the page's `<h1>`: the bar hides its own heading while it shows.
 */
export function PageTitle({
  title,
  hint,
  description,
  media,
  as: Heading = "h1",
  children,
  className,
}: {
  title: string;
  /** An embedded preview sits under the page's own heading. */
  as?: "h1" | "h2";
  /** What the title means or how it is computed, behind an «i». */
  hint?: string;
  /** One line of live values under the title ("3 overdue"). */
  description?: string;
  /** A glyph or a thumbnail before the title, in a 40 px tile: what kind of thing it is. */
  media?: ReactNode;
  /** The record's lines under the title: its state and one line, a notice. */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div data-slot="page-title" className={cn("flex min-w-0 items-start gap-3.5 pt-1.5 pb-1", className)}>
      {media ? (
        <span aria-hidden className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-fill text-icon [&_svg]:size-5">
          {media}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <Heading className="min-w-0 text-4xl font-medium text-balance wrap-anywhere text-ink-strong">{title}</Heading>
          {hint ? (
            <Tooltip size="md" title={title} content={hint} placement="bottom">
              <button
                type="button"
                aria-label={words.layout.whatIs(title)}
                className="grid size-7 shrink-0 place-items-center rounded-full text-icon-muted outline-none transition-colors hover:text-ink focus-visible:shadow-(--shadow-focus)"
              >
                <Info aria-hidden className="size-4" />
              </button>
            </Tooltip>
          ) : null}
        </div>
        {description ? <Truncated text={description} className="text-body text-ink-secondary tabular-nums" /> : null}
        {children}
      </div>
    </div>
  );
}
