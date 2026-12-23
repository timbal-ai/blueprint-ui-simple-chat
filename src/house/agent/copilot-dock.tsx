import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";

import { useIsMobile } from "@/lib/use-mobile";
import { CopilotPanel } from "@/house/agent/copilot-panel";
import { CopilotResizer } from "@/house/agent/copilot-resizer";
import { useCopilot } from "@/house/agent/copilot-state";
import { useCopilotWidth } from "@/house/agent/copilot-width";
import type { CopilotConfig } from "@/house/config";

/**
 * Where the copilot sits, as the last child of the shell's stage row (the page
 * column is the one before it). Two elements, styled by `data-slot` in
 * `styles/copilot.css`:
 *
 * - `copilot-slot` is the room the panel takes in the layout. From `lg`, open
 *   it is the panel's width and the page column beside it is narrower by as
 *   much; closed it is nothing. Its width eases on the panel's curve, so the
 *   page glides over. It stays that wide while the panel is expanded, so the
 *   page keeps its docked width underneath and only the panel travels.
 * - `copilot-sheet` is the card: the page sheet's top and right gutter, its
 *   corners, ring and shadow. Docked it fills the slot; full it grows over the
 *   whole stage (the rail stays); below `lg` it is a fixed full-screen sheet.
 *   It is always mounted, hidden and inert while closed, so the thread keeps
 *   its place and the conversation is never rebuilt.
 *
 * Docked, the seam between the page and the card drags to set its width
 * (`CopilotResizer`), kept on this device.
 *
 * Opening puts focus in the composer.
 */
export function CopilotDock({ copilot }: { copilot: CopilotConfig }) {
  const { open, layout, setOpen } = useCopilot();
  const isMobile = useIsMobile();
  const sheet = useRef<HTMLElement>(null);
  const mode = isMobile ? "sheet" : layout;
  const { width, style, resizing, setWidth, setResizing } = useCopilotWidth();
  // The same element while the seam is dragged: the thread is laid out again, not rendered again.
  const panel = useMemo(() => <CopilotPanel copilot={copilot} />, [copilot]);

  // The composer takes focus as the panel opens, wherever it was opened from.
  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      sheet.current?.querySelector<HTMLTextAreaElement>("textarea")?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  // A sheet over the whole screen is modal: Escape closes it from anywhere in it.
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isMobile || event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    setOpen(false);
  };

  return (
    <>
      <div data-slot="copilot-slot" data-open={open && !isMobile ? "" : undefined} data-resizing={resizing || undefined} style={style} aria-hidden />
      {open && mode === "docked" ? <CopilotResizer width={width} style={style} resizing={resizing} sheet={sheet} onWidth={setWidth} onResizing={setResizing} /> : null}
      <section
        ref={sheet}
        data-slot="copilot-sheet"
        data-open={open ? "" : undefined}
        data-mode={mode}
        data-resizing={resizing || undefined}
        style={style}
        aria-label={copilot.name}
        aria-hidden={open ? undefined : true}
        inert={!open}
        onKeyDown={onKeyDown}
      >
        <div data-slot="copilot-inner">
          {panel}
        </div>
      </section>
    </>
  );
}
