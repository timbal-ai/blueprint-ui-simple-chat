// From the free, MIT-licensed "Tooltip" of UI Stacks (uistacks.dev/components/tooltip), with changes by Timbal: src/stacks/LICENSE.
import { cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const noSubscribe = () => () => {};
/** Reduced motion, read only after hydration so the server and the first client render match. */
function useReduce() {
  const prefers = useReducedMotion();
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  return hydrated && Boolean(prefers);
}
/** True once the page is in the browser: the card is drawn on the body, which the server has not got. */
function useHydrated() {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

export type TooltipPlacement = "top" | "bottom" | "left" | "right";

export interface TooltipProps {
  /** The hint. With size "md" it is the line under the title. */
  content: ReactNode;
  /** Bold first line of the "md" card. */
  title?: string;
  /** Keys shown as chips, e.g. ["⌘", "D"]. */
  shortcut?: string[];
  /** Preferred side. The card opens under the trigger, aligned to its start; "top" and "bottom" both mean that, and it goes above only when there is no room below. "left" and "right" open beside it. */
  placement?: TooltipPlacement;
  /** "sm" is a one-line label; "md" is a card with a title and a description. */
  size?: "sm" | "md";
  /** Kept for the sake of the API: this card has no arrow. */
  arrow?: boolean;
  /** Milliseconds of hover or keyboard focus before it opens. */
  delay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** One focusable element, such as a button or a link. It gets aria-describedby while the tooltip shows. */
  children: ReactElement<HTMLAttributes<HTMLElement>>;
  className?: string;
}

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
const GAP = 6; // trigger to card
const MARGIN = 8; // card to the edge of the window

interface Spot {
  left: number;
  top: number;
  side: TooltipPlacement;
}

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, Math.max(low, high)));

/**
 * Where the card goes, in the window's coordinates. Under the trigger and
 * aligned to its start (an icon, 48 px or less, gets a "sm" card centred); above
 * only when there is no room below. Beside it for "left" and "right". It
 * never leaves the window, whatever clips the trigger's own ancestors.
 */
function spotOf(trigger: DOMRect, width: number, height: number, placement: TooltipPlacement, size: "sm" | "md"): Spot {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  if (placement === "top" || placement === "bottom") {
    const below = vh - trigger.bottom - GAP - height - MARGIN;
    const above = trigger.top - GAP - height - MARGIN;
    const room = placement === "bottom" ? below : above;
    const side = room >= 0 || room >= (placement === "bottom" ? above : below) ? placement : OPPOSITE[placement];
    const top = side === "bottom" ? trigger.bottom + GAP : trigger.top - GAP - height;
    const centred = size === "sm" && trigger.width <= 48;
    const start = centred ? trigger.left + trigger.width / 2 - width / 2 : trigger.left;
    return { left: clamp(start, MARGIN, vw - width - MARGIN), top: clamp(top, MARGIN, vh - height - MARGIN), side };
  }
  const after = vw - trigger.right - GAP - width - MARGIN;
  const before = trigger.left - GAP - width - MARGIN;
  const room = placement === "right" ? after : before;
  const other = placement === "right" ? before : after;
  const side = room >= 0 || room >= other ? placement : OPPOSITE[placement];
  const left = side === "right" ? trigger.right + GAP : trigger.left - GAP - width;
  return { left: clamp(left, MARGIN, vw - width - MARGIN), top: clamp(trigger.top + trigger.height / 2 - height / 2, MARGIN, vh - height - MARGIN), side };
}

const FROM: Record<TooltipPlacement, { x?: number; y?: number }> = { top: { y: 3 }, bottom: { y: -3 }, left: { x: 3 }, right: { x: -3 } };

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="flex shrink-0 items-center gap-1">
      {keys.map((k) => (
        <kbd
          key={k}
          className="grid h-5 min-w-5 place-items-center rounded-[8px] bg-[color-mix(in_srgb,var(--tip-fg)_18%,transparent)] px-1 font-sans text-xs font-medium leading-4 text-[color-mix(in_srgb,var(--tip-fg)_70%,transparent)]"
        >
          {k}
        </kbd>
      ))}
    </span>
  );
}

