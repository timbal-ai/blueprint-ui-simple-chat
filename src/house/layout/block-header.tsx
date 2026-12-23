import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface BlockHeaderProps {
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  title: ReactNode;
  /** One line under the title: whose it is, the span, what it covers. */
  line?: ReactNode;
  /** A glyph for what the block is about, drawn in a small tile; or an avatar, passed as it is with `bare`. */
  mark?: ReactNode;
  bare?: boolean;
  /** How it stands, beside the title: a `StatusBadge`. */
  state?: ReactNode;
  /** At the right: the acts, or the one figure the block is read for. */
  aside?: ReactNode;
  className?: string;
}

/**
 * The top of a block, the same in every block: what it is, the largest words
 * in it, with its mark before, its state beside and its acts at the right. On
 * a narrow block the acts go under the title.
 */
export function BlockHeader({ page, title, line, mark, bare = false, state, aside, className }: BlockHeaderProps) {
  if (page) return line || state || aside ? (
    <header className={cn("flex flex-wrap items-center gap-2 text-body text-ink-secondary", className)}>
      {line && <div>{line}</div>}
      {state}
      {aside && <div className="ml-auto flex min-w-0 flex-wrap items-center gap-2">{aside}</div>}
    </header>
  ) : null;
  return (
    <header className={cn("flex flex-wrap items-start justify-between gap-x-4 gap-y-3", className)}>
      <div className="flex min-w-0 items-center gap-3">
        {mark ? (
          <span aria-hidden className={bare ? "shrink-0" : "grid size-10 shrink-0 place-items-center rounded-xl border border-hairline bg-card text-ink-secondary [&_svg]:size-5"}>
            {mark}
          </span>
        ) : null}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {title !== null && <h2 className="text-title font-semibold wrap-anywhere text-ink">{title}</h2>}
            {state}
          </div>
          {line ? <p className="text-body text-ink-secondary">{line}</p> : null}
        </div>
      </div>
      {aside ? <div className="flex shrink-0 items-center gap-2">{aside}</div> : null}
    </header>
  );
}
