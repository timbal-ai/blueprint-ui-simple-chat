import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

/** What folds behind «…», in the order it folds: 1 the named acts, 2 previous and next, 3 the primary. */
export type BarFold = 0 | 1 | 2 | 3;
export type BarPart = "named" | "tools" | "menu" | "step" | "primary";

/** The title keeps at least this next to a button: under it, the button folds. */
const TITLE_ROOM = 72;
const BAR_GAP = 10;
const ACT_GAP = 8;
const MENU = 36;

/** The width the title asks for, 0 where the page draws it itself. */
function titleNeed(heading: HTMLElement) {
  if (!heading.getClientRects().length) return 0;
  const title = heading.querySelector<HTMLElement>('[data-slot="shell-title"]');
  const text = title?.querySelector("span");
  if (!title || !text) return 0;
  const glyph = title.querySelector("svg") ? 28 : 0;
  return Math.min(text.scrollWidth, TITLE_ROOM) + glyph;
}

/** What the bar has left for the acts, once the way back and the title have theirs. */
function roomFor(bar: HTMLElement) {
  const style = getComputedStyle(bar);
  let room = bar.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  for (const child of Array.from(bar.children) as HTMLElement[]) {
    const slot = child.dataset.slot;
    if (slot === "shell-actions") continue;
    if (slot === "shell-status" && (getComputedStyle(child).position === "absolute" || child.querySelector("[data-metric-size]"))) continue;
    const width = slot === "shell-heading" ? titleNeed(child) : child.offsetWidth;
    if (width) room -= width + BAR_GAP;
  }
  return room;
}

/**
 * The header is one line at every width. This measures the bar the acts sit in
 * and says how many of them fold so that it stays so. Each part carries
 * `data-part` and, when it has one, `data-part-label`, so a width measured once
 * still counts while the part is folded. Outside the shell's header nothing folds
 * but what `least` asks.
 */
export function useBarFit(row: RefObject<HTMLElement | null>, parts: { part: BarPart; label?: string }[], least: BarFold): BarFold {
  const [fold, setFold] = useState<BarFold>(least);
  const widths = useRef(new Map<string, number>());
  const measure = useRef(() => {});

  // On every render, before paint: the acts, their words and the title all move it.
  useLayoutEffect(() => {
    measure.current = () => {
      const bar = row.current?.closest<HTMLElement>('[data-slot="shell-bar"]');
      if (!row.current || !bar) return setFold(least);
      for (const el of row.current.querySelectorAll<HTMLElement>("[data-part]")) {
        widths.current.set(`${el.dataset.part}:${el.dataset.partLabel ?? ""}`, el.offsetWidth);
      }
      const room = roomFor(bar);
      const folds = (part: BarPart, at: BarFold) => (part === "named" && at >= 1) || (part === "step" && at >= 2) || (part === "primary" && at >= 3);
      for (let at = least; at <= 3; at++) {
        const level = at as BarFold;
        const kept = parts.filter(({ part }) => !folds(part, level));
        const sizes = kept.map(({ part, label = "" }) => widths.current.get(`${part}:${label}`) ?? (part === "menu" ? MENU : undefined));
        // Not measured yet: draw it, and measure on the next pass.
        if (sizes.includes(undefined)) return setFold(level);
        if (kept.length < parts.length && !kept.some(({ part }) => part === "menu")) sizes.push(MENU);
        const total = sizes.reduce<number>((sum, size) => sum + (size ?? 0), 0) + ACT_GAP * Math.max(0, sizes.length - 1);
        if (total <= room || level === 3) return setFold(level);
      }
    };
    measure.current();
  });

  useEffect(() => {
    const bar = row.current?.closest<HTMLElement>('[data-slot="shell-bar"]');
    if (!bar) return;
    const watch = new ResizeObserver(() => measure.current());
    watch.observe(bar);
    for (const child of bar.children) if ((child as HTMLElement).dataset.slot !== "shell-actions") watch.observe(child);
    return () => watch.disconnect();
  }, [row]);

  return fold < least ? least : fold;
}
