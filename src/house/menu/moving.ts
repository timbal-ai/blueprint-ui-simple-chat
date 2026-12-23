import type { KeyboardEvent, ReactNode } from "react";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { fold } from "@/house/list/table-filter";

export type Act = () => void | Promise<void>;
export type Action = { id: string; label: string; icon?: ReactNode; onSelect: Act };

export async function attempt(act: Act) {
  try {
    await act();
    return true;
  } catch {
    toast.error(words.parts.moving.failed);
    return false;
  }
}

export function moveFocus(event: KeyboardEvent<HTMLElement>, columns = 1) {
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button:enabled, a[href]"));
  const index = items.indexOf(event.target as HTMLElement);
  const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: columns, ArrowUp: -columns };
  const step = moves[event.key];
  if (!items.length || !step || (index < 0 && !["ArrowUp", "ArrowDown"].includes(event.key))) return;
  event.preventDefault();
  const next = index < 0 ? (step < 0 ? items.length - 1 : 0) : (index + step % items.length + items.length) % items.length;
  items[next]?.focus();
}

export interface SideItem {
  id: string;
  label: string;
  detail?: string;
  icon?: ReactNode;
  count?: number;
  children?: readonly SideItem[];
  action?: { label: string; onSelect: Act };
}

export function filterBranch(items: readonly SideItem[], query: string): readonly SideItem[] {
  const term = fold(query.trim());
  if (!term) return items;
  return items.flatMap((item) => {
    if (fold(`${item.label} ${item.detail ?? ""}`).includes(term)) return [item];
    const children = filterBranch(item.children ?? [], term);
    return children.length ? [{ ...item, children }] : [];
  });
}

export type Heading = { id: string; label: string; level: number };

export function outline(rows: Heading[], depth: number, closed: string[], current: string) {
  const visible: Heading[] = [];
  let skip = Infinity;
  let active = "";
  for (const row of rows) {
    if (row.level <= depth && row.level <= skip) {
      visible.push(row);
      skip = closed.includes(row.id) ? row.level : Infinity;
    }
    if (row.id === current) active = visible.at(-1)?.id ?? "";
  }
  return { visible, active };
}

export function reactionTotal(count: number, initial: boolean, pressed: boolean) {
  return Math.max(0, count + Number(pressed) - Number(initial));
}
