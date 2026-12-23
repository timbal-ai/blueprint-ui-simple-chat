import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { PanelLeft } from "@/house/icons";
import { words } from "@/house/locale";
import { Tooltip } from "@/stacks/ui/tooltip";
import { useIsMobile } from "@/lib/use-mobile";
import { RAIL_WIDTH, RailContext, useRail } from "@/shell/rail-state";
import { cn } from "@/lib/utils";

/** Only a deliberate fold is stored, so the default (open) never leaks into storage. */
const STORAGE_KEY = "timbal:rail";
/** The docked rail's width, once it has been dragged. */
const WIDTH_KEY = "timbal:rail-width";
/** Dragged this far past its narrowest, the rail folds; dragged back, it returns. */
const FOLD_AFTER = 72;
/** A drawer swiped this far towards its edge closes on release. */
const SWIPE_AWAY = 56;
/** How long the shell's arrival runs (`data-boot` in styles/chrome.css), with room to finish. */
const BOOT_MS = 420;
/** The arrival runs once per page load: not when the shell mounts again (after the sign-in check) nor on a route change. */
let booted = false;

const clampWidth = (value: number) => Math.round(Math.min(RAIL_WIDTH.max, Math.max(RAIL_WIDTH.min, value)));

function readStoredOpen() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "closed";
  } catch {
    return true;
  }
}

function readStoredWidth() {
  try {
    const stored = Number(window.localStorage.getItem(WIDTH_KEY));
    return Number.isFinite(stored) && stored > 0 ? clampWidth(stored) : RAIL_WIDTH.base;
  } catch {
    return RAIL_WIDTH.base;
  }
}

/** Storage can be blocked (private mode, sandboxed preview): the choice still applies for this page view. */
function store(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Nothing to do: see above.
  }
}

export function RailProvider({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  const [open, setOpenState] = useState(readStoredOpen);
  const [width, setWidthState] = useState(readStoredWidth);
  const [resizing, setResizing] = useState(false);
  const [drawer, setDrawer] = useState(false);
  // The drawer only exists below `lg`: growing the window past it closes it.
  const drawerOpen = isMobile && drawer;

  const setOpen = useCallback((next: boolean) => {
    setOpenState(next);
    store(STORAGE_KEY, next ? "open" : "closed");
  }, []);
  const setWidth = useCallback((next: number) => {
    const value = clampWidth(next);
    setWidthState(value);
    store(WIDTH_KEY, String(value));
  }, []);
  const toggle = useCallback(() => {
    if (isMobile) setDrawer(!drawerOpen);
    else setOpen(!open);
  }, [isMobile, drawerOpen, open, setOpen]);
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
    () => ({ open, drawerOpen, isMobile, width, resizing, toggle, closeDrawer, setOpen, setWidth, setResizing }),
    [open, drawerOpen, isMobile, width, resizing, toggle, closeDrawer, setOpen, setWidth],
  );
  return <RailContext.Provider value={value}>{children}</RailContext.Provider>;
}

/**
 * The frame of the rail (timbal-platform `LeftDrawer.js`, `railGeometry.js`,
 * `MobileSidebarDrawer.js`). Docked, it is a column of the field with no edge
 * of its own: the sheet beside it is what parts them, and the seam between
 * the two drags to resize it (`RailResizer`). Folded, it is gone and leaves
 * the sheet's own gutter, so the page sits in an even frame.
 *
 * Below `lg` the same element is a drawer over a scrim: flush to the left
 * edge with its two right corners rounded, 86% of the screen and never wider
 * than 320px. It slides on the sheet's curve, follows a finger that swipes it
 * away, and closes on Escape or a tap outside.
 *
 * It is one element in both forms and it is always mounted, so what it holds
 * (the list of recent conversations) is loaded once and never rebuilt when
 * the drawer opens.
 */
