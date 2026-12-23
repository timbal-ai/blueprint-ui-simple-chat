import { useCallback, useState } from "react";

/** Match the block's container query, even inside a narrow pane on a wide screen. */
export function usePreview<T extends HTMLElement>(routed: boolean, minRem: number) {
  const [beside, setBeside] = useState(false);
  const frame = useCallback((node: T | null) => {
    if (!routed || !node || typeof ResizeObserver === "undefined") return;
    function measure(width: number) {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      setBeside(width >= minRem * rem);
    }
    // Resolve the first link before useListReturn restores keyboard focus.
    measure(node.clientWidth);
    const observer = new ResizeObserver(([entry]) => measure(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, [routed, minRem]);
  return { frame, direct: routed && !beside };
}
