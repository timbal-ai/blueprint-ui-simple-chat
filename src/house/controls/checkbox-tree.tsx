import { useState, type KeyboardEvent } from "react";
import { num } from "@/house/format";
import { ChevronRight } from "@/house/icons";
import { words } from "@/house/locale";
import { Checkbox } from "@/stacks/ui/checkbox";
import { IconButton } from "@/stacks/ui/icon-button";
import { checkState, leaves, setChecked, type CheckNode } from "./choice-model";
import "@/styles/choice.css";

export type { CheckNode } from "./choice-model";
export interface CheckboxTreeProps {
  label: string;
  nodes: readonly CheckNode[];
  value: readonly string[];
  onChange: (ids: string[]) => void;
  defaultCollapsed?: readonly string[];
}

export function CheckboxTree({ label, nodes, value, onChange, defaultCollapsed = [] }: CheckboxTreeProps) {
  const [closed, setClosed] = useState(defaultCollapsed);
  const say = words.parts.choice.tree;
  const ids = leaves(nodes);
  const total = checkState(ids, value);

  function navigate(event: KeyboardEvent<HTMLElement>) {
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    const inputs = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>("input:enabled"));
    const index = inputs.indexOf(event.target as HTMLInputElement);
    if (index < 0) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? inputs.length - 1 : index + (event.key === "ArrowUp" ? -1 : 1);
    inputs[next]?.focus();
  }
  function branch(node: CheckNode, depth: number) {
    const leafIds = leaves([node]);
    const state = checkState(leafIds, value);
    const open = !closed.includes(node.id);
    const toggle = () => setClosed(setChecked(closed, [node.id], open));
    return (
      <li key={node.id}>
        <div className="flex items-center rounded-lg pr-2 hover:bg-fill" style={{ paddingLeft: `${Math.min(4, depth) * 1.25}rem` }}>
          {node.children?.length ? <IconButton variant="ghost" size="xs" aria-label={node.label} aria-expanded={open}
            className="max-sm:size-11!" onClick={toggle}><ChevronRight className={open ? "rotate-90" : ""} /></IconButton>
            : <span className="w-7 shrink-0 max-sm:w-11" />}
          <Checkbox className="min-h-9 min-w-0 flex-1 items-center! max-sm:min-h-11" checked={state.checked}
            disabled={!leafIds.length} label={<span className="wrap-anywhere">{node.label}</span>}
            onCheckedChange={on => onChange(setChecked(value, leafIds, on))}
            onKeyDown={event => {
              if (event.key === "Enter") { event.preventDefault(); event.currentTarget.click(); }
              if (!node.children?.length || !["ArrowRight", "ArrowLeft"].includes(event.key)) return;
              event.preventDefault();
              if (open === (event.key === "ArrowLeft")) toggle();
            }} />
          {node.children && <span className="ml-2 text-xs text-ink-secondary tabular-nums">{num(state.count)} / {num(leafIds.length)}</span>}
        </div>
        {open && !!node.children?.length && <ul className="choice-enter">{node.children.map(child => branch(child, depth + 1))}</ul>}
      </li>
    );
  }
  return (
    <section aria-label={label} className="choice-card max-w-md" onKeyDown={navigate}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
        <div className="font-medium">{label}<div aria-live="polite" className="text-xs font-normal text-ink-secondary">{num(total.count)} / {num(ids.length)}</div></div>
        <Checkbox className="items-center! max-sm:min-h-11" label={say.all} disabled={!ids.length} checked={total.checked}
          onCheckedChange={on => onChange(setChecked(value, ids, on))} />
      </div>
      {nodes.length ? <ul>{nodes.map(node => branch(node, 0))}</ul> : <p className="text-ink-secondary">{say.empty}</p>}
    </section>
  );
}
