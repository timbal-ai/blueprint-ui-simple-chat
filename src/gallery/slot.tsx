import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

/**
 * A stand-in for whatever a page puts in an archetype's slot: a dashed
 * outline with the slot's name. `rows` gives it the height content would
 * have; `fill` makes it take the room it is given.
 */
export function Slot({ name, rows = 2, fill = false, className }: { name: string; rows?: number; fill?: boolean; className?: string }) {
  return (
    <div
      style={{ "--rows": rows } as CSSProperties}
      className={cn(
        "flex min-h-[calc(var(--rows)*1.75rem)] items-center justify-center rounded-lg border border-dashed border-table-border bg-surface-sunken px-3 text-xs font-medium text-ink-tertiary",
        fill && "min-h-0 flex-1",
        className,
      )}
    >
      {name}
    </div>
  );
}

/** The sheet an archetype is mounted in, at a demo's size. */
export function SheetFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-hairline bg-card", className)}>{children}</div>;
}
