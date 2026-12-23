import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";

export interface Named {
  id: string;
  label: string;
}
export interface Timed extends Named {
  at: string;
}
export type Action = () => void | Promise<void>;

/** ConfirmDialog keeps the dialog open only when the rejection reaches it. */
export async function confirmed(action: Action) {
  try {
    await action();
  } catch (error) {
    toast.error(words.confirm.failed);
    throw error;
  }
}

export interface Condition extends Named {
  value: number;
  limit: number;
  direction: "minimum" | "maximum";
  format: (n: number) => string;
  /** Optional bullet chart domain, e.g. [98, 100] for reliability in percent. */
  scale?: readonly [number, number];
}

export function passes({ value, limit, direction }: Condition) {
  return Number.isFinite(value) && Number.isFinite(limit) && (direction === "minimum" ? value >= limit : value <= limit);
}

export function position(value: number, [low, high]: readonly [number, number]) {
  return high > low && Number.isFinite(value) ? Math.max(0, Math.min(1, (value - low) / (high - low))) : 0;
}

export function projection(parts: readonly number[], elapsed: number, days: number, alert: number) {
  const used = parts.reduce((sum, n) => sum + Math.max(0, n), 0);
  const forecast = elapsed > 0 && days > 0 ? Math.round(used * Math.max(1, days / elapsed)) : null;
  return {
    used,
    forecast,
    scale: Math.max(used, forecast ?? 0, alert, 1),
    reached: used >= alert,
    risk: forecast !== null && forecast >= alert,
  };
}

export function newest<T extends Timed>(items: readonly T[]) {
  return [...items].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function waiting<T extends Timed>(items: readonly T[], now: string, targetMinutes: number) {
  return items
    .map((item) => {
      const age = Math.max(0, (Date.parse(now) - Date.parse(item.at)) / 60000);
      return { item, age: Math.floor(age), late: age > targetMinutes };
    })
    .sort((a, b) => Date.parse(a.item.at) - Date.parse(b.item.at));
}

export interface Issue extends Named {
  affected: number;
  detail: string;
  /** Oldest first; each bucket starts one hour after its predecessor. */
  hourly: readonly number[];
}

export function byImpact(items: readonly Issue[]) {
  return [...items].sort((a, b) => b.affected - a.affected);
}

export interface RetryCost extends Named {
  file?: string;
  team?: string;
  last?: string;
  runs: number;
  recovered: number;
  retries: number;
  minutes: number;
  paused: boolean;
}

export function rankedCosts(items: readonly RetryCost[]) {
  return items
    .filter((item) => item.runs > 0 && item.recovered > 0 && item.recovered <= item.runs)
    .map((item) => ({ ...item, rate: item.recovered / item.runs }))
    .sort((a, b) => b.rate - a.rate || b.minutes - a.minutes);
}

export interface Clause extends Named {
  allowed: readonly string[];
}
export interface Example extends Named {
  seats?: number;
  location?: string;
  values: Readonly<Record<string, string | undefined>>;
}

export function evaluate(example: Example, rules: readonly Clause[]) {
  return rules.map((rule) => {
    const value = example.values[rule.id];
    return { rule, value, match: typeof value === "string" && rule.allowed.includes(value) };
  });
}

export const sections = ["add", "change", "fix"] as const;
export type Section = (typeof sections)[number] | "omit";
export interface Entry extends Named {
  commit?: string;
  author?: string;
  section: Section;
}

export function markdown(rows: readonly Entry[], titles: Record<Section, string>) {
  return sections
    .flatMap((section) => {
      const lines = rows
        .filter((row) => row.section === section && row.label.trim())
        .map(
          (row) =>
            `- ${row.label
              .trim()
              .replace(/\s+/g, " ")
              .replace(/[\\`*_[\]<>]/g, "\\$&")}`,
        );
      return lines.length ? [`## ${titles[section]}\n\n${lines.join("\n")}`] : [];
    })
    .join("\n\n");
}
