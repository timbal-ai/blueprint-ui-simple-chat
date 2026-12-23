import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

import { fieldPlace } from "@/house/menu/field-place";
import { cn } from "@/lib/utils";
import { usePresence } from "@/lib/use-presence";

const EDGE = 8;
const GAP = 2;
/** `--cover-dur` in `styles/chrome.css`, and a frame to spare. */
const COVER_MS = 300;

interface Place {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
  side: "top" | "bottom";
  /** Over a field: the field's own height, and the height of what the panel holds. */
  field?: number;
  content?: number;
}

/**
 * A menu that opens under an anchor and is never clipped: it is drawn in the
 * body (or the anchor's native dialog) at a fixed position, so no card or
 * scroller can cut it. It wears the one menu face (`menu-card` in
 * `styles/chrome.css`) and its motion
 * (`menu-pop`: it rises out of the anchor's side and stays mounted while it
 * closes). It keeps 8 px from the screen's edges (a phone's included), flips
 * above the anchor when the room below is short, scrolls inside itself when
 * the room runs out, and follows the anchor while the page scrolls.
 *
 * It hangs 2 px under the anchor's bottom edge and lines its left edge up with
 * `alignTo` when given (a bar's input: the menu opens where the typing is),
 * else with the anchor. `compact` is the table's measure: 26 px rows.
 *
 * With `coverField` the field itself opens: the panel starts as the field, in
 * its place, at its size and with its corners, and grows to what it holds
 * (`menu-cover`); it closes back into the field. Its one child is the content.
 *
 * The caller owns focus and keys, and may move focus in from the effect that
 * opens it; a press outside the panel and the anchor calls `onOutside`.
 */
export function FloatingPanel({
  anchor,
  alignTo,
  align = "start",
  open,
  width = 320,
  coverField = false,
  compact = false,
  className,
  children,
  onOutside,
  id,
  label,
}: {
  anchor: RefObject<HTMLElement | null>;
  /** Whose left edge the panel lines up with, when it is not the anchor's. */
  alignTo?: RefObject<HTMLElement | null>;
  /** Which edge of the anchor the panel lines up with: its left (the default) or its right. */
  align?: "start" | "end";
  open: boolean;
  width?: number;
  /** The panel is the anchor grown: same edges, same corners, over it. */
  coverField?: boolean;
  compact?: boolean;
  className?: string;
  children: ReactNode;
  onOutside?: () => void;
  id?: string;
  label?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const { mounted, state } = usePresence(open, coverField ? COVER_MS : undefined);
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);

  // showModal() makes everything outside the dialog inert, including portals
  // in the body. Resolve the host while the field is closed, before autofocus.
  useLayoutEffect(() => {
    setDialog(anchor.current?.closest("dialog") ?? null);
  }, [anchor]);

  const measure = useCallback(() => {
    const from = anchor.current;
    if (!from) return;
    const rect = from.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(width, vw - EDGE * 2);
    const edge = (alignTo?.current ?? from).getBoundingClientRect();
    const fromX = align === "end" ? edge.right - w : edge.left;
    const left = Math.min(Math.max(fromX, EDGE), Math.max(EDGE, vw - EDGE - w));
    const below = vh - rect.bottom - GAP - EDGE;
    const above = rect.top - GAP - EDGE;
    const wanted = panel.current?.scrollHeight ?? 0;
    const up = wanted > below && above > below;
    const over = coverField ? fieldPlace(rect, window.visualViewport ?? { width: vw, height: vh, offsetTop: 0, offsetLeft: 0 }, vh, EDGE) : null;
    // Before its first place the panel takes the field's height, so there is a size to grow from.
    if (over) panel.current?.style.setProperty("--field-h", `${rect.height}px`);
    const content = (panel.current?.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
    const next: Place = over
      ? { ...over, field: rect.height, content: Math.min(content, over.maxHeight) }
      : up
        ? { left, width: w, bottom: vh - rect.top + GAP, maxHeight: Math.max(120, above), side: "top" }
        : { left, width: w, top: rect.bottom + GAP, maxHeight: Math.max(120, below), side: "bottom" };
    setPlace((previous) =>
      previous &&
      previous.left === next.left &&
      previous.width === next.width &&
      previous.top === next.top &&
      previous.bottom === next.bottom &&
      previous.maxHeight === next.maxHeight &&
      previous.field === next.field &&
      previous.content === next.content
        ? previous
        : next,
    );
  }, [anchor, alignTo, align, width, coverField]);

  useLayoutEffect(() => {
    if (open) measure();
  }, [open, measure, children]);

  useEffect(() => {
    if (!open) return;
    const watch = () => measure();
    window.addEventListener("resize", watch);
    window.addEventListener("scroll", watch, true);
    const viewport = coverField ? window.visualViewport : null;
    viewport?.addEventListener("resize", watch);
    viewport?.addEventListener("scroll", watch);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(watch);
    if (anchor.current) observer?.observe(anchor.current);
    // Over a field the panel's own height is in motion: what it holds is what changes.
    const held = coverField ? panel.current?.firstElementChild : panel.current;
    if (held) observer?.observe(held);
    return () => {
      window.removeEventListener("resize", watch);
      window.removeEventListener("scroll", watch, true);
      viewport?.removeEventListener("resize", watch);
      viewport?.removeEventListener("scroll", watch);
      observer?.disconnect();
    };
  }, [open, measure, anchor, coverField]);

  useEffect(() => {
    if (!open || !onOutside) return;
    const down = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || panel.current?.contains(target) || anchor.current?.contains(target)) return;
      // The shell portals the list's draggable thumb outside the menu.
      if (coverField && target instanceof Element && target.closest('[data-slot="scrollbar-layer"]')) return;
      onOutside();
    };
    document.addEventListener("pointerdown", down, true);
    return () => document.removeEventListener("pointerdown", down, true);
  }, [open, onOutside, anchor, coverField]);

  if (!mounted || typeof document === "undefined") return null;

  const origin = `${place?.side === "top" ? "bottom" : "top"} ${align === "end" ? "right" : "left"}`;
  const style = (
    place
      ? { left: place.left, width: place.width, top: place.top, bottom: place.bottom, maxHeight: place.maxHeight, "--menu-origin": origin, ...(coverField && { "--field-h": `${place.field}px`, "--panel-h": `${place.content}px`, "--panel-max": `${place.maxHeight}px` }) }
      : // Unplaced it is unseen but still focusable, so the open that mounts it can move focus in.
        { left: 0, top: 0, width, opacity: 0, pointerEvents: "none" }
  ) as CSSProperties;

  return createPortal(
    <div
      ref={panel}
      id={id}
      // A name needs a role to be read: a labelled panel is a group; what it holds (a listbox, a menu) carries its own.
      role={label ? "group" : undefined}
      aria-label={label}
      style={style}
      inert={!open}
      data-state={place ? state : "closed"}
      data-side={place?.side ?? "bottom"}
      data-density={compact ? "compact" : undefined}
      // The panel's own press never moves focus out of the field that opened it.
      onMouseDown={(event) => event.preventDefault()}
      className={cn("menu-card fixed z-50 overflow-hidden", coverField ? "menu-cover" : "menu-pop", className)}
    >
      {children}
    </div>,
    dialog ?? document.body,
  );
}
