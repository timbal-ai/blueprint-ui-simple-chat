import { useEffect, type ReactNode } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { AppSidebar } from "@/shell/app-sidebar";
import { ScreenHeaderProvider } from "@/shell/screen-header";
import { Rail, RailProvider, RailToggle } from "@/shell/rail";
import { activeNavItem, APP_TITLE } from "@/shell/nav";
import { useScreenHeaderState } from "@/shell/screen-header-state";
import { useRail } from "@/shell/rail-state";

/**
 * The layout route: the platform's inset shell (timbal-platform
 * `src/app/OrgPage/orgPageSheet.js`, `src/design/wealthfront.css`). The shell
 * paints the field (`--sidebar`) and the rail sits on it, full height. The page
 * is a sheet inset in that field: 7px below the top and off the right edge, flush against
 * the rail and the bottom, with 12px top corners, a ring inside its edge and a
 * soft shadow (`[data-slot="page-sheet"]` in `styles/theme.css`). Below `lg`
 * there is no inset: the sheet is the whole page and the rail is a drawer.
 * `rail` is what the app lists in the rail under its places.
 *
 * The viewport never scrolls: each page scrolls inside the sheet, so the
 * header and the chat composer stay put.
 */
export function AppShell({ rail }: { rail?: ReactNode }) {
  return (
    <ScreenHeaderProvider>
      <RailProvider>
        <div className="flex h-dvh overflow-hidden bg-sidebar">
          <Rail>
            <AppSidebar>{rail}</AppSidebar>
          </Rail>
          <div data-slot="stage" className="flex min-w-0 flex-1 flex-col">
            <main data-slot="page-sheet" className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <ShellHeader />
              <div className="flex min-h-0 flex-1 flex-col">
                <Outlet />
              </div>
            </main>
          </div>
        </div>
      </RailProvider>
    </ScreenHeaderProvider>
  );
}

/**
 * The one header every screen shares. It sits on the sheet, not on the field:
 * the title (from the rail's row unless the page names something more
 * specific), one line of live values beside it, and the page's actions on the
 * right, on the column every page shares (`--sheet-max`). From `lg` it is as
 * tall as the corner slot the rail's control is pinned to and starts past it,
 * so folding the rail never moves the title. Below `lg` it carries the
 * control that opens the drawer, over a hairline.
 */
function ShellHeader() {
  const { pathname } = useLocation();
  const { values, slotRef } = useScreenHeaderState();
  const title = values?.title ?? activeNavItem(pathname)?.label ?? APP_TITLE;

  useEffect(() => {
    document.title = title === APP_TITLE ? APP_TITLE : `${title} · ${APP_TITLE}`;
  }, [title]);

  return (
    <header className="relative shrink-0 max-lg:border-b max-lg:border-hairline">
      <div className="mx-auto flex min-h-12 w-full max-w-(--sheet-max) items-center gap-2.5 px-(--sheet-pad) lg:h-(--sheet-bar)">
        <SheetRailToggle />
        <div className="flex min-w-0 flex-1 items-baseline gap-2">
          <h1 className="min-w-0 shrink-0 truncate font-medium text-ink only:shrink">{title}</h1>
          {values?.description ? (
            <p className="min-w-0 truncate text-ink-secondary">{values.description}</p>
          ) : null}
        </div>
        <div ref={slotRef} className="flex shrink-0 items-center gap-2" />
      </div>
    </header>
  );
}

/**
 * The rail's control, on the sheet. Below `lg` it opens the drawer and leads
 * the header. From `lg` it only exists while the rail is folded (the rail's
 * own header went with it), pinned 10px inside the sheet's corner.
 */
function SheetRailToggle() {
  const { open, isMobile } = useRail();
  if (isMobile) return <RailToggle size="lg" />;
  if (open) return null;
  return <RailToggle className="absolute top-(--sheet-pin) left-(--sheet-pin)" />;
}
