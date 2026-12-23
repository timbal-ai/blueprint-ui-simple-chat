import type { ReactNode } from "react";

import { Info } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";

/**
 * The «i» beside a title or a number: how it is computed, what it counts.
 * The screen stays quiet and the explanation is one hover (or one Tab) away.
 * It opens above, so the number it sits over stays in sight beside it.
 */
export function InfoTip({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <Tooltip size="md" title={label} content={children} placement="top">
      <button
        type="button"
        aria-label={words.layout.whatIs(label)}
        className={cn("grid size-5 shrink-0 place-items-center rounded-full text-icon-muted outline-none transition-colors hover:text-ink focus-visible:shadow-(--shadow-focus)", className)}
      >
        <Info aria-hidden className="size-3.5" />
      </button>
    </Tooltip>
  );
}
