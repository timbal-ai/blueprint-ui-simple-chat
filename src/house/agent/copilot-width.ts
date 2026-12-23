import { useCallback, useMemo, useState, type CSSProperties } from "react";

import { storageKey } from "@/lib/storage";

/** How narrow and how wide a person can make the docked chat, and what the page always keeps beside it (the rail included). */
export const COPILOT_WIDTH = { min: 320, max: 760, page: 640 };

/** The widest it can be in a window: never so wide that the page under it stops being readable. */
export const widestIn = (viewport: number) => Math.max(COPILOT_WIDTH.min + 48, Math.min(COPILOT_WIDTH.max, viewport - COPILOT_WIDTH.page));

export const clampCopilotWidth = (value: number, viewport: number) => Math.round(Math.min(widestIn(viewport), Math.max(COPILOT_WIDTH.min, value)));

const KEY = storageKey("copilot-width");

function stored(): number | null {
  try {
    const value = Number(window.localStorage.getItem(KEY));
    return Number.isFinite(value) && value >= COPILOT_WIDTH.min ? Math.min(value, COPILOT_WIDTH.max) : null;
  } catch {
    return null;
  }
}

/** The docked chat's width: a person's own once they drag its seam, else the stylesheet's (`null`). */
export function useCopilotWidth() {
  const [width, setState] = useState(stored);
  const [resizing, setResizing] = useState(false);
  const setWidth = useCallback((next: number | null) => {
    const value = next === null ? null : clampCopilotWidth(next, window.innerWidth);
    setState(value);
    try {
      if (value === null) window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, String(value));
    } catch {
      // Storage blocked: the width holds for this page view.
    }
  }, []);
  // The window may be narrower than when it was dragged: the limit is the stylesheet's to keep.
  const style = useMemo(
    () => (width === null ? undefined : ({ "--copilot-width": `min(${width}px, max(${COPILOT_WIDTH.min + 48}px, 100vw - ${COPILOT_WIDTH.page}px))` }) as CSSProperties),
    [width],
  );
  return { width, style, resizing, setWidth, setResizing };
}