export function Rail({ children }: { children: ReactNode }) {
  const { open, drawerOpen, isMobile, width, resizing, closeDrawer } = useRail();
  const ref = useRef<HTMLElement>(null);
  const swipe = useRef<{ x: number; y: number; sideways: boolean | null } | null>(null);
  const showing = isMobile ? drawerOpen : open;
  const [boot, setBoot] = useState(() => !booted);

  useEffect(() => {
    booted = true;
    if (!boot) return;
    const timer = window.setTimeout(() => setBoot(false), BOOT_MS);
    return () => window.clearTimeout(timer);
  }, [boot]);

  // The drawer is modal: it takes focus as it opens, gives it back to whatever
  // opened it, and Escape closes it (unless a menu inside it took the key).
  useEffect(() => {
    if (!drawerOpen) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ref.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [drawerOpen, closeDrawer]);

  // A finger dragging the drawer towards its edge carries it along; past
  // `SWIPE_AWAY` it closes on release, short of that it settles back.
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!drawerOpen || event.pointerType !== "touch") return;
    swipe.current = { x: event.clientX, y: event.clientY, sideways: null };
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const start = swipe.current;
    const element = ref.current;
    if (!start || !element) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (start.sideways === null && Math.abs(dx) + Math.abs(dy) > 8) start.sideways = dx < 0 && Math.abs(dx) > Math.abs(dy);
    if (!start.sideways) return;
    element.style.transition = "none";
    element.style.translate = `${Math.min(0, dx)}px 0`;
  };
  const onPointerEnd = (event: PointerEvent<HTMLElement>) => {
    const start = swipe.current;
    const element = ref.current;
    swipe.current = null;
    if (!start?.sideways || !element) return;
    element.style.transition = "";
    element.style.translate = "";
    if (event.type === "pointerup" && event.clientX - start.x < -SWIPE_AWAY) closeDrawer();
  };

  return (
    <>
      {isMobile ? <div data-slot="rail-scrim" data-open={drawerOpen} aria-hidden onClick={closeDrawer} /> : null}
      <aside
        ref={ref}
        data-slot="rail"
        data-state-rail={isMobile ? "drawer" : open ? "open" : "folded"}
        data-open={showing}
        data-boot={boot || undefined}
        role={isMobile ? "dialog" : undefined}
        aria-modal={isMobile ? true : undefined}
        aria-label={isMobile ? words.shell.navigation : undefined}
        aria-hidden={showing ? undefined : true}
        inert={!showing}
        tabIndex={isMobile ? -1 : undefined}
        style={isMobile ? undefined : ({ "--rail-width": `${width}px` } as CSSProperties)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className={cn(
          "overflow-hidden outline-none",
          isMobile
            ? "bg-sidebar"
            : cn(
                "h-full shrink-0 ease-(--ease-smooth-out) motion-reduce:transition-none",
                // A drag sets the width directly: easing it would make the edge trail the pointer.
                resizing ? "transition-none" : "transition-[width]",
                open ? "w-(--rail-width) duration-(--duration-fast)" : "w-(--sheet-gutter) duration-(--duration-quick)",
              ),
        )}
      >
        <div
          className={cn(
            "flex h-full flex-col",
            isMobile
              ? "w-full"
              : cn(
                  "w-(--rail-width) transition-opacity ease-(--ease-smooth-out) motion-reduce:transition-none",
                  open ? "opacity-100 duration-(--duration-fast)" : "opacity-0 duration-(--duration-quick)",
                ),
          )}
        >
          {children}
        </div>
      </aside>
      {isMobile ? null : <RailResizer />}
    </>
  );
}

/**
 * The seam between the rail and the sheet, as a handle: drag it to set the
 * rail's width (192 to 320px, remembered), drag well past the narrowest to
 * fold the rail away, double-click to go back to 216px. From the keyboard the
 * arrows move it 16px, Home and End take it to its limits. Nothing is drawn
 * until it is pointed at, then a fine line down the whole seam that comes in
 * over the sheet's corner and thins out towards the bottom
 * (`[data-slot="rail-resizer-line"]` in `styles/theme.css`).
 */
