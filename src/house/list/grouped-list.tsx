import { Fragment, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { num } from "@/house/format";
import { ChevronDown, ChevronRight, TriangleAlert, User } from "@/house/icons";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { RecordLink } from "@/lib/record-link";
import { Avatar } from "@/stacks/ui/avatar";

export type Priority = "none" | "low" | "medium" | "high" | "urgent";
export interface GroupedRow {
  id: string;
  title: string;
  description?: ReactNode;
  reference?: string;
  person?: string | null;
  priority?: Priority;
  trailing?: ReactNode;
  actions?: ReactNode;
}
export interface ListGroup {
  id: string;
  label: string;
  mark?: ReactNode;
  rows: readonly GroupedRow[];
}
export interface GroupedListProps {
  groups: readonly ListGroup[];
  selected?: string;
  /** Each row opens its own page; folding and trailing actions stay separate. */
  rowHref?: (row: GroupedRow) => string;
  onSelect?: (id: string) => void;
  folded?: readonly string[];
  onFoldChange?: (ids: string[]) => void;
  className?: string;
  empty?: ReactNode;
}

const t = words.parts.datagrid.group;
export function PriorityMark({ priority }: { priority: Priority }) {
  const level = ["none", "low", "medium", "high"].indexOf(priority);
  return <span role="img" aria-label={`${t.priority}: ${words.parts.datagrid.issues[priority]}`} className="inline-flex size-4 shrink-0 items-end justify-center gap-0.5 pb-0.5">
    {priority === "urgent" ? <TriangleAlert className="size-4 text-danger" /> :
      ["h-1.5", "h-2.5", "h-3.5"].map((height, i) => <span key={height} className={cn("w-0.75 rounded-full bg-current", height, i >= level && "opacity-20")} />)}
  </span>;
}

export function GroupedList({ groups, selected, onSelect, rowHref, folded, onFoldChange, className, empty = t.empty }: GroupedListProps) {
  const [local, setLocal] = useState<string[]>([]);
  const [focus, setFocus] = useState("");
  const refs = useRef(new Map<string, HTMLElement>());
  const closed = folded ?? local;
  const populated = groups.filter(g => g.rows.length);
  const nodes = populated.flatMap(group => [
    { key: `g:${group.id}`, group, row: null },
    ...closed.includes(group.id) ? [] : group.rows.map(row => ({ key: `r:${row.id}`, group, row })),
  ]);
  const tab = nodes.find(n => n.key === focus) ?? nodes.find(n => n.row?.id === selected) ?? nodes[0];
  function fold(id: string, hide: boolean) {
    const next = hide ? [...new Set([...closed, id])] : closed.filter(v => v !== id);
    setLocal(next);
    onFoldChange?.(next);
  }
  function keys(e: KeyboardEvent, i: number) {
    const node = nodes[i];
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    let next = i;
    switch (e.key) {
      case "ArrowLeft":
        fold(node.group.id, true);
        next = nodes.findIndex(n => n.group === node.group && !n.row);
        break;
      case "ArrowRight":
        if (closed.includes(node.group.id)) fold(node.group.id, false);
        else if (!node.row) next++;
        break;
      case "ArrowDown": case "ArrowUp": {
        const step = e.key === "ArrowDown" ? 1 : -1;
        next += step;
        while (nodes[next] && !nodes[next].row && !closed.includes(nodes[next].group.id)) next += step;
        break;
      }
      case "Home": next = 0; break;
      case "End": next = nodes.length - 1; break;
      default: return;
    }
    e.preventDefault();
    const target = nodes[next];
    if (!target || next === i) return;
    refs.current.get(target.key)?.focus();
    if (target.row && !rowHref) onSelect?.(target.row.id);
  }
  return <div data-slot="grouped-list" className={cn("@container/rows min-w-0 space-y-0.5 text-body text-ink", className)}>
    {!nodes.length && <div role="status" className="p-5 text-center text-ink-secondary">{empty}</div>}
    {nodes.map(({ key, group, row }, i) => {
      const hidden = closed.includes(group.id);
      const Chevron = hidden ? ChevronRight : ChevronDown;
      const look = cn("flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-colors hover:bg-fill motion-reduce:transition-none max-sm:min-h-11",
        row ? "min-h-10 aria-current:bg-brand-tint" : "mt-1.5 min-h-9 bg-surface-sunken font-medium first:mt-0");
      const content = row ? <>
          {row.priority && <PriorityMark priority={row.priority} />}
          {row.reference && <span className="hidden w-16 shrink-0 font-mono text-xs text-ink-secondary @xs/rows:block">{row.reference}</span>}
          {group.mark}
          <span className="min-w-0 flex-1">
            <span className="hidden text-sm font-medium text-ink @xs/rows:block"><Truncated text={row.title} /></span>
            <span className="block text-sm font-medium wrap-anywhere text-ink @xs/rows:hidden">{row.title}</span>
            {row.description && <span className="mt-1 block text-xs text-ink-secondary">{row.description}</span>}
          </span>
          {row.trailing}
          {row.person ? <Avatar size="xs" name={row.person} className="shrink-0" /> : row.person === null &&
            <span aria-label={words.parts.datagrid.facts.unassigned} className="grid size-6 shrink-0 place-items-center rounded-full border border-dashed border-dash text-ink-tertiary"><User className="size-3.5" /></span>}
        </> : <><Chevron className="size-3.5 text-ink-secondary" />{group.mark}{group.label}<span className="text-xs font-normal tabular-nums text-ink-secondary">{num(group.rows.length)}</span></>;
      if (row && rowHref) return <Fragment key={key}>
        <div onKeyDown={e => keys(e, i)} ref={el => {
          const link = el?.querySelector("a");
          if (link) refs.current.set(key, link); else refs.current.delete(key);
        }}>
          <RecordLink to={rowHref(row)} className={look}>{content}</RecordLink>
        </div>
        {row.actions}
      </Fragment>;
      return <Fragment key={key}><button type="button" ref={el => { if (el) refs.current.set(key, el); else refs.current.delete(key); }}
        tabIndex={rowHref || key === tab.key ? 0 : -1} onFocus={() => setFocus(key)} onKeyDown={e => keys(e, i)}
        aria-expanded={!row ? !hidden : undefined} aria-current={row && row.id === selected ? "true" : undefined}
        onClick={() => row ? onSelect?.(row.id) : fold(group.id, !hidden)}
        className={look}>{content}</button>{row?.actions}</Fragment>;
    })}
  </div>;
}
