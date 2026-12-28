import { useEffect, useRef, type ReactNode } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { config } from "@/app/config";
import { useMediaQuery } from "@/lib/use-media-query";
import { useIsMobile } from "@/lib/use-mobile";
import { cn } from "@/lib/utils";
import { CopilotDock } from "@/house/agent/copilot-dock";
import { CopilotPill } from "@/house/agent/copilot-pill";
import { CopilotProvider } from "@/house/agent/copilot-provider";
import { useOptionalCopilot } from "@/house/agent/copilot-state";
import { LiveProvider } from "@/house/live/live-provider";
import { ScopeProvider } from "@/house/scope/scope-provider";
import { useNavPlace } from "@/house/look";
import { SearchProvider } from "@/house/search/search-palette";
import { AppSidebar } from "@/shell/app-sidebar";
import { PageBoundary } from "@/shell/error-boundary";
import { activeNavItem, navItems } from "@/shell/nav-model";
import { Rail, RailProvider, RailToggle } from "@/shell/rail";
import { useRail } from "@/shell/rail-state";
import { ScreenHeaderLead, ScreenHeaderProvider, ScreenHeaderStatus } from "@/shell/screen-header";
import { useScreenHeaderState, useScreenTitle } from "@/shell/screen-header-state";
import { ScrollbarLayer } from "@/shell/scrollbar-layer";
import { useSheetFoot } from "@/shell/sheet-foot";
import { TopBar } from "@/shell/top-bar";

const APP_TITLE = config.name;
/** What the search finds by name: every place of the rail. */
const PLACES = navItems().filter((item) => !item.action);

/** The screen, as the copilot is told it: the rail's name for it and its address. */
const describeScreen = (pathname: string) => {
  const label = activeNavItem(pathname)?.label;
  return label ? `${label} (${pathname})` : pathname;
};

/**
 * The layout route. The shell paints the field (`--sidebar`) and the rail
 * sits on it, full height. The page is a sheet inset in that field: 4px from
 * the top, the right edge and the bottom, flush against the rail, rounded on
 * all four corners (10px), with a ring inside its edge and a
 * soft shadow (`[data-slot="page-sheet"]` in `styles/theme.css`). The seam
 * between the rail and the sheet drags to resize the rail. Below `lg` there is
 * no inset: the sheet is the whole page and the rail is a drawer.
 * `rail` is what the app lists in the rail under its places. A product with few
 * places can have them across the top instead (`look.nav`, `TopBar`): the sheet
 * then hangs from the bar with the same gutter at its other three sides.
 *
 * The viewport never scrolls: each page scrolls inside the sheet, so the
 * header and the chat composer stay put.
 *
 * It holds what every screen shares: the scope (`config.scope`), the live
 * stream (`config.live`), the copilot (`config.copilot`) and the search.
 */
export function AppShell({ rail }: { rail?: ReactNode }) {
  return (
    <AppProviders>
      <Frame rail={rail} />
    </AppProviders>
  );
}

function AppProviders({ children }: { children: ReactNode }) {
  const searched = <SearchProvider places={PLACES}>{children}</SearchProvider>;
  return (
    <ScopeProvider>
      <LiveProvider>
        {config.copilot ? (
          <CopilotProvider copilot={config.copilot} describe={describeScreen}>
            {searched}
          </CopilotProvider>
        ) : (
          searched
        )}
      </LiveProvider>
    </ScopeProvider>
  );
}

function Frame({ rail }: { rail?: ReactNode }) {
  const nav = useNavPlace();
  const isMobile = useIsMobile();
  const top = nav === "top" && !isMobile;
  return (
    <ScreenHeaderProvider>
      <RailProvider>
        <div data-slot="shell" data-nav={top ? "top" : "rail"} className={cn("flex h-dvh overflow-clip bg-sidebar", top && "flex-col")}>
          {top ? (
            <TopBar />
          ) : (
            <Rail>
              <AppSidebar>{rail}</AppSidebar>
            </Rail>
          )}
          <Stage>
            <Workspace />
          </Stage>
        </div>
        <ScrollbarLayer />
      </RailProvider>
    </ScreenHeaderProvider>
  );
}

/**
 * The stage's row: the page's column, and the copilot's room after it
 * (`CopilotDock`). Docked, the copilot is a column of this row, so the page
 * is narrower and nothing is covered; expanded, it grows over the whole row
 * and the page, still the width it had, is out of reach under it. The pill
 * floats at the bottom of the page sheet while the panel is closed, except on
 * a route that asks for none (`noPill`).
 */
