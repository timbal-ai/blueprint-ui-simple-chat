import { StatusBadge } from "@/house/state/status-badge";
import { Scale } from "@/house/icons";
import { useState, useId } from "react";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { minutes, num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { BlockHeader } from "@/house/layout/block-header";
import { cn } from "@/lib/utils";
import { ChartWash } from "@/house/charts/chart-fill";
import { Avatar } from "@/stacks/ui/avatar";
import { trade, useAction, type Action, type Member, type Task } from "./model";

export type { Member, Task } from "./model";
export interface CapacityTradeoffProps {
  context?: string;
  initialTask?: string;
  from: Member & { role?: string };
  tasks: readonly Task[];
  candidates: readonly (Member & { role?: string; assignments?: readonly Task[] })[];
  /** Check eligibility again on the server, then return the inverse action. */
  onMove: (task: string, recipient: string) => Action | Promise<Action>;
}

export function CapacityTradeoff({ from, context, initialTask, tasks, candidates, onMove }: CapacityTradeoffProps) {
  const { capacity: say, common } = words.work.access;
  const [picked, setPicked] = useState(initialTask ?? "");
  const id = useId();
  const [target, setTarget] = useState("");
  const { busy, run } = useAction();
  const others = candidates.filter(({ id }) => id !== from.id);
  const task = tasks.find(({ id }) => id === picked) ?? tasks[0];
  const to = others.find(({ id }) => id === target) ?? others[0];
  const result = trade(from, to, task);
  const hours = (value: number) => minutes(Math.round(value * 60));
  const text = words.work.access.team;
  const people = [from, ...(to ? [to] : [])];
  const scale = Math.max(1, ...people.flatMap((person) => [person.hours, person.capacity * 1.2]));
  const balance = (n: number) =>
    n < 0 ? `${hours(-n)} · ${say.over}` : n === 0 ? say.available : `${hours(n)} ${text.free}`;
  const over = people.filter((person) => person.hours > person.capacity).length;
  return (
    <section className="@container min-w-0 space-y-5 rounded-(--r-card) bg-card p-4 text-body tabular-nums wrap-anywhere shadow-(--shadow-surface) sm:p-5 max-sm:[&_button]:min-h-11! max-sm:[&_label]:min-h-11">
      <BlockHeader
        mark={<Scale />}
        title={text.capacity}
        line={context}
        state={
          <StatusBadge tone={over ? "warning" : "neutral"}>
            {say.over} · {num(over)}
          </StatusBadge>
        }
      />{" "}
      {others.length > 1 && (
        <Select
          label={say.owner}
          value={to.id}
          disabled={busy}
          onValueChange={setTarget}
          options={others.map(({ id, label, certificates }) => ({ value: id, label, description: certificates.join(", ") }))}
        />
      )}
      <div className="grid items-start gap-4 @2xl:grid-cols-2">
        {people.map((person, index) => {
          const assignments = index ? (to.assignments ?? []) : tasks;
          const spare = person.capacity - person.hours;
          const wash = `${id}-${index}`;
          const allocated = assignments.reduce((n, item) => n + item.hours, 0);
          const segments =
            allocated < person.hours ? [...assignments, { id: null, hours: person.hours - allocated }] : assignments;
          return (
            <section key={person.id} className="min-w-0 space-y-3 rounded-xl bg-surface-sunken p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Avatar name={person.label} size="sm" />
                <div className="min-w-24 flex-1">
                  <p className="text-heading font-medium">{person.label}</p>
                  <p className="text-xs text-ink-secondary">
                    {[person.role, ...person.certificates].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-figure font-medium">
                    {hours(person.hours)}{" "}
                    <span className="text-body font-normal text-ink-secondary">/ {hours(person.capacity)}</span>
                  </p>
                  <p className={cn("text-xs", spare < 0 && "text-(--tone-warning-fg)")}>{balance(spare)}</p>
                </div>
              </div>
              <div>
                <div aria-hidden className="relative flex h-10 rounded-lg bg-card">
                  {segments.map((item, i) => (
                    <div
                      key={item.id ?? "remaining"}
                      style={{ width: `${(100 * item.hours) / scale}%` }}
                      className="relative grid min-w-0 place-content-center overflow-hidden border-2 border-card text-xs whitespace-nowrap"
                    >
                      <svg className="absolute inset-0 size-full rounded-md">
                        <defs>
                          <ChartWash
                            id={`${wash}-${i}`}
                            across
                            color={!index && item.id === task?.id ? undefined : "var(--ink)"}
                            from={!index && item.id === task?.id ? 0.48 : 0.14}
                            to={0.08}
                          />
                        </defs>
                        <rect width="100%" height="100%" fill={`url(#${wash}-${i})`} />
                      </svg>
                      {item.hours / scale > 0.1 && hours(item.hours)}
                    </div>
                  ))}
                  {spare < 0 && (
                    <svg
                      className="absolute inset-y-0 h-full text-ink-secondary"
                      style={{ left: `${(person.capacity * 100) / scale}%`, width: `${(-spare * 100) / scale}%` }}
                    >
                      <defs>
                        <pattern id={`${wash}-excess`} width={6} height={6} patternUnits="userSpaceOnUse">
                          <path d="M0 6L6 0" stroke="currentColor" opacity=".3" />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill={`url(#${wash}-excess)`} />
                    </svg>
                  )}
                  <span
                    className="absolute -inset-y-1 border-l-2 border-ink"
                    style={{ left: `${(person.capacity * 100) / scale}%` }}
                  />
                </div>
                <p className="mt-1 flex justify-between text-xs text-ink-secondary">
                  {hours(0)}
                  <span>
                    {text.limit} · {hours(person.capacity)}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {assignments.map((item) =>
                  index ? (
                    <span key={item.id} className="rounded-lg bg-card px-3 py-2">
                      {item.label} · {hours(item.hours)}
                    </span>
                  ) : (
                    <Button
                      key={item.id}
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      aria-pressed={item === task}
                      className="max-w-full font-normal! aria-pressed:ring-1 aria-pressed:ring-brand"
                      onClick={() => setPicked(item.id)}
                    >
                      {item.label} · {hours(item.hours)}
                    </Button>
                  ),
                )}
              </div>
            </section>
          );
        })}
      </div>
      {task && to && result ? (
        <footer className="flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
          <div className="min-w-40 flex-1 space-y-1" role="status">
            <p className="text-sm font-medium">
              {task.label} · {hours(task.hours)} · {from.label} → {to.label}
            </p>
            <p className={result.allowed ? "text-ink-secondary" : "text-(--tone-warning-fg)"}>
              {task.certificate && `${say.needs}: ${task.certificate} · `}
              {!result.qualified ? say.missing : !result.allowed ? say.over : say.available}
              {!result.allowed && ` · ${words.work.access.decisions.stays}`}
            </p>
            {result.qualified && (
              <div className="flex flex-wrap gap-x-4 text-xs">
                {people.map((person, i) => {
                  const after = i ? result.to : result.from;
                  return (
                    <span key={person.id}>
                      {person.label} · {hours(person.hours)} → {hours(after)} · {balance(person.capacity - after)}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
          {picked !== (initialTask ?? "") && (
            <Button variant="outline" disabled={busy} onClick={() => setPicked(initialTask ?? "")}>
              {text.reset}
            </Button>
          )}
          <Button
            disabled={busy || !result.allowed}
            onClick={() =>
              void run(async () => {
                const undo = await onMove(task.id, to.id);
                toast.success(say.moved, { action: { label: common.undo, onClick: () => void run(undo) } });
              })
            }
          >
            {say.move} · {to.label}
          </Button>
        </footer>
      ) : (
        <p>{common.empty}</p>
      )}
    </section>
  );
}
