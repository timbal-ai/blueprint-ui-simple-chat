import type { ReactNode } from "react";

import { num } from "@/house/format";
import { cn } from "@/lib/utils";
import "@/styles/workspace.css";

/**
 * Two or three working columns that share one frame: every header is one
 * line of the same height, every edge is a hairline from top to bottom, and
 * each column scrolls inside itself. Nothing in it floats, so nothing in it
 * can start a little higher than its neighbour.
 *
 * It fills the sheet: put it straight in `<PageFill bleed>`. What goes in a
 * pane loses its own card (the pane is the card), so a block and a few lines
 * of text keep the same left edge.
 *
 *   <PageFill bleed>
 *     <ScreenHeader … />
 *     <Workspace>
 *       <Pane size="list" title="For today" count={4}><GroupedList … /></Pane>
 *       <Pane title={deal.company} acts={…}>…</Pane>
 *       <Pane size="side" title="Reply" acts={…}>…</Pane>
 *     </Workspace>
 *   </PageFill>
 */
export function Workspace({ children, className }: { children: ReactNode; className?: string }) {
  return <div data-slot="workspace" className={cn("workspace", className)}>{children}</div>;
}

export interface PaneProps {
  /** Left out where the pane is the whole page: the page's header has already named it. */
  title?: ReactNode;
  /** How many the list holds, quiet beside its title. */
  count?: number;
  /** One short fact after the title, on its line. */
  line?: ReactNode;
  /** At the right of the header: the pane's one act, and the quiet ones before it. */
  acts?: ReactNode;
  /** `list` is who is next, `side` the work beside the case (an answer), `facts` what is only read. The pane without a size takes the rest: it leads. */
  size?: "list" | "side" | "facts";
  /** The content brings its own inset to the edges (a table, a block). A `GroupedList` goes in without it: `list` panes seat its rows. */
  flush?: boolean;
  /** Where one column fits, this pane is not drawn: the case has its own route, or the list is the page. */
  narrow?: "hide";
  children: ReactNode;
  className?: string;
}

export function Pane({ title, count, line, acts, size, flush = false, narrow, children, className }: PaneProps) {
  return (
    <section data-slot="pane" data-size={size ?? "main"} data-narrow={narrow} className={cn("workspace-pane", className)}>
      {title || acts ? <header className="workspace-head">
        <div className="flex min-w-0 items-baseline gap-2">
          {title ? <h2 className={cn("truncate text-ink", size ? "text-heading font-medium" : "text-title font-semibold")}>{title}</h2> : null}
          {count === undefined ? null : <span className="text-body text-ink-secondary tabular-nums">{num(count)}</span>}
          {line ? <span className="truncate text-body text-ink-secondary">{line}</span> : null}
        </div>
        {acts ? <div className="flex shrink-0 items-center gap-1.5">{acts}</div> : null}
      </header> : null}
      <div data-slot="pane-body" data-flush={flush || undefined} className={cn("workspace-body", size === "list" && !flush && "workspace-rows")}>{children}</div>
    </section>
  );
}

/** A part of a pane under a hairline that crosses it. Its title is a label, not a second heading; its acts sit on that line. */
export function PaneSection({ title, acts, flush = false, children }: { title?: ReactNode; acts?: ReactNode; flush?: boolean; children: ReactNode }) {
  return (
    <section data-slot="pane-section" data-flush={flush || undefined} className="workspace-section">
      {title || acts ? (
        <div className="workspace-label">
          {title ? <h3 className="text-xs font-medium text-ink-secondary">{title}</h3> : null}
          {acts}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** Facts read at a glance, on one line with one gap: a label over its value. */
export function PaneFacts({ facts }: { facts: readonly (readonly [label: string, value: ReactNode])[] }) {
  return (
    <dl className="workspace-facts">
      {facts.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-ink-secondary">{label}</dt>
          <dd className="truncate text-sm font-medium text-ink tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
