import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

import { COPILOT_WIDTH, widestIn } from "@/house/agent/copilot-width";
import { words } from "@/house/locale";

/**
 * The seam between the page and the docked chat, as a handle: drag it to set
 * the chat's width, double-click to go back to its own. From the keyboard the
 * arrows move it 16px, Home and End take it to its limits.
 */
export function CopilotResizer({ width, style, resizing, sheet, onWidth, onResizing }: {
  width: number | null;
  style?: CSSProperties;
  resizing: boolean;
  /** The card, for the width it has before anyone drags. */
  sheet: RefObject<HTMLElement | null>;
  onWidth: (width: number | null) => void;
  onResizing: (resizing: boolean) => void;
}) {
  const drag = useRef<{ x: number; width: number } | null>(null);
  const now = () => sheet.current?.offsetWidth ?? width ?? COPILOT_WIDTH.min;

  // At its own width the stylesheet decides, so what is announced is read from the card.
  const [own, setOwn] = useState<number>(COPILOT_WIDTH.min);
  useLayoutEffect(() => {
    const card = sheet.current;
    if (width !== null || !card) return;
    const read = new ResizeObserver(() => setOwn(card.offsetWidth));
    read.observe(card);
    return () => read.disconnect();
  }, [sheet, width]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, width: now() };
    onResizing(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (start && event.clientX !== start.x) onWidth(start.width + start.x - event.clientX);
  };
  const onPointerEnd = () => {
    drag.current = null;
    onResizing(false);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = { ArrowLeft: now() + 16, ArrowRight: now() - 16, Home: COPILOT_WIDTH.min, End: COPILOT_WIDTH.max }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onWidth(next);
  };

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={words.agent.resize}
      aria-valuemin={COPILOT_WIDTH.min}
      aria-valuemax={widestIn(window.innerWidth)}
      aria-valuenow={width ?? own}
      data-slot="copilot-resizer"
      data-resizing={resizing || undefined}
      style={style}
      // Nothing on the page selects while the seam is held.
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
      onDoubleClick={() => onWidth(null)}
      onKeyDown={onKeyDown}
    />
  );
}
