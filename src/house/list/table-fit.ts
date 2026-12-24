import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import type { DataTableColumn } from "@/house/controls/data-table";
import { heldWidth } from "@/house/layout/held-width";

/**
 * A column of a house table (`TablePanel`): the base's column, plus how much
 * it matters when the table is narrow.
 */
export type TableColumn<T> = DataTableColumn<T> & {
  /**
   * When the table does not fit its frame, the columns step out the highest number first and, among equals, the
   * rightmost first. Leave it out for 2. A 1 stays while anything else can give way (`fitSteps`): it is the last to
   * step out, never for a column a person brought back, and the first column never does. A column that stepped out
   * stays in the columns menu, where a person can bring it back.
   */
  priority?: number;
};

/** A step of the fit that is not a column: the cells' side inset tightens. */
export const TIGHT = "@tight";
/** A step of the fit that is not a column: the row acts leave their column and come with the row when it is chosen. */
export const FOLD_ACTIONS = "@actions";
/** Whether a step of the fit is a column's (`TIGHT` and `FOLD_ACTIONS` are not). */
export const isColumnStep = (step: string) => step !== TIGHT && step !== FOLD_ACTIONS;

const DEFAULT_PRIORITY = 2;
/** A cut line is too squeezed under this width (or its own cap, or its whole text, when either is less). */
const CUT_FLOOR = 72;

const WINDOW_SHOWN = /^(sm|md|lg|xl|2xl):table-cell$/;
const WINDOW_PRIORITY: Record<string, number> = { sm: 3, md: 4, lg: 5, xl: 6, "2xl": 7 };

/**
 * A column written against the window (`hidden md:table-cell`) is read as a priority instead: the window is not
 * the table's width once the copilot is docked or the table sits in half a row, so no column follows it.
 */
export function byPriority<T>(column: TableColumn<T>): TableColumn<T> {
  const tokens = column.className?.split(/\s+/).filter(Boolean) ?? [];
  const shownAt = tokens.find((token) => WINDOW_SHOWN.test(token));
  if (!shownAt || !tokens.includes("hidden")) return column;
  const className = tokens.filter((token) => token !== "hidden" && !WINDOW_SHOWN.test(token)).join(" ");
  return { ...column, className: className || undefined, priority: column.priority ?? WINDOW_PRIORITY[shownAt.split(":")[0]] };
}

/**
 * What gives way, in order, until the table fits its frame without moving sideways: the columns by `priority`,
 * then the cells' side inset (`TIGHT`), then the row acts' column when the rows can be chosen (`FOLD_ACTIONS`: the
 * acts of the one row chosen join the bulk bar), then the 1s, the rightmost first. Never the first column, never
 * one a person asked for. Once a person has brought a column back, the 1s stay too: what they asked for is added,
 * never swapped for what the table keeps, and the table may then move inside its frame.
 */
export function fitSteps<T>(columns: TableColumn<T>[], kept: string[], { foldActions = false }: { foldActions?: boolean } = {}): string[] {
  const free = columns
    .slice(1)
    .map((column, index) => ({ id: column.id, rank: column.priority ?? DEFAULT_PRIORITY, index }))
    .filter((column) => !kept.includes(column.id));
  const yielding = free.filter((column) => column.rank > 1).sort((a, b) => b.rank - a.rank || b.index - a.index);
  const asked = columns.some((column) => kept.includes(column.id));
  const lastly = asked ? [] : free.filter((column) => column.rank <= 1).sort((a, b) => b.index - a.index);
  return [...yielding.map((column) => column.id), TIGHT, ...(foldActions ? [FOLD_ACTIONS] : []), ...lastly.map((column) => column.id)];
}

/** A cut line (`.truncate`) left narrower than it can be read: the table does not fit even though it does not overflow. */
function squeezed(frame: HTMLElement): boolean {
  for (const cut of frame.querySelectorAll<HTMLElement>("tbody .truncate")) {
    if (cut.scrollWidth <= cut.clientWidth + 1) continue;
    const cap = Number.parseFloat(getComputedStyle(cut).maxWidth);
    const floor = Math.min(CUT_FLOOR, cut.scrollWidth, Number.isFinite(cap) ? cap : CUT_FLOOR);
    if (cut.clientWidth < floor - 1) return true;
  }
  return false;
}

/** The room a frame gives its content: its own, or the width it is held at while the docked copilot covers its end. */
const roomOf = (frame: HTMLElement) => Math.round(heldWidth(frame) ?? frame.clientWidth);

/** What the frame asks for as it is drawn now: a step more, the last one back, or nothing. */
function due(frame: HTMLElement, inner: HTMLElement, order: string[], out: { id: string; at: number }[]): "step" | "back" | null {
  const room = roomOf(frame);
  if (inner.scrollWidth > (inner === frame ? room : inner.clientWidth) + 1 || squeezed(inner)) return out.length < order.length ? "step" : null;
  const last = out.at(-1);
  return last && room > last.at ? "back" : null;
}

/**
 * Which steps (`fitSteps`: columns, and the two that are not) are taken so the table fits its frame. Measured on the table's own frame, so it answers to the room
 * the table really has (the page column, half a row; under the docked copilot, the width it is held at), never to the window. Each pass happens
 * before the browser paints: the table is never seen too wide.
 *
 * While the table runs past its frame or squeezes a cut line under its floor, the next column in `order` steps out,
 * noting the width it left at; when the frame is wider than that again, the last one to leave comes back, and steps
 * out again if it still does not fit. Other rows (`content`) start again from every column. A frame that moves (the
 * rail folding, the copilot docking) draws the table again only when a step is due, never on every frame.
 *
 * `inner` is what overflows when it is not the frame itself (a bar's acts inside the bar): the room is still the
 * frame's, so a step that widens `inner` (a shorter count beside it) does not undo itself.
 */
export function useColumnFit(frame: () => HTMLElement | null, order: string[], content: string, inner?: () => HTMLElement | null): string[] {
  const [out, setOut] = useState<{ id: string; at: number }[]>([]);
  const [, remeasure] = useState(0);
  const seen = useRef(`${order.join()}|${content}`);
  const observed = useRef<HTMLElement | null>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const latest = useRef({ order, out, inner });

  // Each pass measures what the last one drew, and stops once nothing changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    latest.current = { order, out, inner };
    const el = frame();
    if (observed.current !== el) {
      observer.current?.disconnect();
      observed.current = el;
      if (el && typeof ResizeObserver !== "undefined") {
        observer.current = new ResizeObserver(() => {
          const { current: at } = observed;
          const now = latest.current;
          if (at && due(at, now.inner?.() ?? at, now.order, now.out)) flushSync(() => remeasure((tick) => tick + 1));
        });
        observer.current.observe(el);
        if (el.firstElementChild) observer.current.observe(el.firstElementChild);
      }
    }
    if (!el) return;

    const signature = `${order.join()}|${content}`;
    if (seen.current !== signature) {
      seen.current = signature;
      if (out.length) return setOut([]);
    }
    const step = due(el, inner?.() ?? el, order, out);
    if (step === "back") return setOut(out.slice(0, -1));
    const next = step && order.find((id) => !out.some((column) => column.id === id));
    if (next) setOut([...out, { id: next, at: roomOf(el) }]);
  });

  useLayoutEffect(
    () => () => {
      observer.current?.disconnect();
      observed.current = null;
    },
    [],
  );

  return out.map((column) => column.id);
}
