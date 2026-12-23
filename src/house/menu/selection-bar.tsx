import { useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { GlyphButton } from "@/house/controls/glyph-button";
import { num } from "@/house/format";
import { ChevronDown, X } from "@/house/icons";
import { useColumnFit } from "@/house/list/table-fit";
import { words } from "@/house/locale";
import { attempt, moveFocus, type Action } from "./moving";
import "@/styles/launch-menu.css";

const STEPS = ["@menu", "@count"];

export interface SelectionBarProps {
  count: number;
  compact?: boolean;
  glyphs?: boolean;
  total: number;
  onClear: () => void;
  onSelectAll?: () => void;
  actions: readonly Action[];
  returnTo?: RefObject<HTMLElement | null>;
  /** In a table, align this band to the header checkbox and retain one row's own actions. */
  table?: { style: CSSProperties; ownActs?: ReactNode };
}

export function SelectionBar({ count, total, actions, onClear, onSelectAll, table, returnTo, compact, glyphs }: SelectionBarProps) {
  const bar = useRef<HTMLDivElement>(null);
  const acts = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const taken = useColumnFit(() => bar.current, STEPS, `${count}|${table?.ownActs ? 1 : 0}|${actions.map(a => a.label)}`, () => acts.current);
  if (!count) return null;
  const short = taken.includes("@count");
  const say = words.parts.moving.bar;
  const label = words.table.selected(num(count), count);
  function clear() {
    if (busy) return;
    onClear();
    returnTo?.current?.focus();
  }
  async function choose(action: Action) {
    if (busy) return;
    setBusy(true);
    await attempt(action.onSelect);
    setBusy(false);
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;
      if (bar.current) bar.current.querySelector<HTMLButtonElement>("button:enabled")?.focus();
      else returnTo?.current?.focus();
    });
  }
  const items = [
    ...(onSelectAll && count < total ? [{ id: "@all", label: say.all, onSelect: onSelectAll }] : []),
    ...actions,
  ];
  return <div ref={bar} role="toolbar" aria-label={words.table.actions} aria-busy={busy}
    className={`table-bulk tabular-nums ${table ? "" : "launch-bar"}`} style={table?.style}
    onKeyDown={e => {
      if (!e.currentTarget.contains(e.target as Node)) return;
      if (e.key === "Escape") { e.stopPropagation(); clear(); }
      else moveFocus(e);
    }}>
    <span aria-live="polite" className="table-bulk-count">
      <span aria-hidden className="invisible">{short ? num(total) : words.table.selected(num(total), total)}</span>
      {short ? <span><span aria-hidden>{num(count)}</span><span className="sr-only">{label}</span></span> : <span>{label}</span>}
    </span>
    <div ref={acts} className="table-bulk-acts">
      {busy ? <span role="status" className="text-xs">{say.working}</span> : compact || taken.includes("@menu") ?
        <span className="table-bulk-menu shrink-0">
          <DropdownMenu triggerClassName="table-bulk-act" trigger={<>{words.table.actionsMenu}<ChevronDown aria-hidden /></>}
            groups={[{ items: items.map(action => ({ ...action, onSelect: () => void choose(action) })) }]} />
        </span> :
        items.map(action => glyphs && "icon" in action && action.icon ?
          <GlyphButton key={action.id} variant="ghost" label={action.label} onClick={() => void choose(action)}>{action.icon}</GlyphButton> :
          <button key={action.id} type="button" className="table-bulk-act" onClick={() => void choose(action)}>{action.label}</button>)}
      {table?.ownActs}
    </div>
    {glyphs ? <GlyphButton variant="ghost" label={words.table.clearSelection} disabled={busy} onClick={clear}><X /></GlyphButton> :
    <button type="button" className="table-bulk-clear" aria-label={words.table.clearSelection} disabled={busy} onClick={clear}>
      <X aria-hidden />
    </button>}
  </div>;
}
