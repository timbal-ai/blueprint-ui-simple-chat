import { useLayoutEffect, useState } from "react";

import { today } from "@/house/format";
import { dayOf } from "@/house/time/period";
import { clampDay, shiftMonth } from "./calendar-days";
import { useAnchor } from "./use-anchor";

export function localDay(value?: Date | null) {
  return value && Number.isFinite(value.getTime()) ? dayOf(value) : undefined;
}

// Leave room for the adjacent weeks when the grid reaches the last ISO year.
export function dateBounds(min?: Date, max?: Date) {
  return { min: localDay(min) ?? "1000-01-01", max: localDay(max) ?? "9998-12-31" };
}

export function useSingleDate(selected: string | undefined, bounds: ReturnType<typeof dateBounds>, disabled: boolean) {
  const [position, setPosition] = useState<{ inline: boolean; width: number }>();
  const [active, setActive] = useState<string>();
  const open = !!position && !disabled;
  const anchor = useAnchor(open, () => setPosition(undefined), "left", position?.width);
  const now = today();
  const cursor = clampDay(active ?? selected ?? now, bounds);

  useLayoutEffect(() => {
    // A portal is hidden until its anchor has measured the first layout.
    if (!open || !anchor.host) return;
    const panel = anchor.popup.current;
    // Keep month navigation repeatable without tabbing back after each turn.
    if (panel?.querySelector("button:focus:enabled:not([role='gridcell'])")) return;
    const cell = panel?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]');
    if (position?.inline) panel?.scrollIntoView({ block: "nearest" });
    cell?.focus({ preventScroll: true });
    cell?.scrollIntoView({ block: "nearest" });
  }, [anchor.host, anchor.popup, open, position, cursor]);

  function show() {
    const button = anchor.trigger.current;
    if (!button || disabled) return;
    setActive(selected ?? now);
    setPosition({
      inline: !!button.closest("dialog"),
      width: Math.min(360, Math.max(304, button.offsetWidth)),
    });
  }

  function close() {
    setPosition(undefined);
    anchor.trigger.current?.focus();
  }

  return {
    anchor, open, inline: position?.inline, now, cursor, show, close,
    move: setActive,
    turn: (step: number) => setActive(clampDay(shiftMonth(cursor, step), bounds)),
  };
}
