import { useLayoutEffect, useRef, useState } from "react";
import { readOrigin } from "@/lib/list-return";

/** Restore the preview before useListReturn looks for its link to focus. */
export function previewOnReturn<T extends { id: string }>(rows: readonly T[], rowHref?: (row: T) => string) {
  if (!rowHref || typeof window === "undefined") return;
  const { pathname, search } = window.location;
  const state = window.history.state;
  const left = readOrigin(state?.restore, pathname) ?? readOrigin(state?.usr?.restore, pathname);
  if (left && left.search === search) return rows.find((row) => rowHref(row) === left.opened)?.id;
}

/** Follow the grid's actual container breakpoint, including when the copilot docks. */
export function useBeside(routed: boolean) {
  const grid = useRef<HTMLDivElement>(null);
  const [beside, setBeside] = useState(false);
  useLayoutEffect(() => {
    const node = grid.current;
    if (!routed || !node) return;
    const measure = () => setBeside(getComputedStyle(node).gridTemplateColumns.includes(" "));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [routed]);
  return { grid, beside: !routed || beside };
}
