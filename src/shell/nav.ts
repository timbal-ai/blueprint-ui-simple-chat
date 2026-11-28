import { isShowcaseEnabled } from "@/config";
import { SHOWCASE_NAV } from "@/examples/showcase-nav";
import { Home, NewChat, Settings, type IconComponent } from "@/ui/icons";

export interface NavItem {
  to: string;
  label: string;
  icon: IconComponent;
  /**
   * An action rather than a place (start a new chat): drawn in ink and never
   * shown as selected.
   */
  action?: boolean;
}

export interface NavGroup {
  /** A caption above the rows. The first group usually has none. */
  label?: string;
  items: NavItem[];
}

/**
 * The rail's rows, in groups: the app's places, named by the user's nouns.
 * The shell header takes its title from the matching row.
 */
export const NAV: NavGroup[] = [
  {
    items: [
      { to: "/", label: "Home", icon: Home },
      { to: "/chat", label: "New chat", icon: NewChat, action: true },
    ],
  },
  ...(isShowcaseEnabled ? SHOWCASE_NAV : []),
];

/** Rows pinned to the foot of the rail, above the account. */
export const NAV_FOOTER: NavItem[] = [{ to: "/settings", label: "Settings", icon: Settings }];

export function activeNavItem(pathname: string) {
  return [...NAV.flatMap((group) => group.items), ...NAV_FOOTER].find(
    (item) => pathname === item.to || (item.to !== "/" && pathname.startsWith(`${item.to}/`)),
  );
}

export const APP_TITLE: string = import.meta.env.VITE_APP_TITLE || "Assistant";
