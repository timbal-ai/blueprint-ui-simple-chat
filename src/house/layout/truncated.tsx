import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";

/**
 * A line of a cell that is cut with an ellipsis when it does not fit. Under
 * the pointer it says itself whole, in the house's tooltip card, and only when
 * it is actually cut: a short name has nothing to add. Give it the width
 * (`max-w-32`) and the type; it brings `truncate` and the rest. In a table on
 * a wide page the width grows with the table (`styles/table.css`).
 */
export function Truncated({ text, children, className }: { text: string; children?: ReactNode; className?: string }) {
  const [cut, setCut] = useState(false);
  return (
    <Tooltip content={text} disabled={!cut} className="w-fit max-w-full min-w-0">
      <span className={cn("block truncate", className)} onMouseEnter={(event) => setCut(event.currentTarget.scrollWidth > event.currentTarget.clientWidth + 1)}>
        {children ?? text}
      </span>
    </Tooltip>
  );
}
