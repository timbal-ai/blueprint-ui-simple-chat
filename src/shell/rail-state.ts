import { createContext, useContext } from "react";

import { cn } from "@/lib/utils";

export interface RailState {
  /** From `lg`: the rail is docked. Folded, it is gone and only the sheet's gutter is left. */
  open: boolean;
  /** Below `lg` the rail is a drawer and this says whether it is showing. */
  drawerOpen: boolean;
  isMobile: boolean;
  /** The docked rail's width in px: the user's, once the seam has been dragged. */
  width: number;
  /** The seam is being dragged: the width follows the pointer with no easing. */
  resizing: boolean;
  /** Folds or unfolds the rail; below `lg`, opens or closes the drawer. */
  toggle: () => void;
  closeDrawer: () => void;
  /** Docks or folds the rail, and remembers it. */
  setOpen: (open: boolean) => void;
  /** Sets the docked width, held to `RAIL_WIDTH`, and remembers it. */
  setWidth: (width: number) => void;
  setResizing: (resizing: boolean) => void;
}

/** How narrow and how wide the docked rail can be dragged, and where it starts (px). */
export const RAIL_WIDTH = { min: 192, max: 320, base: 216 } as const;

export const RailContext = createContext<RailState | null>(null);

export function useRail() {
  const value = useContext(RailContext);
  if (!value) throw new Error("useRail must be used inside <RailProvider>");
  return value;
}

/**
 * A rail row, measured from the reference's admin: 28px tall with a 10px cut, a 7px
 * inset to the glyph, 8px from the glyph to the label, 13/20 medium in the
 * rail's light ink. As a drawer it is a 44px target with a 16px label and an
 * 18px glyph (`--rail-row-*` in `styles/theme.css`).
 *
 * Hover is the ground's step up (white at 7%), held down a touch deeper (10%).
 * The current row is one step further (white at 12%) with a 1px inner edge,
 * its label and glyph white; moving to another row, the two cross-fade.
 * A child row (`child`) has no glyph: it starts where the labels start and
 * stays in the muted ink until it is the current one.
 */
export function railRow({
  active = false,
  emphasis = false,
  quiet = false,
  child = false,
}: {
  active?: boolean;
  /** The rail's one action (New chat): the brightest ink, never selected. */
  emphasis?: boolean;
  /** A list of chats: one ink step back until it is pointed at or open. */
  quiet?: boolean;
  /** A row under the current one: no glyph, indented to the label, muted. */
  child?: boolean;
} = {}) {
  return cn(
    "group/row relative isolate flex h-(--rail-row-h) w-full shrink-0 items-center gap-2 rounded-(--rail-row-radius) pr-1 text-left text-(length:--rail-row-text) leading-5 font-medium outline-none transition-[color,background-color,box-shadow] duration-(--duration-quick) ease-(--ease-smooth-out) focus-visible:shadow-(--rail-focus)",
    child ? "pl-(--rail-child-pl)" : "pl-(--rail-row-pl)",
    active
      ? "bg-(--rail-pill) text-rail-ink-active inset-ring inset-ring-(color:--rail-edge)"
      : cn(
          "hover:bg-sidebar-accent active:bg-(--rail-pressed)",
          emphasis ? "text-rail-ink-active" : child ? "text-rail-caption hover:text-rail-ink focus-visible:text-rail-ink" : "text-rail-ink",
          quiet && "hover:text-rail-ink-active focus-visible:text-rail-ink-active",
        ),
  );
}

/** A row's glyph: 16px (18px in the drawer) in the rail's icon ink, the label's ink once the row is current. */
export const RAIL_ROW_ICON = "size-(--rail-row-icon) shrink-0 text-rail-icon group-aria-[current=page]/row:text-rail-icon-active";
