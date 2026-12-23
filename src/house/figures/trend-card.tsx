import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";

import { TrendChart, type TrendChartProps } from "@/house/figures/trend-chart";
import { ArrowUpRight } from "@/house/icons";
import { words } from "@/house/locale";
import { usePresence } from "@/lib/use-presence";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";

import "./trend-card.css";

export type { TrendSeries } from "@/house/figures/trend-chart";

export interface TrendCardContent extends Omit<TrendChartProps, "height"> {
  /** The figure, large, as the trigger shows it: "11,687". */
  value: ReactNode;
  /** The figure against the comparison, as a ratio (0.98 is +98 %). Said only where there is a `comparison`. */
  change?: number | null;
  /** The bold line under the figure: "Sessions over time". */
  title: string;
  /** The grey line under it, what is counted: "Sessions on your online store". */
  description?: ReactNode;
  /** Where the whole report is. Without it the card has no glyph at its top right. */
  href?: string;
  /** The glyph's name (default the locale's "Open the report"). */
  hrefLabel?: string;
}

export interface TrendHoverCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "content"> {
  /** What the card shows. */
  card: TrendCardContent;
  /** The figure the card belongs to: the wrapper around it is the trigger. */
  children: ReactNode;
  /** Give the wrapper the focus itself, for a figure that holds no link or button of its own. */
  focusable?: boolean;
  /** Milliseconds of hover before it opens (default 300). Keyboard focus opens it at once. */
  openDelay?: number;
  /** Milliseconds after the pointer leaves before it closes, so it can travel into the card (default 150). */
  closeDelay?: number;
  onOpenChange?: (open: boolean) => void;
}

/** The one card open at a time: moving to the next figure swaps it at once, with no second wait. */
let openCard: { id: string; close: () => void } | null = null;

interface Place {
  left: number;
  top: number;
  width: number;
  side: "top" | "bottom";
  origin: number;
}

const token = (node: HTMLElement, name: string, fallback: number) => Number.parseFloat(getComputedStyle(node).getPropertyValue(name)) || fallback;

/**
 * A figure that opens its whole series: hovering it (after a short wait),
 * focusing it from the keyboard or tapping it opens a card under it with the
 * figure large, its change against the earlier period, a title, what is
 * counted and the series as a `TrendChart`, plus a glyph into the full report
 * where there is one. The card stays while the pointer travels into it and
 * closes on leaving, on Escape or on a press elsewhere. It opens and closes as
 * the menus do (`menu-pop`, `usePresence`).
 *
 * The earlier period and the change are drawn only where the API gives that
 * period. A day the API has not posted yet is `null` in `values`: a gap and
 * never a zero, the line stops at the last day with a value and the reading
 * there says `missingLabel`. The page decides which days are not posted yet.
 *
 * The card sits in the browser's top layer, kept in the trigger's place in
 * the document: no scroller, sheet corner or stacking context cuts it, it
 * moves nothing under it, and Tab goes from the figure into the card and on.
 */
