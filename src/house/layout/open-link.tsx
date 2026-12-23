import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";
import { ArrowUpRight } from "@/house/icons";

/**
 * The quiet way from a summary into the page that explores it: a small glyph
 * at the end of a card's title row (a `Panel`'s `aside`), named by its tooltip.
 * A link, so it opens in a new tab like any other.
 */
export function OpenLink({ to, label, className }: { to: string; label: string; className?: string }) {
  return (
    <Tooltip content={label}>
      <Link
        to={to}
        aria-label={label}
        className={cn("grid size-6 shrink-0 place-items-center rounded-full text-icon-muted outline-none transition-colors hover:bg-fill-hover hover:text-ink focus-visible:shadow-(--shadow-focus)", className)}
      >
        <ArrowUpRight aria-hidden className="size-4" />
      </Link>
    </Tooltip>
  );
}
