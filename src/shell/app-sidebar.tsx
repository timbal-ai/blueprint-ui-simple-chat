import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

import { Brand } from "@/app/brand";
import { config } from "@/app/config";
import { NAV, NAV_FOOTER } from "@/app/nav";
import { inCall } from "@/chat/voice/call-status";
import { RailCall } from "@/house/agent/copilot-call";
import { RailStatus } from "@/house/agent/copilot-pill-face";
import { useCopilotVoice, useOptionalCopilot } from "@/house/agent/copilot-state";
import { statusFace, useCopilotStatus } from "@/house/agent/copilot-status";
import { MessageSquare, Moon, Search, Sun } from "@/house/icons";
import { words } from "@/house/locale";
import { useSearch } from "@/house/search/search-state";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { activeNavItem, type NavItem } from "@/shell/nav-model";
import { RailLabel, RailToggle } from "@/shell/rail";
import { RAIL_ROW_ICON, railRow, useRail } from "@/shell/rail-state";
import { ScopeMenu } from "@/shell/scope-menu";

const say = words.shell;

/** The field's own colour thinning out over the rows that scroll past a fixed end of the rail. */
const FADE = "after:pointer-events-none after:absolute after:inset-x-0 after:content-['']";

/**
 * What the rail holds, top to bottom, in the reference's admin's order: the
 * product's mark (`app/brand.tsx`) and the fold control, the search field
 * (⌘K), the places from `app/nav.ts` in their groups (the copilot, ⌘J, closes
 * the first), each with what waits there, whatever the app adds under them
 * (`children`), and pinned at the foot the footer rows, the theme, and the
 * scope with the signed-in account (`ScopeMenu`).
 *
 * The rail is near-black with light ink, or the ground `look.rail` picks for
 * the light theme. The rows scroll between the header and the footer, and
 * neither cuts them: a row that runs under one fades into the ground (`FADE`).
 */
export function AppSidebar({ children }: { children?: ReactNode }) {
  const { pathname } = useLocation();
  const { closeDrawer, isMobile } = useRail();
  const active = activeNavItem(pathname);
  const search = useSearch();
  const copilot = useOptionalCopilot();

  return (
    <>
      <div
        data-boot-step
        className={cn(
          "relative z-10 flex shrink-0 items-center justify-between gap-1 pl-(--rail-gutter)",
          FADE,
          "after:top-full after:h-2 after:bg-linear-to-b after:from-sidebar after:to-transparent",
          isMobile ? "min-h-15 py-2 pr-2" : "pt-3 pr-2.25",
        )}
      >
        <Link
          to="/"
          onClick={closeDrawer}
          aria-label={config.name}
          className={cn("flex min-w-0 items-center rounded-(--rail-row-radius) px-(--rail-row-pl) text-rail-ink-active outline-none focus-visible:shadow-(--rail-focus)", isMobile ? "h-11" : "h-7")}
        >
          <Brand large={isMobile} />
        </Link>
        <RailToggle tone="rail" className={cn("shrink-0", isMobile && "size-11 rounded-xl")} />
      </div>

      <nav aria-label={say.main} className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain px-(--rail-gutter) pt-3.25 pb-3">
        <SearchField
          onClick={() => {
            closeDrawer();
            search.setOpen(true);
          }}
        />
        {NAV.map((group, index) => (
          <div key={group.label ?? index} className={cn("flex flex-col gap-(--rail-row-gap)", index === 0 && "mt-3")}>
            {group.label ? <RailLabel>{group.label}</RailLabel> : index > 0 ? <div className="h-3" /> : null}
            {group.items.map((item) => (
              <NavRow key={item.to} item={item} selected={item === active} />
            ))}
            {index === 0 && copilot && config.copilot ? (
              <CopilotRow
                name={config.copilot.name}
                open={copilot.open}
                onClick={() => {
                  closeDrawer();
                  copilot.toggle();
                }}
              />
            ) : null}
          </div>
        ))}
        {children}
      </nav>

      <div
        data-boot-step="foot"
        className={cn(
          "relative z-40 flex shrink-0 flex-col gap-(--rail-row-gap) px-(--rail-gutter) pt-1 pb-3.25",
          FADE,
          "after:bottom-full after:h-6 after:bg-linear-to-t after:from-sidebar after:to-transparent",
        )}
      >
        {NAV_FOOTER.map((item) => (
          <NavRow key={item.to} item={item} selected={item === active} />
        ))}
        <ThemeRow />
        <div className="flex items-center empty:hidden">
          <ScopeMenu />
        </div>
      </div>
    </>
  );
}

/** The key hint of a row or of the search field: the muted ink, regular weight. */
function KeyHint({ children }: { children: ReactNode }) {
  return <span className="shrink-0 font-normal text-rail-caption">{children}</span>;
}

