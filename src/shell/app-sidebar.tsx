import type { ReactNode } from "react";
import { useOptionalSession } from "@timbal-ai/timbal-react";
import { Link, useLocation } from "react-router-dom";

import { ChevronRight, LogOut, Moon, Sun, TimbalMark } from "@/ui/icons";
import { RailLabel, RailToggle } from "@/shell/rail";
import { Avatar } from "@/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { activeNavItem, APP_TITLE, NAV, NAV_FOOTER, type NavItem } from "@/shell/nav";
import { RAIL_ROW_ICON, railRow, useRail } from "@/shell/rail-state";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/**
 * What the rail holds, top to bottom (timbal-platform `LeftDrawer.js`): one
 * header row with the fold control and the app's name, the rows from
 * `nav.ts` in their groups, whatever the app adds under them (`children`: the
 * chat template lists recent conversations there), the footer rows, and one
 * row for the account, or for the theme when nobody is signed in. 12px gutters; as a
 * drawer the header's controls grow to 44px.
 */
export function AppSidebar({ children }: { children?: ReactNode }) {
  const { pathname } = useLocation();
  const { closeDrawer, isMobile } = useRail();
  const active = activeNavItem(pathname);

  return (
    <>
      <div className={cn("flex shrink-0 items-center gap-1 pl-3", isMobile ? "min-h-15 py-2 pr-2" : "min-h-8 pt-3 pr-2.5")}>
        <RailToggle className={cn("hover:bg-sidebar-accent", isMobile && "size-11 rounded-xl")} />
        <Link
          to="/"
          onClick={closeDrawer}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-2 rounded-lg pr-2 pl-[7px] text-rail-ink-active outline-none focus-visible:shadow-(--shadow-focus)",
            isMobile ? "h-11" : "h-8",
          )}
        >
          <TimbalMark className="size-[18px] shrink-0" />
          <span className="truncate">{APP_TITLE}</span>
        </Link>
      </div>

      <nav
        aria-label="Main"
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-(--rail-gutter) pt-2 pb-3"
      >
        {NAV.map((group, index) => (
          <div key={group.label ?? index} className="flex flex-col gap-(--rail-row-gap)">
            {group.label ? <RailLabel>{group.label}</RailLabel> : null}
            {group.items.map((item) => (
              <NavRow key={item.to} item={item} selected={item === active} />
            ))}
          </div>
        ))}
        {children}
      </nav>

      <div className="flex shrink-0 flex-col gap-(--rail-row-gap) px-(--rail-gutter) pt-1 pb-3">
        {NAV_FOOTER.map((item) => (
          <NavRow key={item.to} item={item} selected={item === active} />
        ))}
        <Account />
      </div>
    </>
  );
}

function NavRow({ item, selected }: { item: NavItem; selected: boolean }) {
  const { closeDrawer } = useRail();
  const current = selected && !item.action;
  return (
    <Link
      to={item.to}
      onClick={closeDrawer}
      aria-current={current ? "page" : undefined}
      className={railRow({ active: current, emphasis: item.action })}
    >
      <item.icon className={RAIL_ROW_ICON} />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function ThemeIcon({ mode, className }: { mode: "light" | "dark"; className?: string }) {
  return mode === "dark" ? <Moon className={className} /> : <Sun className={className} />;
}

/**
 * The footer row (timbal-platform `UserWidget.js`): 32px, a 24px avatar, the
 * name, a small chevron. Signed in, it is the account: the email, the theme
 * and sign out live in its menu. With no session (auth off in local dev) it is
 * the theme switch.
 */
function Account() {
  const session = useOptionalSession();
  const { isMobile } = useRail();
  const { mode, setMode } = useTheme();
  const next = mode === "dark" ? "light" : "dark";
  const themeLabel = next === "dark" ? "Dark theme" : "Light theme";
  const user = session?.user;

  if (!user) {
    return (
      <button type="button" className={railRow()} onClick={() => setMode(next)}>
        <ThemeIcon mode={next} className={RAIL_ROW_ICON} />
        <span className="truncate">{themeLabel}</span>
      </button>
    );
  }

  const name = user.user_name || user.user_email;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "group/account flex w-full items-center justify-between gap-1.5 rounded-(--rail-row-radius) px-(--rail-row-pl) text-left outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-sidebar-accent focus-visible:shadow-(--shadow-focus) aria-expanded:bg-sidebar-selected",
            isMobile ? "h-11" : "h-8",
          )}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <Avatar name={name} size="xs" />
            <span className="truncate text-rail-ink-active">{name}</span>
          </span>
          <ChevronRight className="size-2.5 shrink-0 rotate-90 text-ink-tertiary transition-transform duration-(--duration-quick) ease-(--ease-smooth-out) group-aria-expanded/account:-rotate-90 motion-reduce:transition-none" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" sideOffset={6} className="min-w-56">
        <DropdownMenuLabel className="grid pb-1.5 leading-tight">
          <span className="truncate text-sm font-medium text-ink">{name}</span>
          <span className="truncate">{user.user_email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => setMode(next)}>
          <ThemeIcon mode={next} />
          {themeLabel}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => session.logout()}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
