import { useState, type ReactNode } from "react";
import { LayoutGrid, Search } from "@/house/icons";
import { words } from "@/house/locale";
import { fold } from "@/house/list/table-filter";
import { safeHref } from "@/lib/safe-url";
import { Input } from "@/stacks/ui/input";
import { LaunchMenu } from "./launch-menu";
import { moveFocus } from "./moving";

type App = { label: string; href: string; icon: ReactNode; description?: string };
export interface AppSwitcherProps {
  groups: readonly { label: string; apps: readonly App[] }[];
  current?: string;
  grid?: boolean;
}

export function AppSwitcher(props: AppSwitcherProps) {
  const { label } = words.parts.moving.apps;
  return <LaunchMenu label={label} trigger={<><LayoutGrid className="size-4" />{label}</>}>
    {close => <Apps {...props} close={close} />}
  </LaunchMenu>;
}

function Apps({ groups, current, grid, close }: AppSwitcherProps & { close: () => void }) {
  const [query, setQuery] = useState("");
  const { search } = words.parts.moving.apps;
  const matches = groups.map(group => ({ ...group, apps: group.apps.filter(app =>
    safeHref(app.href) && fold(`${app.label} ${app.description ?? ""}`).includes(fold(query.trim()))) }))
    .filter(group => group.apps.length);
  return <div className="space-y-2 p-1" onKeyDown={e => {
    if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
      e.preventDefault();
      e.currentTarget.querySelector("a")?.click();
    } else moveFocus(e, grid ? 3 : 1);
  }}>
    <Input aria-label={search} placeholder={search} leadingIcon={<Search />} value={query} onChange={e => setQuery(e.target.value)} />
    {!matches.length && <p role="status" className="p-3 text-body text-ink-secondary">{words.controls.empty}</p>}
    {matches.map(group => <div key={group.label}>
      <p className="px-2 py-1 text-xs text-ink-secondary">{group.label}</p>
      <div className={grid ? "grid grid-cols-3" : ""}>
        {group.apps.map(app => <a key={app.href} href={safeHref(app.href) ?? undefined} onClick={close}
          aria-current={app.href === current ? "page" : undefined}
          className={`launch-row ${grid ? "flex-col py-3 text-center" : "py-2"}`}>
          <span className="shrink-0 [&>svg]:size-4">{app.icon}</span>
          <span className="min-w-0 wrap-anywhere">{app.label}
            {!grid && app.description && <span className="block text-xs text-ink-secondary">{app.description}</span>}
          </span>
        </a>)}
      </div>
    </div>)}
  </div>;
}
