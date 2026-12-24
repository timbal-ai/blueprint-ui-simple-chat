import { useCallback, type ComponentProps } from "react";

import { holdWidth } from "@/house/layout/held-width";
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
 * As wide as the page, it keeps its content the width it has with the copilot
 * closed: the docked panel covers the end of it and nothing inside is laid out
 * again (`held-width.ts`).
 *
 * `y` lets the same frame scroll down too, for a sheet whose head and first
 * column stay put on both axes. Before reaching for it, try the content first:
 * a cut line, a column that steps out, a row that wraps.
 */
export function SideScroll({ y = false, className, ref, ...props }: ComponentProps<"div"> & { y?: boolean }) {
  const attach = useCallback(
    (frame: HTMLDivElement) => {
      const letGo = holdWidth(frame);
      const given = typeof ref === "function" ? ref(frame) : undefined;
      if (ref && typeof ref === "object") ref.current = frame;
      return () => {
        letGo();
        if (typeof given === "function") given();
        else if (typeof ref === "function") ref(null);
        else if (ref) ref.current = null;
      };
    },
    [ref],
  );
  return <div ref={attach} data-slot="side-scroll" className={cn("min-w-0 overflow-x-auto", y ? "overflow-y-auto" : "overflow-y-hidden", className)} {...props} />;
}
