import { StatusBadge } from "@/house/state/status-badge";
import { Flag } from "@/house/icons";
import { useState } from "react";
import { num } from "@/house/format";
import { Button } from "@/stacks/ui/button";
import { toast } from "@/house/controls/toast";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { Switch } from "@/stacks/ui/switch";
import { Frame } from "./frame";
import { evaluate, type Clause, type Example } from "./model";

export type { Clause, Example } from "./model";
export interface AudienceRulesProps {
  label: string;
  context?: string;
  appliedIds?: readonly string[];
  onSave?: (ids: string[]) => void | Promise<void>;
  clauses: readonly Clause[];
  examples: readonly Example[];
  className?: string;
}

/** A switch edits only the draft. Apply passes the active clause IDs. */
export function AudienceRules({ label, context, appliedIds, onSave, clauses, examples, className }: AudienceRulesProps) {
  const say = words.work.delivery.audience;
  const [off, setOff] = useState<string[]>([]);
  const active = clauses.filter((clause) => !off.includes(clause.id));
  const rows = examples.map((example) => {
    const checks = evaluate(example, clauses).map((check) => ({ ...check, ignored: off.includes(check.rule.id) }));
    return { example, checks, matches: checks.every((check) => check.ignored || check.match) };
  });
  const text = words.work.delivery.rules;
  const [selected, select] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string[]>();
  const focus = rows.find((row) => row.example.id === selected) ?? rows[0];
  const included = rows.filter((row) => row.matches);
  const seats = included.reduce((sum, row) => sum + (row.example.seats ?? 0), 0);
  const activeIds = active.map((rule) => rule.id);
  async function save(ids: string[], undo = false) {
    const previous = saved ?? appliedIds?.slice() ?? clauses.map((rule) => rule.id);
    setBusy(true);
    try {
      await onSave?.(ids);
      setSaved(ids);
      if (undo) setOff(clauses.filter((rule) => !ids.includes(rule.id)).map((rule) => rule.id));
      toast.success(
        text.saved,
        undo ? {} : { action: { label: words.confirm.undo, onClick: () => void save(previous, true) } },
      );
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  }
  const ruleName = (rule: Clause) => `${rule.label}: ${rule.allowed.join(", ")}`;
  return (
    <Frame
      mark={<Flag />}
      title={label}
      className={className}
      line={context}
      aside={
        <span role="status" className="text-body text-ink-secondary">
          <span className="text-2xl font-medium text-ink">{num(included.length)}</span> / {num(rows.length)}
        </span>
      }
      bodyClassName="gap-4"
    >
      {" "}
      <div className="grid gap-3 @3xl:grid-cols-5">
        <div className="flex flex-col gap-3 @3xl:col-span-2">
          <section className="space-y-2 rounded-xl bg-surface-sunken p-3">
            <h3 className="text-heading font-medium">{text.title}</h3>
            {clauses.map((rule) => (
              <Switch
                key={rule.id}
                disabled={busy}
                side="left"
                className="relative min-h-11 items-center! gap-3 rounded-lg bg-card px-3 has-[[aria-checked=false]]:line-through [&_button]:relative [&_label]:after:absolute [&_label]:after:inset-0"
                label={ruleName(rule)}
                checked={!off.includes(rule.id)}
                onCheckedChange={(checked) =>
                  setOff((ids) => (checked ? ids.filter((id) => id !== rule.id) : [...ids, rule.id]))
                }
              />
            ))}
            <p className="text-xs text-ink-secondary">{active.map(ruleName).join(` ${text.and} `) || say.all}</p>
          </section>
          {focus && (
            <section className="flex-1 space-y-2 rounded-xl bg-surface-sunken p-3" aria-live="polite">
              <h3 className="flex flex-wrap justify-between gap-1 text-heading font-medium">
                {focus.example.label}
                <StatusBadge progress={focus.matches ? "complete" : "none"}>
                  {focus.matches ? say.pass : say.fail}
                </StatusBadge>
              </h3>
              {focus.checks.length === 0 && say.all}
              {focus.checks.map(({ rule, value, match, ignored }) => (
                <div className="rounded-lg bg-card p-3" key={rule.id}>
                  <p>
                    {ignored ? "–" : match ? "✓" : "×"} {rule.label}: {value ?? say.missing}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    {ignored ? text.disabled : `${match ? say.pass : say.fail} · ${say.needs} ${rule.allowed.join(", ")}`}
                  </p>
                </div>
              ))}
            </section>
          )}
        </div>
        <section className="rounded-xl bg-surface-sunken p-3 @3xl:col-span-3">
          <h3 className="mb-2 text-heading font-medium">{text.accounts}</h3>
          {!rows.length && <PanelEmpty>{say.empty}</PanelEmpty>}
          <div className="grid gap-2 @lg:grid-cols-2">
            {rows.map(({ example, checks, matches }) => (
              <button
                type="button"
                key={example.id}
                aria-pressed={focus?.example.id === example.id}
                onClick={() => select(example.id)}
                className="flex min-w-0 flex-col gap-2 rounded-xl border border-transparent bg-card p-3 text-left text-xs text-ink-secondary transition-colors outline-none hover:border-dash focus-visible:shadow-(--shadow-focus) aria-pressed:border-brand motion-reduce:transition-none"
              >
                <span className="flex w-full flex-wrap justify-between gap-1 text-ink">
                  <span className="text-sm font-medium">{example.label}</span>
                  <StatusBadge progress={matches ? "complete" : "none"}>{matches ? say.pass : say.fail}</StatusBadge>
                </span>
                <code>{example.id}</code>
                <span>
                  {clauses.map((rule) => example.values[rule.id] ?? say.missing).join(" · ")} {example.location}
                  {example.seats !== undefined && ` · ${num(example.seats)} ${text.seats}`}
                </span>
                <span className="mt-auto flex w-full flex-wrap gap-2 border-t border-hairline pt-2">
                  {checks.map(({ rule, match, ignored }) => (
                    <span key={rule.id}>
                      {rule.label} {ignored ? text.disabled : match ? "✓" : "×"}
                    </span>
                  ))}
                  {!checks.length && say.all}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
      {onSave && (
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
          <p>
            {say.pass}: {num(included.length)}
            {examples.some((e) => e.seats !== undefined) && ` · ${num(seats)} ${text.seats}`}
          </p>
          <Button
            loading={busy}
            disabled={busy || !rows.length || JSON.stringify(saved) === JSON.stringify(activeIds)}
            onClick={() => void save(activeIds)}
          >
            {JSON.stringify(saved) === JSON.stringify(activeIds) ? text.saved : text.save}
          </Button>
        </footer>
      )}
    </Frame>
  );
}
