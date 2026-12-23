import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { usePresence } from "@/lib/use-presence";

/** Fixed surface in the nearest modal or body. Width is intrinsic unless requested. */
export function useAnchor(open: boolean, onClose: () => void, align: "left" | "right" = "left", width?: number | "field", gap = 6) {
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const { mounted, state } = usePresence(open);
  const [place, setPlace] = useState<{ style: CSSProperties; host: HTMLElement; above: boolean }>();
  const close = useRef(onClose);
  useLayoutEffect(() => { close.current = onClose; });

  useLayoutEffect(() => {
    const button = trigger.current;
    if (!open || !button) return;
    const host = button.closest("dialog") ?? document.body;
    const viewport = window.visualViewport;
    const measure = () => {
      const rect = button.getBoundingClientRect();
      const edge = 8;
      const x = viewport?.offsetLeft ?? 0;
      const y = viewport?.offsetTop ?? 0;
      const maxWidth = (viewport?.width ?? window.innerWidth) - 2 * edge;
      const field = width === "field";
      const requested = field ? Math.max(200, rect.width) : width;
      const w = Math.min(maxWidth, requested ?? popup.current?.offsetWidth ?? 0);
      // A select in a scrolling table should open inside the table edges
      // whenever possible, even when the list itself is portalled.
      const scroll = field ? button.closest('[data-slot="side-scroll"]')?.getBoundingClientRect() : undefined;
      const right = align === "right" || (field && rect.left + w > (scroll?.right ?? x + maxWidth + edge));
      const left = Math.max(x + edge, Math.min(right ? rect.right - w : rect.left, x + maxWidth + edge - w));
      const below = y + (viewport?.height ?? window.innerHeight) - rect.bottom - edge - gap;
      const upper = rect.top - y - edge - gap;
      const wanted = popup.current?.scrollHeight ?? 0;
      // Prefer keeping a field's list within its panel when it fits above.
      const panel = scroll ?? (field ? button.parentElement?.parentElement?.getBoundingClientRect() : undefined);
      const room = panel ? Math.min(below, panel.bottom - rect.bottom - gap) : below;
      const above = (below < wanted && upper > below) || (room < wanted && panel && rect.top - panel.top - gap >= wanted);
      const style: CSSProperties = {
        position: "fixed", left, maxWidth, width: requested === undefined ? undefined : w,
        maxHeight: Math.min(field ? 320 : Infinity, above ? upper : below),
        top: above ? undefined : rect.bottom + gap,
        bottom: above ? window.innerHeight - rect.top + gap : undefined,
        transformOrigin: `${above ? "bottom" : "top"} ${align}`,
      };
      setPlace({ style, host, above: !!above });
    };
    const outside = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && !button.contains(target) && !popup.current?.contains(target)) close.current();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(button);
    if (popup.current) observer.observe(popup.current);
    const controller = new AbortController();
    const opts = { capture: true, signal: controller.signal };
    document.addEventListener("pointerdown", outside, opts);
    document.addEventListener("focusin", outside, opts);
    window.addEventListener("resize", measure, opts);
    window.addEventListener("scroll", measure, opts);
    viewport?.addEventListener("resize", measure, opts);
    viewport?.addEventListener("scroll", measure, opts);
    return () => { controller.abort(); observer.disconnect(); };
  }, [open, align, width, gap]);

  return {
    trigger, popup, mounted, state, host: place?.host,
    side: place?.above ? "top" : "bottom",
    style: place?.style ?? { position: "fixed", visibility: "hidden" } as CSSProperties,
  };
}
