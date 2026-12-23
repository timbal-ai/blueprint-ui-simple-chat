import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Escape closes what is open, and only that: the key is caught before it
 * reaches anything under (a sheet, a dialog, a selection), so one press
 * closes one layer.
 */
export function useEscape(active: boolean, onEscape: () => void) {
  const latest = useRef(onEscape);
  useLayoutEffect(() => {
    latest.current = onEscape;
  });
  useEffect(() => {
    if (!active) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      latest.current();
    };
    document.addEventListener("keydown", key, true);
    return () => document.removeEventListener("keydown", key, true);
  }, [active]);
}
