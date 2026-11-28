import { useCallback, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { Dialog } from "radix-ui";

import { PanelLeft } from "@/ui/icons";
import { Button } from "@/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";
import { useIsMobile } from "@/hooks/use-mobile";
import { RailContext, useRail } from "@/shell/rail-state";
import { cn } from "@/lib/utils";

/** Only a deliberate fold is stored, so the default (open) never leaks into storage. */
const STORAGE_KEY = "timbal:rail";

function readStoredOpen() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "closed";
  } catch {
    return true;
  }
}

export function RailProvider({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(readStoredOpen);
  const [drawer, setDrawer] = useState(false);
  // The drawer only exists below `lg`: growing the window past it closes it.
  const drawerOpen = isMobile && drawer;

  const toggle = useCallback(() => {
    if (isMobile) {
      setDrawer(!drawerOpen);
      return;
    }
    setOpen(!open);
    try {
      window.localStorage.setItem(STORAGE_KEY, open ? "closed" : "open");
    } catch {
      // Storage can be blocked (private mode, sandboxed preview): the fold
      // still applies for this page view.
    }
  }, [isMobile, drawerOpen, open]);
  const closeDrawer = useCallback(() => setDrawer(false), []);

  // ⌘B / Ctrl+B, the platform's shortcut.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  const value = useMemo(
    () => ({ open, drawerOpen, isMobile, toggle, closeDrawer }),
    [open, drawerOpen, isMobile, toggle, closeDrawer],
  );
  return <RailContext.Provider value={value}>{children}</RailContext.Provider>;
}

/**
 * The frame of the rail (timbal-platform `LeftDrawer.js`, `railGeometry.js`,
 * `MobileSidebarDrawer.js`). Docked, it is a 264px column of the field with no
 * edge of its own: the sheet beside it is what parts them. Folded, it is gone
 * and leaves the sheet's own gutter, so the page sits in an even frame.
 *
 * Below `lg` the same content is a drawer over a scrim: square, edge to edge,
 * 86% of the screen and never wider than 320px.
 */
export function Rail({ children }: { children: ReactNode }) {
  const { open, drawerOpen, isMobile, closeDrawer } = useRail();

  if (isMobile) {
    return (
      <Dialog.Root open={drawerOpen} onOpenChange={(next) => (next ? undefined : closeDrawer())}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim ease-(--ease-smooth-out) data-open:animate-in data-open:duration-[320ms] data-open:fade-in-0 data-closed:animate-out data-closed:duration-[240ms] data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Content
            data-slot="rail"
            data-state-rail="drawer"
            aria-describedby={undefined}
            className="fixed inset-y-0 left-0 z-50 flex w-[min(86vw,320px)] flex-col overflow-hidden bg-sidebar shadow-(--shadow-panel) outline-none data-open:animate-in data-open:duration-[320ms] data-open:ease-(--ease-smooth-out) data-open:slide-in-from-left data-closed:animate-out data-closed:duration-[240ms] data-closed:ease-[cubic-bezier(0.4,0,0.2,1)] data-closed:slide-out-to-left motion-reduce:animate-none"
          >
            <Dialog.Title className="sr-only">Navigation</Dialog.Title>
            {children}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  return (
    <aside
      data-slot="rail"
      data-state-rail={open ? "open" : "folded"}
      aria-hidden={open ? undefined : true}
      inert={!open}
      className={cn(
        "h-full shrink-0 overflow-hidden transition-[width] ease-(--ease-smooth-out) motion-reduce:transition-none",
        open ? "w-(--rail-width) duration-(--duration-fast)" : "w-(--sheet-gutter) duration-(--duration-quick)",
      )}
    >
      <div
        className={cn(
          "flex h-full w-(--rail-width) flex-col transition-opacity ease-(--ease-smooth-out) motion-reduce:transition-none",
          open ? "opacity-100 duration-(--duration-fast)" : "opacity-0 duration-(--duration-quick)",
        )}
      >
        {children}
      </div>
    </aside>
  );
}

/**
 * The one control that folds the rail away or brings it back: a ghost icon
 * button wearing the platform's sidebar glyph, in the rail's icon ink. It
 * lives in the rail's header; once the rail is folded its header goes with
 * it, so the shell pins the same control to the sheet's corner.
 */
export function RailToggle({ size = "md", className }: { size?: "md" | "lg"; className?: string }) {
  const { open, drawerOpen, isMobile, toggle } = useRail();
  const showing = isMobile ? drawerOpen : open;
  const label = isMobile ? (showing ? "Close navigation" : "Open navigation") : showing ? "Collapse" : "Expand";
  const button = (
    <Button
      variant="ghost"
      size={size}
      iconOnly
      aria-label={label}
      aria-expanded={showing}
      onClick={toggle}
      className={cn("text-rail-icon hover:text-rail-icon-active", className)}
    >
      <PanelLeft className="size-4" />
    </Button>
  );
  // No tooltip on the drawer: touch has no hover, and the drawer hands focus
  // to this button as it opens, which would pop the label over the first row.
  if (isMobile) return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="bottom" align="start">{`${label} · ⌘B`}</TooltipContent>
    </Tooltip>
  );
}

/**
 * The caption above a group of rows: 12/16 medium in the caption ink, a 22px
 * band one section break (30px) below what came before it.
 */
export function RailLabel({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "mt-[30px] mb-0.5 flex h-[22px] shrink-0 items-center pl-[calc(var(--rail-row-pl)+1px)] text-xs font-medium text-rail-caption",
        className,
      )}
      {...props}
    />
  );
}
