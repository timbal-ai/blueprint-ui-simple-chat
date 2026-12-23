import { useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { ChevronRight, Search } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { attempt, filterBranch, moveFocus, type SideItem } from "./moving";
import "@/styles/launch-menu.css";

export type { SideItem } from "./moving";
export interface SideListProps {
  label: string;
  groups: readonly { label: string; items: readonly SideItem[] }[];
  active: string;
  onSelect: (id: string) => void;
  tools?: ReactNode;
}

/** Contents for a secondary panel; the app rail stays with the shell. */
export function SideList({ label, groups, active, onSelect, tools }: SideListProps) {
  const [query, setQuery] = useState("");
  const [folded, setFolded] = useState<string[]>([]);
  const [pending, setPending] = useState<string>();
  const say = words.parts.moving.side;
  const matches = groups.map(group => ({ ...group, items: filterBranch(group.items, query) })).filter(group => group.items.length);
  function branch(items: readonly SideItem[]): ReactNode {
    return items.map(({ id, label, children, count, icon, detail, action }) => {
      const expanded = !!query.trim() || !folded.includes(id);
      const parent = !!children?.length;
      return <div key={id}>
        <div className="flex items-center gap-1">
          <button type="button" aria-current={active === id ? "page" : undefined}
            aria-expanded={parent ? expanded : undefined} aria-disabled={parent && !!query.trim() || undefined}
            className="launch-row min-w-0 flex-1 py-1.5 text-left"
            onClick={() => {
              if (!parent) onSelect(id);
              else if (!query.trim()) setFolded(expanded ? [...folded, id] : folded.filter(x => x !== id));
            }}>
            {parent && <ChevronRight className={`size-3.5 shrink-0 ${expanded ? "rotate-90" : ""}`} />}
            {icon && <span className="shrink-0 [&>svg]:size-4">{icon}</span>}
            <span className="min-w-0 flex-1 wrap-anywhere">{label}
              {detail && <span className="block text-xs text-ink-secondary">{detail}</span>}
            </span>
            {count !== undefined && <span aria-label={num(count)} className="text-xs tabular-nums">{count > 99 ? say.more(num(99)) : num(count)}</span>}
          </button>
          {action && <Button size="xs" variant="secondary" disabled={!!pending} onClick={async () => {
            setPending(id);
            await attempt(action.onSelect);
            setPending(undefined);
          }}>{action.label}</Button>}
        </div>
        {parent && expanded && <div className="ms-3 border-s border-hairline ps-1">{branch(children)}</div>}
      </div>;
    });
  }
  return <nav className="launch-surface space-y-4" aria-label={label} onKeyDown={e => {
    if (e.key === "Escape") setQuery("");
    else moveFocus(e);
  }}>
    <div className="flex items-center justify-between gap-2 text-heading font-medium">{label}{tools}</div>
    <Input aria-label={say.filter} placeholder={say.filter} leadingIcon={<Search />} value={query} onChange={e => setQuery(e.target.value)} />
    {matches.map(group => <div key={group.label}>
      <p className="mb-1 px-2 text-xs text-ink-secondary">{group.label}</p>
      {branch(group.items)}
    </div>)}
    {!matches.length && <p role="status" className="text-body text-ink-secondary">{words.controls.empty}</p>}
  </nav>;
}
