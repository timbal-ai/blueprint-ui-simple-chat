import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Brand } from "@/app/brand";
import { config } from "@/app/config";
import { NAV_FOOTER } from "@/app/nav";
import { useOptionalCopilot } from "@/house/agent/copilot-state";
import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { useTabFit } from "@/house/controls/tab-fit";
import { FieldChevron, MessageSquare, Moon, Search, Sun } from "@/house/icons";
import { words } from "@/house/locale";
import { useSearch } from "@/house/search/search-state";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { CountBadge } from "@/shell/app-sidebar";
import { activeNavItem, navItems, type NavItem } from "@/shell/nav-model";
import { ScopeMenu } from "@/shell/scope-menu";
import { Tooltip } from "@/stacks/ui/tooltip";

const say = words.shell;
const PLACES = navItems().filter((item) => !NAV_FOOTER.includes(item));

/**
 * The places across the top (`look.nav: "top"`), from `lg`: the mark, the places in one line, and at the
 * right what the rail keeps around them (search, the copilot, the footer's rows, the theme, the account).
 * It stands on the same ground as the rail and wears its inks. The places that do not fit fold into
 * "More". Below `lg` there is no bar: the rail's drawer is the way around, as in every product.
 */
export function TopBar() {
  const { pathname } = useLocation();
  const active = activeNavItem(pathname);
  const search = useSearch();
  const copilot = useOptionalCopilot();
  const { mode, setMode } = useTheme();
  const next = mode === "dark" ? "light" : "dark";

  return (
    <header data-slot="top-bar">
      <Link to="/" aria-label={config.name} className="top-bar-item max-w-60 shrink-0 text-rail-ink-active">
        <Brand />
      </Link>
      <Places active={active} />
      <div className="flex shrink-0 items-center gap-0.5">
        <Tool label={say.search} keys="⌘K" onClick={() => search.setOpen(true)}>
          <Search />
        </Tool>
        {copilot && config.copilot ? (
          <Tool label={config.copilot.name} keys="⌘J" pressed={copilot.open} onClick={copilot.toggle}>
            <MessageSquare />
          </Tool>
        ) : null}
        <Tool label={next === "dark" ? say.darkTheme : say.lightTheme} onClick={() => setMode(next)}>
          {next === "dark" ? <Moon /> : <Sun />}
        </Tool>
        {NAV_FOOTER.map((item) => (
          <Tooltip key={item.to} content={item.label} placement="bottom">
            <Link to={item.to} aria-label={item.label} aria-current={item === active ? "page" : undefined} className="top-bar-item top-bar-tool">
              <item.icon />
            </Link>
          </Tooltip>
        ))}
        <div className="ml-1 flex max-w-44 items-center empty:hidden">
          <ScopeMenu />
        </div>
      </div>
    </header>
  );
}

function Places({ active }: { active?: NavItem }) {
  const navigate = useNavigate();
  const selected = active ? PLACES.indexOf(active) : -1;
  const { strip, ruler, count } = useTabFit(Math.max(0, selected), PLACES.length);
  const folded = PLACES.slice(count);
  const named = selected >= count ? PLACES[selected].label : words.tabOverflow.more;

  return (
    <nav ref={strip} aria-label={say.main} className="relative flex min-w-0 flex-1 items-center gap-0.5">
      {PLACES.slice(0, count).map((item) => (
        <Link key={item.to} to={item.to} aria-current={item === active ? "page" : undefined} className="top-bar-item">
          {item.label}
          {item.useCount ? <CountBadge useCount={item.useCount} /> : null}
        </Link>
      ))}
      {folded.length ? (
        <DropdownMenu
          triggerLabel={words.tabOverflow.label(words.tabOverflow.more, selected >= count ? named : undefined)}
          triggerClassName={cn("top-bar-item", selected >= count && "top-bar-current")}
          trigger={<Face label={named} />}
          groups={[{ items: folded.map((item) => ({ id: item.to, label: item.label, icon: <item.icon />, onSelect: () => navigate(item.to) })) }]}
        />
      ) : null}
      {/* What each place would take, to know how many fit. */}
      <div ref={ruler} aria-hidden inert className="invisible absolute top-0 left-0 flex h-0 overflow-hidden">
        {PLACES.map((item) => (
          <span key={item.to} className="top-bar-item shrink-0">
            {item.label}
            {item.useCount ? <CountBadge useCount={item.useCount} /> : null}
          </span>
        ))}
        <span className="top-bar-item shrink-0">{words.tabOverflow.more}</span>
        <span className="top-bar-item shrink-0">
          <Face label={words.tabOverflow.more} />
        </span>
      </div>
    </nav>
  );
}

const Face = ({ label }: { label: string }) => (
  <span className="flex items-center gap-1">
    {label}
    <FieldChevron aria-hidden className="size-4 shrink-0" />
  </span>
);

function Tool({ label, keys, pressed, onClick, children }: { label: string; keys?: string; pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip content={label} shortcut={keys ? Array.from(keys) : undefined} placement="bottom">
      <button type="button" aria-label={label} aria-pressed={pressed} onClick={onClick} className="top-bar-item top-bar-tool">
        {children}
      </button>
    </Tooltip>
  );
}
