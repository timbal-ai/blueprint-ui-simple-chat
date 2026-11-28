import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const WIDTH = { wide: "max-w-(--sheet-max)", reading: "max-w-3xl", form: "max-w-2xl" } as const;

/**
 * The scrolling column of a page: the sheet's padding and the column every
 * page shares with the shell header. Archetypes build on it; a page that fits
 * no archetype starts here.
 *
 * `width` is `wide` for tables, boards and charts, `reading` for a document,
 * `form` for a column of fields.
 */
export function PageBody({
  width = "wide",
  className,
  children,
}: {
  width?: keyof typeof WIDTH;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-slot="page" data-page-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className={cn("mx-auto flex w-full flex-col gap-6 px-(--sheet-pad) pt-2 pb-10", WIDTH[width], className)}>
        {children}
      </div>
    </div>
  );
}

/**
 * The frame of a page whose content fills the sheet and scrolls inside itself
 * (a board, a map, a calendar, a conversation) instead of the page scrolling.
 * `bleed` drops the padding, for content that runs to the sheet's edges.
 */
export function PageFill({ bleed = false, className, children }: { bleed?: boolean; className?: string; children: ReactNode }) {
  return (
    <div
      data-slot="page"
      className={cn("mx-auto flex min-h-0 w-full flex-1 flex-col", bleed ? null : "max-w-(--sheet-max) gap-3 px-(--sheet-pad) pt-2 pb-4", className)}
    >
      {children}
    </div>
  );
}
