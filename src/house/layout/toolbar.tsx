import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The row of controls over a screen's content: the table's bar (or a
 * toolbar's own controls, `FilterSelect`), and at the right what acts on the
 * whole view (a view switch, an export). Where the row runs out of width it
 * wraps: it never scrolls, because a scroller would cut the menus that open
 * from it.
 */
export function Toolbar({ children, end, className }: { children: ReactNode; end?: ReactNode; className?: string }) {
  return (
    <div className={cn("view-toolbar flex min-w-0 flex-wrap items-center gap-2", className)}>
      {children}
      {end ? <div className="ml-auto flex shrink-0 items-center gap-2">{end}</div> : null}
    </div>
  );
}