/**
 * The search, drawn as the filled field at the top of the reference's rail: 28px,
 * a 10px cut, the glyph and the placeholder where a row's glyph and label
 * go, the key at the right. It is a button: it opens the app's search.
 */
function SearchField({ onClick }: { onClick: () => void }) {
  const { isMobile } = useRail();
  return (
    <button type="button" onClick={onClick} aria-keyshortcuts="Meta+K Control+K" className="rail-search">
      <Search aria-hidden />
      <span className="min-w-0 flex-1 truncate">{say.search}</span>
      {isMobile ? null : <KeyHint>⌘K</KeyHint>}
    </button>
  );
}

/** What waits in a row: a 20px chip in the rail's badge fill, the count in 11px medium. Nothing while there is nothing. */
export function CountBadge({ useCount }: { useCount: () => number | undefined }) {
  const count = useCount();
  if (!count) return null;
  return (
    <span
      className="grid h-5 min-w-5 shrink-0 place-items-center rounded-(--rail-badge-radius) bg-rail-badge px-1 text-(length:--rail-badge-text) leading-none font-medium text-rail-ink tabular-nums"
      aria-label={say.waiting(count)}
    >
      {count}
    </span>
  );
}

function NavRow({ item, selected }: { item: NavItem; selected: boolean }) {
  const { pathname } = useLocation();
  const { closeDrawer } = useRail();
  const childActive = item.children?.some((child) => child.to === pathname) ?? false;
  const current = selected && !item.action && !childActive;
  return (
    <>
      <Link to={item.to} onClick={closeDrawer} aria-current={current ? "page" : undefined} className={railRow({ active: current, emphasis: item.action })}>
        <item.icon className={RAIL_ROW_ICON} />
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        {item.useCount ? <CountBadge useCount={item.useCount} /> : null}
      </Link>
      {item.children && (selected || childActive)
        ? item.children.map((child) => (
            <Link
              key={child.to}
              to={child.to}
              onClick={closeDrawer}
              aria-current={child.to === pathname ? "page" : undefined}
              className={railRow({ child: true, active: child.to === pathname })}
            >
              <span className="min-w-0 flex-1 truncate">{child.label}</span>
            </Link>
          ))
        : null}
    </>
  );
}

/**
 * Something the rail opens over the screen rather than a place to go: the
 * copilot. Its key sits where a count would. While what it opens is open it is
 * pressed: the ground's hover step with the bright ink, and not the current
 * row's pill and edge, so the rail never shows two current pages: the pill
 * stays with the page under the panel.
 */
export function ToolRow({ label, keys, icon, status, pressed, onClick }: { label: string; keys: string; icon: ReactNode; status?: ReactNode; pressed: boolean; onClick: () => void }) {
  const { isMobile } = useRail();
  return (
    <button type="button" aria-pressed={pressed} className={cn(railRow({ emphasis: pressed }), pressed && "bg-sidebar-accent")} onClick={onClick}>
      {icon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {/* A run's state takes the key hint's room. */}
      {status ? (
        status
      ) : isMobile ? null : (
        <span className="mr-1.5 inline-flex">
          <KeyHint>{keys}</KeyHint>
        </span>
      )}
    </button>
  );
}

/**
 * The copilot's row. What goes on behind the closed panel says itself here
 * too: a run (`RailStatus`) or, with none, a voice call (`RailCall`), whose
 * place is the pill. Its own component, so a word said on the call draws this
 * row again and not the rail.
 */
function CopilotRow({ name, open, onClick }: { name: string; open: boolean; onClick: () => void }) {
  const { status } = useCopilotStatus();
  const voice = useCopilotVoice();
  const face = statusFace(status, name);
  const call = !open && inCall(voice) && voice.status !== "error" ? voice : null;
  return (
    <ToolRow
      label={name}
      keys="⌘J"
      icon={<MessageSquare className={cn(RAIL_ROW_ICON, "group-aria-pressed/row:text-rail-icon-active")} />}
      status={face ? <RailStatus face={face} working={status.kind === "working"} /> : call ? <RailCall call={call} name={name} /> : undefined}
      pressed={open}
      onClick={onClick}
    />
  );
}

function ThemeIcon({ mode, className }: { mode: "light" | "dark"; className?: string }) {
  return mode === "dark" ? <Moon className={className} /> : <Sun className={className} />;
}

/** Where the reference has "Settings": the theme, a row like any other. It switches to the one it is not in. */
function ThemeRow() {
  const { mode, setMode } = useTheme();
  const next = mode === "dark" ? "light" : "dark";
  return (
    <button type="button" className={railRow()} onClick={() => setMode(next)}>
      <ThemeIcon mode={next} className={RAIL_ROW_ICON} />
      <span className="truncate">{next === "dark" ? say.darkTheme : say.lightTheme}</span>
    </button>
  );
}