export function TrendHoverCard({
  card,
  children,
  focusable = false,
  openDelay = 300,
  closeDelay = 150,
  onOpenChange,
  className,
  onPointerEnter,
  onPointerLeave,
  onPointerDown: onPointerDownProp,
  onFocus: onFocusProp,
  onBlur: onBlurProp,
  onKeyDown: onKeyDownProp,
  ...rest
}: TrendHoverCardProps) {
  const id = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const pointer = useRef<string>("mouse");
  const [open, setOpenState] = useState(false);
  const { mounted, state } = usePresence(open);
  const [place, setPlace] = useState<Place | null>(null);
  const told = useRef(false);
  const quiet = useRef(false);

  const setOpen = useCallback((next: boolean) => {
    window.clearTimeout(timer.current);
    setOpenState(next);
  }, []);

  useEffect(() => {
    if (open === told.current) return;
    told.current = open;
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  const show = useCallback(
    (wait: number) => {
      window.clearTimeout(timer.current);
      const swap = openCard && openCard.id !== id;
      if (swap) openCard?.close();
      if (swap || wait <= 0) setOpen(true);
      else timer.current = window.setTimeout(() => setOpen(true), wait);
    },
    [id, setOpen],
  );
  const hide = useCallback(
    (wait: number) => {
      window.clearTimeout(timer.current);
      if (wait <= 0) setOpen(false);
      else timer.current = window.setTimeout(() => setOpen(false), wait);
    },
    [setOpen],
  );

  useEffect(() => {
    if (!open) return;
    const entry = { id, close: () => setOpen(false) };
    openCard = entry;
    return () => {
      if (openCard === entry) openCard = null;
    };
  }, [open, id, setOpen]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const measure = useCallback(() => {
    const from = anchor.current?.getBoundingClientRect();
    const node = panel.current;
    if (!from || !node) return;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.innerHeight;
    const edge = token(node, "--trend-card-edge", 8);
    const offset = token(node, "--trend-card-offset", 12);
    const width = Math.min(token(node, "--trend-card-width", 620), vw - edge * 2);
    const height = node.offsetHeight;
    const left = Math.min(Math.max(from.left, edge), Math.max(edge, vw - edge - width));
    const below = from.bottom + offset;
    const above = from.top - offset - height;
    const next: Place =
      below + height <= vh - edge || above < edge
        ? { left, width, top: below + height <= vh - edge ? below : Math.max(edge, vh - edge - height), side: "bottom", origin: from.left - left }
        : { left, width, top: above, side: "top", origin: from.left - left };
    setPlace((previous) =>
      previous && previous.left === next.left && previous.top === next.top && previous.width === next.width && previous.side === next.side ? previous : next,
    );
  }, []);

  // Placed as it mounts, before it is painted, then kept under the figure while the page moves.
  useLayoutEffect(() => {
    if (!open) return;
    measure();
    const follow = (event: Event) => {
      const from = anchor.current?.getBoundingClientRect();
      if (event.type === "scroll" && panel.current?.contains(event.target as Node)) return;
      if (event.type === "scroll" && from && (from.bottom < 0 || from.top > window.innerHeight)) return setOpen(false);
      measure();
    };
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, true);
    const observer = typeof ResizeObserver === "undefined" || !panel.current ? null : new ResizeObserver(() => measure());
    if (panel.current) observer?.observe(panel.current);
    return () => {
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", follow, true);
      observer?.disconnect();
    };
  }, [open, measure, setOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const inside = anchor.current?.contains(document.activeElement);
      setOpen(false);
      if (!inside) return;
      quiet.current = true;
      triggerOf(anchor.current)?.focus({ preventScroll: true });
      quiet.current = false;
    };
    const onDown = (event: globalThis.PointerEvent) => {
      if (!anchor.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [open, setOpen]);

  const attach = useCallback((node: HTMLDivElement | null) => {
    panel.current = node;
    if (!node || typeof node.showPopover !== "function") return;
    try {
      node.showPopover();
    } catch {
      /* already open */
    }
  }, []);

  const inCard = (target: EventTarget | null) => Boolean(panel.current?.contains(target as Node));

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointer.current = event.pointerType;
    onPointerDownProp?.(event);
  };
  // A tap opens the card first; with it open, the figure's own link answers the next tap.
  // A button for a trigger opens it on a click and toggles it from the keyboard (a click with no detail).
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (inCard(event.target)) return;
    const touch = pointer.current === "touch" && event.detail > 0;
    if (touch && !open) {
      event.preventDefault();
      event.stopPropagation();
      return show(0);
    }
    const trigger = triggerOf(anchor.current);
    if (trigger instanceof HTMLButtonElement && trigger.contains(event.target as Node)) {
      if (event.detail === 0 || touch) {
        if (open) setOpen(false);
        else show(0);
      } else show(0);
    } else if (touch && focusable) setOpen(false);
  };
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocusProp?.(event);
    if (quiet.current) return;
    if (inCard(event.target) || (event.target as HTMLElement).matches(":focus-visible")) show(0);
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlurProp?.(event);
    if (!anchor.current?.contains(event.relatedTarget as Node | null)) hide(0);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDownProp?.(event);
    if (!focusable || event.target !== anchor.current || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    if (open) setOpen(false);
    else show(0);
  };

  const style = place
    ? ({ left: place.left, top: place.top, width: place.width, "--menu-origin": `${Math.round(place.origin)}px ${place.side === "top" ? "bottom" : "top"}` } as CSSProperties)
    : ({ left: 0, top: 0, width: "min(var(--trend-card-width), calc(100vw - 16px))" } as CSSProperties);

  return (
    <div
      {...rest}
      ref={anchor}
      tabIndex={focusable ? 0 : rest.tabIndex}
      role={focusable ? "button" : rest.role}
      aria-expanded={focusable ? open : undefined}
      aria-controls={focusable && mounted ? `${id}-card` : undefined}
      data-open={open || undefined}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== "touch") show(openDelay);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (event.pointerType !== "touch") hide(closeDelay);
      }}
      onPointerDown={onPointerDown}
      onClickCapture={onClickCapture}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      className={className}
    >
      {children}
      {mounted ? (
        <div
          ref={attach}
          id={`${id}-card`}
          popover="manual"
          role="group"
          aria-label={card.title}
          data-slot="trend-card"
          data-state={place ? state : "closed"}
          data-side={place?.side ?? "bottom"}
          style={style}
          className={cn("menu-pop", !place && "invisible")}
        >
          <TrendCardFace {...card} />
        </div>
      ) : null}
    </div>
  );
}

/** The first thing in the trigger that takes focus, or the trigger itself. */
function triggerOf(node: HTMLDivElement | null): HTMLElement | null {
  if (!node) return null;
  if (node.tabIndex >= 0 && node.hasAttribute("tabindex")) return node;
  return node.querySelector<HTMLElement>("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])");
}

/** The card's face: the figure and its change, the title, what is counted, then the chart. */
export function TrendCardFace({ value, change, title, description, href, hrefLabel = words.trend.openReport, ...chart }: TrendCardContent) {
  const ratio = chart.comparison && chart.comparison.values.length && change !== undefined && change !== null && Number.isFinite(change) ? change : null;
  const higherIsBetter = chart.higherIsBetter ?? true;
  const tone = ratio === null || ratio === 0 ? "neutral" : ratio > 0 === higherIsBetter ? "success" : "danger";
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <p data-slot="trend-figure" className="min-w-0 text-ink">
          {value}
          {ratio !== null ? (
            <span data-slot="trend-change" data-tone={tone} className={tone === "neutral" ? "text-ink-secondary" : "text-tone-fg"}>
              {ratio > 0 ? "+" : ratio < 0 ? "−" : ""}
              {chart.formatPercent(Math.abs(ratio))}
            </span>
          ) : null}
        </p>
        {href ? (
          <Tooltip content={hrefLabel}>
            <Link
              to={href}
              aria-label={hrefLabel}
              className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-icon-muted outline-none transition-colors hover:bg-fill-hover hover:text-ink focus-visible:shadow-(--shadow-focus)"
            >
              <ArrowUpRight aria-hidden className="size-5" />
            </Link>
          </Tooltip>
        ) : null}
      </div>
      <p data-slot="trend-title">{title}</p>
      {description ? <p data-slot="trend-description">{description}</p> : null}
      <TrendChart {...chart} />
    </>
  );
}
