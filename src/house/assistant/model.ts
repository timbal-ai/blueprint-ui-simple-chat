import { today } from "@/house/format";
import { dayOf } from "@/house/record/activity-timeline-model";
import type { Choice } from "./actions";

export interface Notice {
  id: string;
  at: string;
  kind: string;
  text: string;
  read: boolean;
  actor?: string;
  context?: string;
  quote?: string;
  before?: string;
  after?: string;
  due?: string;
}

export function byDay(notices: readonly Notice[], now = today()) {
  const groups = new Map<string, Notice[]>();
  for (const item of [...notices].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))) {
    if (!Number.isFinite(Date.parse(item.at))) continue;
    const key = dayOf(item.at, now);
    const rows = groups.get(key) ?? [];
    rows.push(item);
    groups.set(key, rows);
  }
  return [...groups];
}

export function move<T>(rows: readonly T[], from: number, to: number) {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= rows.length || to >= rows.length || from === to) return rows;
  const copy = [...rows];
  copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}

export interface Step extends Choice {
  /** Omit for deterministic steps. Each step can only use its own tools. */
  options?: readonly Choice[];
  tools: readonly string[];
}

export function canRun(steps: readonly Step[]) {
  return steps.length > 0 && new Set(steps.map((step) => step.id)).size === steps.length &&
    steps.every((step) => step.tools.every((id) => step.options?.some((option) => option.id === id)));
}

export function position(value: number) {
  return Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
}

export function creditsLeft(limit: number, used: number) {
  return Math.max(0, limit - Math.max(0, used));
}
