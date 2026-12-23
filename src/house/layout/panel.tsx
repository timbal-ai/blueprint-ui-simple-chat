import { BlockHeader } from "@/house/layout/block-header";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { ChevronRight } from "@/house/icons";
import { InfoTip } from "@/house/layout/info-tip";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";

/**
 * A titled card: the block a screen of several parts is made of. The title, an
 * optional «i» that says how the content is worked out, and an `aside` on the
 * right (a count, a total, a switch, a link), and an optional `toolbar` row
 * under it. The body is flush: a table, a list or a chart runs to the card's
 * edges; text of your own takes `px-4 pb-4`.
 *
 * A the base table inside it is `variant="flat"`; a base component that
 * draws its own card (a tracker, a chart with its title) goes on the page
 * beside the panels, never inside one.
 */
export function Panel({
  title,
  blockTitle,
  hint,
  href,
  aside,
  searchBar,
  toolbar,
  children,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  blockTitle?: boolean;
  /** How the numbers are computed, or what the block is for. Behind the «i». */
  hint?: ReactNode;
  /** The screen the block is a summary of: the title becomes its link. */
  href?: string;
  aside?: ReactNode;
  /** The list's search bar. It shares a wide header and leads on a narrow card. */
  searchBar?: ReactNode;
  /** A row of controls under the title that filter the block: a search, a select, chips (`Toolbar`). */
  toolbar?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  const head = blockTitle ? <BlockHeader title={title} /> : (
    <div className="flex min-w-0 items-center gap-1">
      <h2 className="text-heading font-semibold text-balance wrap-anywhere text-ink">{title}</h2>
      {href ? <ChevronRight aria-hidden className="size-3.5 shrink-0 text-icon-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" /> : null}
    </div>
  );
  return (
    // Only the body is clipped to the card's corners: a menu opened from the title row or the toolbar is never cut.
    <section className={cn("flex min-w-0 flex-col rounded-(--r-card) bg-card shadow-(--shadow-surface)", searchBar && "@container/panel", className)}>
      <div className={cn("flex min-h-12 items-center justify-between gap-3 px-4 py-2.5", searchBar && "flex-wrap")}>
        <div className={cn("flex min-w-0 flex-1 items-center gap-1.5", searchBar && "wrap-anywhere @2xl/panel:max-w-1/3 @2xl/panel:flex-initial")}>
          {href ? (
            <Link to={href} className="group min-w-0 rounded-md outline-none focus-visible:shadow-(--shadow-focus)">
              {head}
            </Link>
          ) : (
            head
          )}
          {hint ? <InfoTip label={typeof title === "string" ? title : words.layout.detail}>{hint}</InfoTip> : null}
        </div>
        {aside ? <div className="flex shrink-0 items-center gap-1.5 text-xs text-ink-tertiary">{aside}</div> : null}
        {searchBar ? <div className="order-first min-w-0 basis-full @2xl/panel:order-last @2xl/panel:flex-1">{searchBar}</div> : null}
      </div>
      {toolbar ? <div className="relative z-10 px-4 pb-3">{toolbar}</div> : null}
      <div className={cn("flex min-w-0 flex-1 flex-col overflow-hidden rounded-b-(--r-card)", bodyClassName)}>{children}</div>
    </section>
  );
}

/** The one line a panel says when it has nothing to show. */
export function PanelEmpty({ children }: { children: ReactNode }) {
  return <p className="px-4 pb-4 text-body text-ink-tertiary">{children}</p>;
}

/** A chapter of a long page: a small title over a run of panels. */
export function SectionHeading({ title, hint, children }: { title: string; hint?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 px-1 pt-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <h2 className="text-heading font-semibold text-ink">{title}</h2>
        {hint ? <InfoTip label={title}>{hint}</InfoTip> : null}
      </div>
      {children ? <div className="shrink-0">{children}</div> : null}
    </div>
  );
}