function Workspace() {
  const { pathname } = useLocation();
  const copilot = useOptionalCopilot();
  const open = copilot?.open ?? false;
  const layout = copilot?.layout ?? "docked";
  const isMobile = useIsMobile();
  const pill = Boolean(copilot) && !open && !activeNavItem(pathname)?.noPill;
  // Covered by the expanded panel, or by the sheet over a phone.
  const covered = open && (isMobile || layout === "full");
  const sheet = useRef<HTMLElement>(null);
  useSheetFoot(sheet);

  return (
    <div data-slot="stage-row" className="relative flex min-h-0 flex-1">
      {/* A named container: a page can answer to the width it has (`@lg/page:`), which is not the window's once the copilot is docked. */}
      <div data-slot="page-column" inert={covered} className="@container/page flex min-h-0 min-w-0 flex-1 flex-col">
        <main ref={sheet} data-slot="page-sheet" data-pill={pill ? "on" : "off"} className="flex min-h-0 flex-1 flex-col overflow-clip">
          <ShellHeader />
          <div data-slot="page-view" className="flex min-h-0 flex-1 flex-col">
            <PageBoundary>
              <Outlet />
            </PageBoundary>
          </div>
          {config.copilot && copilot ? <CopilotPill copilot={config.copilot} shown={pill} /> : null}
        </main>
      </div>
      {config.copilot && copilot ? <CopilotDock copilot={config.copilot} /> : null}
    </div>
  );
}

/** Everything beside the rail. While the drawer is over it, it is out of reach: no focus, no pointer. */
function Stage({ children }: { children: ReactNode }) {
  const { drawerOpen } = useRail();
  return (
    <div data-slot="stage" inert={drawerOpen} className="flex min-h-0 min-w-0 flex-1 flex-col">
      {children}
    </div>
  );
}

/**
 * The one header every screen shares, snug in the sheet's top corners: the
 * way back and the title at the left, the page's acts at the right. It has
 * two forms and nothing in between, and the page's frame picks which
 * (`styles/theme.css`): a page that uses the sheet's width has the bar form,
 * the place's glyph and its name small, as a breadcrumb; a page in a centred
 * column has the title form, where the bar keeps only the way back with the
 * parent's name and the acts, and the title is large at the top of the
 * column (`PageTitle`). The live value, the «i» and a record's status have a
 * place in both. It is one line at every width: the title is cut, a live
 * value that does not fit steps out, and the acts fold (`HeaderActions`).
 *
 * The rail's control is pinned to the sheet's corner, where the rail went,
 * level with the bar.
 */
function ShellHeader() {
  const { slotRef, values } = useScreenHeaderState();
  const { open, isMobile } = useRail();
  const title = useScreenTitle();
  // Below `lg` the rail's control opens the drawer. From `lg` it only exists
  // while the rail is folded: the rail's own header went with it.
  const top = useNavPlace() === "top";
  const toggle = isMobile ? "lg" : open || top ? undefined : "md";
  const phone = useMediaQuery("(width < 40rem)");
  const grouped = phone && values?.back?.groupControls;

  useEffect(() => {
    document.title = title === APP_TITLE ? APP_TITLE : `${title} · ${APP_TITLE}`;
  }, [title]);

  return (
    <header data-slot="shell-header" className="relative shrink-0 max-lg:border-b max-lg:border-hairline">
      {toggle && !grouped ? (
        <div className="absolute top-0 left-(--sheet-pad) z-10 flex h-(--sheet-line) items-center">
          <RailToggle size={toggle} className="-ml-2" />
        </div>
      ) : null}
      <div
        data-slot="shell-bar"
        data-rail-toggle={grouped ? undefined : toggle}
        data-grouped={grouped || undefined}
        className="relative flex min-h-(--sheet-line) w-full items-center gap-x-2.5 px-(--sheet-pad)"
      >
        {grouped ? <RailToggle className="size-9 rounded-full bg-card shadow-(--shadow-btn-secondary)" /> : null}
        <ScreenHeaderLead title={title} />
        <ScreenHeaderStatus />
        <div ref={slotRef} data-slot="shell-actions" className="ml-auto flex shrink-0 items-center gap-2 empty:hidden" />
      </div>
    </header>
  );
}