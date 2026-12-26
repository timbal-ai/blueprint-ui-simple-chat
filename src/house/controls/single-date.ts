import { useLayoutEffect, useState, type CSSProperties } from "react";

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

const calendarWidth = (field: number) => Math.min(360, Math.max(304, field));

/**
 * Where a calendar in the flow of a dialog goes when its field is narrower than a month, as in a row of two:
 * the width it has anywhere else, taken from the row, and never past what clips it. From the field's left
 * edge when it fits there, else up to the right one.
 */
export function inlinePlace(field: { left: number; width: number }, frame: { left: number; right: number }) {
  const width = Math.min(calendarWidth(field.width), frame.right - frame.left);
  if (width <= field.width) return undefined;
  const left = Math.max(frame.left, Math.min(field.left, frame.right - width));
  return { width, marginLeft: left - field.left };
}

/** The nearest box around the field that cuts or scrolls what does not fit: the dialog's body, or the dialog itself. */
function frameOf(button: HTMLElement) {
  let frame = button.parentElement!;
  while (frame.tagName !== "DIALOG" && frame.parentElement && getComputedStyle(frame).overflowX === "visible") frame = frame.parentElement;
  return frame;
}

function measureInline(button: HTMLElement, frame: HTMLElement): CSSProperties | undefined {
  const { paddingLeft, paddingRight } = getComputedStyle(frame);
  const edge = frame.getBoundingClientRect().left + frame.clientLeft;
  const place = inlinePlace(
    { left: button.getBoundingClientRect().left, width: button.offsetWidth },
    { left: edge + parseFloat(paddingLeft), right: edge + frame.clientWidth - parseFloat(paddingRight) },
  );
  return place && { ...place, paddingInline: `clamp(0.25rem, ${place.width / 2}px - 8.75rem, 0.75rem)` };
}

export function useSingleDate(selected: string | undefined, bounds: ReturnType<typeof dateBounds>, disabled: boolean) {
  const [position, setPosition] = useState<{ inline: boolean; width: number }>();
  const [active, setActive] = useState<string>();
  const [place, setPlace] = useState<CSSProperties>();
  const open = !!position && !disabled;
  const anchor = useAnchor(open, () => setPosition(undefined), "left", position?.width);
  const now = today();
  const cursor = clampDay(active ?? selected ?? now, bounds);

  const inline = open && position.inline;
  useLayoutEffect(() => {
    const button = anchor.trigger.current;
    if (!inline || !button) return;
    const frame = frameOf(button);
    const observer = new ResizeObserver(() => setPlace(measureInline(button, frame)));
    observer.observe(frame);
    observer.observe(button);
    return () => observer.disconnect();
  }, [anchor.trigger, inline]);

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
    const inline = !!button.closest("dialog");
    setPlace(inline ? measureInline(button, frameOf(button)) : undefined);
    setPosition({ inline, width: calendarWidth(button.offsetWidth) });
  }

  function close() {
    setPosition(undefined);
    anchor.trigger.current?.focus();
  }

  return {
    anchor, open, inline, style: inline ? place : anchor.style, now, cursor, show, close,
    move: setActive,
    turn: (step: number) => setActive(clampDay(shiftMonth(cursor, step), bounds)),
  };
}
