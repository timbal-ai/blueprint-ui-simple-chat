import { useState } from "react";
import { num } from "@/house/format";
import { ChevronRight } from "@/house/icons";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { Switch } from "@/stacks/ui/switch";
import { Frame } from "./frame";
import { evaluate, type Clause, type Example } from "./model";

export type { Clause, Example } from "./model";
export interface AudienceRulesProps {
  label: string;
  clauses: readonly Clause[];
  examples: readonly Example[];
  className?: string;
}

/** Preview only: the switches never change a live audience. */
export function AudienceRules({ label, clauses, examples, className }: AudienceRulesProps) {
  const say = words.work.delivery.audience;
  const [off, setOff] = useState<string[]>([]);
  const active = clauses.filter(clause => !off.includes(clause.id));
  const rows = examples.map(example => {
    const checks = evaluate(example, active);
    return { example, checks, matches: checks.every(check => check.match) };
  });
  return (
    <Frame title={label} className={className}>
      <div className="flex flex-wrap gap-x-6 px-4 pb-2">
        {clauses.map(rule => (
          <Switch key={rule.id} className="relative min-h-11 items-center! [&_label]:after:absolute [&_label]:after:inset-0" label={`${rule.label}: ${rule.allowed.join(", ")}`} checked={!off.includes(rule.id)}
            onCheckedChange={checked => setOff(current => checked ? current.filter(id => id !== rule.id) : [...current, rule.id])} />
        ))}
      </div>
      <p role="status" className="border-t border-hairline px-4 pt-3 pb-1 text-xs text-ink-secondary">
        {active.length ? say.pass : say.all} · {num(rows.filter(row => row.matches).length)} / {num(rows.length)}
      </p>
      {!rows.length && <PanelEmpty>{say.empty}</PanelEmpty>}
      <ul className="divide-y divide-hairline px-4 pb-1">
        {rows.map(({ example, checks, matches }) => (
          <li key={example.id}>
            <details>
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-1 outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus) in-open:[&_svg]:rotate-90">
                <ChevronRight aria-hidden className="size-4 shrink-0 text-icon-muted" />
                <span className="min-w-0 flex-1">{example.label}</span>
                <span className="text-xs text-ink-secondary">{matches ? say.pass : say.fail}</span>
              </summary>
              <div className="space-y-1 pb-3 pl-7 text-xs text-ink-secondary">
                {!checks.length && say.all}
                {checks.map(({ rule, value, match }) => <p key={rule.id}>
                  {rule.label}: {value ?? say.missing}
                  {!match && <span className="font-medium text-ink"> · {say.needs} {rule.allowed.join(", ")}</span>}
                </p>)}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
