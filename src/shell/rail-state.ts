import { createContext, useContext } from "react";

import { cn } from "@/lib/utils";

export interface RailState {
  /** From `lg`: the rail is docked. Folded, it is gone and only the sheet's gutter is left. */
  open: boolean;
  /** Below `lg` the rail is a drawer and this says whether it is showing. */
  drawerOpen: boolean;
  isMobile: boolean;
  /** Folds or unfolds the rail; below `lg`, opens or closes the drawer. */
  toggle: () => void;
  closeDrawer: () => void;
}

export const RailContext = createContext<RailState | null>(null);

export function useRail() {
  const value = useContext(RailContext);
  if (!value) throw new Error("useRail must be used inside <RailProvider>");
  return value;
}

/**
 * A rail row (timbal-platform `src/design/wealthfront.css`, `MenuButton.js`):
 * 36px tall with an 8px cut, the icon 10px from the label, 14/22 regular. The
 * row keeps a 1px transparent edge, so the selected mark sits 1px inside it.
 *
 * Hover is the field's step down. Selected is a raised white pill (the face
 * and inset edge of a raised control), never a darker fill.
 */
export function railRow({
  active = false,
  emphasis = false,
  quiet = false,
}: {
  active?: boolean;
  /** The rail's one action (New chat): the primary ink, never selected. */
  emphasis?: boolean;
  /** A list of chats: one ink step back until it is pointed at or open. */
  quiet?: boolean;
} = {}) {
  return cn(
    "group/row relative isolate flex h-(--rail-row-h) w-full shrink-0 items-center gap-2.5 rounded-(--rail-row-radius) border border-transparent bg-clip-padding pr-3 pl-(--rail-row-pl) text-left text-sm font-normal outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) focus-visible:shadow-(--shadow-focus)",
    active
      ? "text-rail-ink-active before:absolute before:inset-0 before:-z-10 before:rounded-(--rail-row-radius) before:[background-image:var(--rail-pill-face)] before:shadow-(--shadow-control)"
      : cn(
          "hover:bg-sidebar-accent",
          emphasis ? "text-rail-ink-active" : "text-rail-ink",
          quiet && "hover:text-rail-ink-active focus-visible:text-rail-ink-active",
        ),
  );
}

/** A row's glyph: 16px in the rail's icon ink, the label's ink once the row is current. */
export const RAIL_ROW_ICON = "size-4 shrink-0 text-rail-icon group-aria-[current=page]/row:text-rail-icon-active";
