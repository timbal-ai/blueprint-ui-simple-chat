import { NAV, NAV_FOOTER } from "@/app/nav";
import type { IconComponent } from "@/house/icons";
import type { SkeletonName } from "@/house/layout/page-skeleton";
import type { PageWidth } from "@/shell/page-body";

export interface NavItem {
  to: string;
  label: string;
  icon: IconComponent;
  /** An action rather than a place (start a new chat): drawn in ink and never shown as selected. */
  action?: boolean;
  /**
   * What waits in this place, counted live: a hook the row calls, usually a
   * `useApiQuery` on a count (`() => useApiQuery<Count>("/api/review/count").data?.count`).
   * Nothing or zero draws no badge.
   */
  useCount?: () => number | undefined;
  /** The shape the page opens on, drawn while its code arrives (`SKELETONS`). Default: one block. */
  skeleton?: SkeletonName;
  /** The page caps its column (`PageBody width`): the fallback holds the same edges. Default: `full`. */
  width?: PageWidth;
  /**
   * Rows under this one, shown in place while this row (or one of them) is
   * the current one: no glyph, indented to the label, muted.
   */
  children?: { to: string; label: string }[];
  /**
   * The page runs to the sheet's edges with controls of its own along the
   * bottom (a map with its player): the copilot's pill does not float over
   * it, except a voice call in progress, short and above those controls. The
   * rail's row and ⌘J still open the panel there.
   */
  noPill?: boolean;
}

export interface NavGroup {
  /** A caption above the rows. The first group usually has none. */
  label?: string;
  items: NavItem[];
}

/** Every row of the rail, the foot's too. */
export const navItems = (): NavItem[] => [...NAV.flatMap((group) => group.items), ...NAV_FOOTER];

/** The row the path belongs to: the deepest one, so a place nested under another row's path keeps its own title. */
export function activeNavItem(pathname: string): NavItem | undefined {
  return navItems()
    .filter((item) => pathname === item.to || (item.to !== "/" && pathname.startsWith(`${item.to}/`)))
    .sort((a, b) => b.to.length - a.to.length)[0];
}
