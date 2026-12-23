import type { ReactNode } from "react";
import { time } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/stacks/ui/checkbox";
import { toggle, type Choice, type Entry } from "./actions";

export function Surface({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <section aria-label={label} className={cn("@container min-w-0 rounded-(--r-card) bg-card p-4 text-body wrap-anywhere text-ink shadow-(--shadow-surface) max-sm:[&_button]:min-h-11! max-sm:[&_.form-line]:min-h-11!", className)}>
      {children}
    </section>
  );
}

export function Empty() {
  return <p className="py-3 text-ink-secondary">{words.work.assistant.actions.empty}</p>;
}

export function Options({ label, items, value, change }: {
  label: string; items: readonly Choice[]; value: readonly string[]; change: (next: string[]) => void;
}) {
  if (!items.length) return null;
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 font-medium">{label}</legend>
      {items.map((item) => (
        <label key={item.id} className="flex min-h-11 cursor-pointer items-center gap-2 @lg:min-h-8">
          <Checkbox checked={value.includes(item.id)} onCheckedChange={() => change(toggle(value, item.id))} />
          {item.label}
        </label>
      ))}
    </fieldset>
  );
}

export function Log({ label, entries }: { label: string; entries: readonly Entry[] }) {
  return (
    <div role="log" aria-label={label} className="max-h-72 overflow-y-auto">
      {!entries.length && <Empty />}
      {entries.map((entry) => (
        <div key={entry.id} className="flex items-baseline gap-3 border-t border-hairline py-2">
          <time className="shrink-0 text-xs text-ink-secondary tabular-nums" dateTime={entry.at}>{time(entry.at)}</time>
          <p className="min-w-0 whitespace-pre-wrap">{entry.text}</p>
        </div>
      ))}
    </div>
  );
}
