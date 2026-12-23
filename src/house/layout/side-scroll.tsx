import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * The one frame a screen may move sideways: what is wider than its column by
 * nature (a month on days, a strip of stages, a row of acts that does not
 * wrap) sits in it, and nothing else does. The page itself never moves
 * sideways and no bar is drawn: the trackpad, the shift-wheel, touch and the
 * arrow keys move it, and a fade on the side that has more says so
 * (`src/shell/scroll-edges.ts` finds every sideways frame, skips a sticky
 * first column and fades with the surface behind).
 *
 * `y` lets the same frame scroll down too, for a sheet whose head and first
 * column stay put on both axes. Before reaching for it, try the content first:
 * a cut line, a column that steps out, a row that wraps.
 */
export function SideScroll({ y = false, className, ...props }: ComponentProps<"div"> & { y?: boolean }) {
  return <div data-slot="side-scroll" className={cn("min-w-0 overflow-x-auto", y ? "overflow-y-auto" : "overflow-y-hidden", className)} {...props} />;
}