function RailResizer() {
  const { open, width, resizing, setOpen, setWidth, setResizing } = useRail();
  const drag = useRef<{ x: number; width: number } | null>(null);
  const settle = useRef<number | undefined>(undefined);
  /** The handle is down, whether or not the rail is following it right now. */
  const [held, setHeld] = useState(false);

  // While the handle is held nothing on the page selects.
  useEffect(() => {
    if (!resizing) return;
    const previous = document.body.style.userSelect;
    document.body.style.userSelect = "none";
    return () => {
      document.body.style.userSelect = previous;
    };
  }, [resizing]);
  useEffect(() => () => window.clearTimeout(settle.current), []);

  /** Folding and unfolding mid-drag is the one change that eases: the width's own transition runs, then the drag takes over again. */
  const snap = (next: boolean) => {
    setResizing(false);
    setOpen(next);
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      if (drag.current) setResizing(true);
    }, 260);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, width };
    setHeld(true);
    setResizing(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;
    const wanted = start.width + event.clientX - start.x;
    const fold = wanted < RAIL_WIDTH.min - FOLD_AFTER;
    if (fold === open) snap(!fold);
    if (!fold) setWidth(wanted);
  };
  const onPointerEnd = () => {
    if (!drag.current) return;
    drag.current = null;
    window.clearTimeout(settle.current);
    setHeld(false);
    setResizing(false);
  };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const next =
      event.key === "ArrowLeft" ? width - 16 : event.key === "ArrowRight" ? width + 16 : event.key === "Home" ? RAIL_WIDTH.min : event.key === "End" ? RAIL_WIDTH.max : null;
    if (next === null) return;
    event.preventDefault();
    setWidth(next);
  };

  return (
    <div className={cn("relative z-30 w-0 shrink-0", !open && !held && "hidden")}>
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label={words.shell.resizeRail}
        aria-valuemin={RAIL_WIDTH.min}
        aria-valuemax={RAIL_WIDTH.max}
        aria-valuenow={width}
        data-slot="rail-resizer"
        data-resizing={held || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDoubleClick={() => setWidth(RAIL_WIDTH.base)}
        onKeyDown={onKeyDown}
        className="group/resizer absolute inset-y-0 -left-1.5 flex w-3 cursor-col-resize touch-none justify-center outline-none"
      >
        <span
          data-slot="rail-resizer-line"
          className="w-0.5 bg-transparent transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) group-hover/resizer:bg-(--rail-resizer) group-hover/resizer:delay-150 group-focus-visible/resizer:bg-brand group-data-resizing/resizer:bg-(--rail-resizer-held) motion-reduce:transition-none"
        />
      </div>
    </div>
  );
}

/**
 * The one control that folds the rail away or brings it back: a ghost icon
 * button wearing the platform's sidebar glyph. In the rail's header it is in
 * the rail's muted ink on the dark ground (`tone="rail"`); once the rail is
 * folded its header goes with it, so the shell pins the same control to the
 * sheet's corner, in the page's own ink (the default).
 */
export function RailToggle({ size = "md", tone = "sheet", className }: { size?: "md" | "lg"; tone?: "rail" | "sheet"; className?: string }) {
  const { open, drawerOpen, isMobile, toggle } = useRail();
  const showing = isMobile ? drawerOpen : open;
  const label = isMobile ? (showing ? words.shell.closeNavigation : words.shell.openNavigation) : showing ? words.shell.collapse : words.shell.expand;
  const button = (
    <button
      type="button"
      aria-label={label}
      aria-expanded={showing}
      onClick={toggle}
      className={cn(
        "grid shrink-0 place-items-center rounded-(--rail-row-radius) outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out)",
        tone === "rail"
          ? "text-rail-caption hover:bg-sidebar-accent hover:text-rail-icon-active focus-visible:shadow-(--rail-focus)"
          : "text-ink-secondary hover:bg-fill hover:text-ink focus-visible:shadow-(--shadow-focus)",
        size === "lg" ? "size-11" : tone === "rail" ? "size-7" : "size-8",
        className,
      )}
    >
      <PanelLeft className="size-4" />
    </button>
  );
  // No tooltip on the drawer: touch has no hover, and the drawer hands focus
  // to this button as it opens, which would pop the label over the first row.
  if (isMobile) return button;
  return (
    <Tooltip content={label} shortcut={["⌘", "B"]} placement="bottom">
      {button}
    </Tooltip>
  );
}

/**
 * The caption above a group of rows, as Shopify's admin draws it: the row's
 * own 13/20 medium in the muted ink, a 28px band 12px below what came before
 * it, its text 6px in from the row's edge (a hair left of the glyphs). It
 * carries no chevron: a group does not fold here.
 */
export function RailLabel({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "mt-3 mb-(--rail-row-gap) flex h-7 shrink-0 items-center pl-[calc(var(--rail-row-pl)-1px)] text-(length:--rail-row-text) leading-5 font-medium text-rail-caption",
        className,
      )}
      {...props}
    />
  );
}