export function Tooltip({
  content,
  title,
  shortcut,
  placement = "bottom",
  size = "sm",
  delay = 300,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  className = "",
}: TooltipProps) {
  const id = useId();
  const reduce = useReduce();
  const hydrated = useHydrated();
  const [inner, setInner] = useState(defaultOpen);
  const open = !disabled && (openProp ?? inner);
  const [spot, setSpot] = useState<Spot | null>(null);
  const wrap = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const setOpen = useCallback(
    (next: boolean) => {
      setInner(next);
      onOpenChange?.(next);
    },
    [onOpenChange]
  );
  const show = () => {
    clearTimeout(timer.current);
    if (!open) timer.current = setTimeout(() => setOpen(true), delay);
  };
  // A short grace period lets the pointer cross the gap onto the card (it stays hoverable).
  const hide = (wait = 0) => {
    clearTimeout(timer.current);
    if (!open) return;
    if (wait) timer.current = setTimeout(() => setOpen(false), wait);
    else setOpen(false);
  };
  // Keyboard focus opens it; a click that focuses the trigger does not.
  const onFocus = (e: FocusEvent<HTMLSpanElement>) => {
    if ((e.target as HTMLElement).matches(":focus-visible")) show();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    const t = timer;
    return () => clearTimeout(t.current);
  }, []);

  // The card lives on the body, in the top layer where the browser has one, so no ancestor's overflow, stacking context or dialog can cut or cover it.
  const attach = useCallback((node: HTMLSpanElement | null) => {
    card.current = node;
    if (!node || typeof node.showPopover !== "function") return;
    try {
      node.showPopover();
    } catch {
      /* already open, or not in the document yet */
    }
  }, []);

  const place = useCallback(() => {
    const node = card.current;
    const trigger = wrap.current?.getBoundingClientRect();
    if (!node || !trigger) return;
    const next = spotOf(trigger, node.offsetWidth, node.offsetHeight, placement, size);
    setSpot((prev) => (prev && prev.left === next.left && prev.top === next.top && prev.side === next.side ? prev : next));
  }, [placement, size]);

  // Measured as the card mounts, before it is painted, then kept under the trigger while the page moves.
  useLayoutEffect(() => {
    if (!open) return;
    place();
    const node = card.current;
    const follow = (event: Event) => {
      const trigger = wrap.current?.getBoundingClientRect();
      // The trigger scrolled out of the window: the hint has nothing to point at.
      if (event.type === "scroll" && trigger && (trigger.bottom < 0 || trigger.top > window.innerHeight || trigger.right < 0 || trigger.left > window.innerWidth)) return setOpen(false);
      place();
    };
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, true);
    const observer = typeof ResizeObserver === "undefined" || !node ? null : new ResizeObserver(() => place());
    if (node) observer?.observe(node);
    return () => {
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", follow, true);
      observer?.disconnect();
    };
  }, [open, place, setOpen]);

  const side = spot?.side ?? "bottom";
  const from = reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, ...FROM[side] };
  const keys = shortcut && shortcut.length > 0 ? <Keys keys={shortcut} /> : null;
  // The body is outside a nested dark scope: carry it over.
  const dark = open && !document.documentElement.classList.contains("dark") && Boolean(wrap.current?.closest(".dark"));

  return (
    <span
      ref={wrap}
      onMouseEnter={show}
      onMouseLeave={() => hide(120)}
      onFocus={onFocus}
      onBlur={() => hide()}
      onPointerDown={() => hide()}
      className={`relative inline-flex ${className}`}
    >
      {cloneElement(children, { "aria-describedby": open ? id : children.props["aria-describedby"] })}
      {hydrated &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.span
                ref={attach}
                id={id}
                role="tooltip"
                popover="manual"
                data-slot="tip"
                data-size={size}
                className={dark ? "dark" : undefined}
                initial={from}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                exit={{ ...from, transition: { duration: 0.1 } }}
                transition={{ type: "spring", stiffness: 520, damping: 36 }}
                style={{ top: spot?.top ?? 0, left: spot?.left ?? 0, transformOrigin: side === "top" ? "bottom left" : "top left" }}
              >
                {size === "sm" ? (
                  <>
                    <span data-slot="tip-text">{content}</span>
                    {keys}
                  </>
                ) : (
                  <>
                    {(title || keys) && (
                      <span className="flex items-start gap-2">
                        <span data-slot="tip-title" className="min-w-0 flex-1">
                          {title}
                        </span>
                        {keys}
                      </span>
                    )}
                    <span data-slot="tip-text">{content}</span>
                  </>
                )}
              </motion.span>
            )}
          </AnimatePresence>,
          document.body
        )}
    </span>
  );
}
