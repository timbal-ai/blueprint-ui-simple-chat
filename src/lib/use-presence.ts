import { useEffect, useState } from "react";

/** `--menu-out-dur` in `styles/chrome.css`, and a frame to spare. */
const MENU_OUT_MS = 140;

/**
 * Keeps a surface mounted while it closes, so its closing transition can run
 * (`menu-pop` and `data-state` in `styles/chrome.css`). Opening is the
 * stylesheet's `@starting-style`; reopening mid-close turns the same
 * transition round.
 */
export function usePresence(open: boolean, exitMs = MENU_OUT_MS) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open || !mounted) return;
    const timer = window.setTimeout(() => setMounted(false), exitMs);
    return () => window.clearTimeout(timer);
  }, [open, mounted, exitMs]);

  return { mounted: open || mounted, state: open ? ("open" as const) : ("closed" as const) };
}
