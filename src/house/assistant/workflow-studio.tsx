import { useRef, useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { ArrowDown, ArrowUp, GripVertical } from "@/house/icons";
import type { RunState } from "@/house/live/agent-steps-model";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { confirmAction, useAction } from "./actions";
import { canRun, move, type Step } from "./model";
import { Options, Surface } from "./parts";

export type { Step } from "./model";
export interface WorkflowStudioProps {
  label: string;
  steps: readonly Step[];
  available: readonly Step[];
  /** Updates for this revision only. Clear them on edit. */
  progress: ReadonlyMap<string, RunState>;
  onChange: (steps: readonly Step[]) => void | Promise<void>;
  onRun: (steps: readonly Step[]) => void | Promise<void>;
  className?: string;
}

/** One lane: the order you see is the order submitted. Drag and arrows share the same move. */
export function WorkflowStudio({ label, steps, available, progress, onChange, onRun, className }: WorkflowStudioProps) {
  const say = words.work.assistant.workflow;
  const [picked, pick] = useState(() => steps.find((step) => step.options?.length)?.id);
  const drag = useRef<string | null>(null);
  const [starting, start] = useState(false);
  const { run, busy, noticeId } = useAction();
  const locked = busy || starting || [...progress.values()].includes("running");
  const chosen = steps.find((step) => step.id === picked) ?? steps.find((step) => step.options?.length) ?? steps[0];
  const extras = available.filter((step) => !steps.some(({ id }) => id === step.id));
  function edit(next: readonly Step[], select?: string) {
    if (next !== steps && !locked) void run(async () => {
      await onChange(next);
      if (select) pick(select);
    }, say.moved, () => onChange(steps));
  }
  return (
    <Surface label={label} className={className}>
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-heading font-medium">{label}</h2>
        <ConfirmButton act={say.run} title={say.ask} description={steps.map((step) => step.label).join(" → ")}
          disabled={locked || !canRun(steps)} onConfirm={async () => {
            start(true);
            toast(say.starting, { id: noticeId });
            try { await confirmAction(() => onRun(steps)); } finally { start(false); }
          }} />
      </header>
      <div className="mt-4 grid gap-4 @2xl:grid-cols-3">
        <div className="min-w-0 rounded-xl bg-surface-sunken p-2 @2xl:col-span-2 @2xl:p-4">
          <ol aria-label={say.steps} aria-live="polite">
            {steps.map((step, index) => {
              const status = progress.get(step.id);
              return (
                <li key={step.id} draggable={!locked}
                  onDragStart={(event) => { drag.current = step.id; event.dataTransfer.effectAllowed = "move"; }}
                  onDragEnd={() => { drag.current = null; }}
                  onDragOver={(event) => { if (drag.current !== null) event.preventDefault(); }}
                  onDrop={(event) => { event.preventDefault(); edit(move(steps, steps.findIndex(({ id }) => id === drag.current), index)); drag.current = null; }}>
                  {index > 0 && <div className={cn("ml-6 h-4 w-0.5", progress.get(steps[index - 1].id) === "done" ? "bg-brand" : "bg-ink/15")} />}
                  <div className={cn("flex items-center rounded-xl bg-card px-1 inset-ring", step === chosen ? "inset-ring-brand" : "inset-ring-hairline")}>
                    <button type="button" aria-pressed={step === chosen} onClick={() => pick(step.id)}
                      className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg p-2 text-left outline-none focus-visible:shadow-(--shadow-focus)">
                      <GripVertical aria-hidden className="hidden size-4 shrink-0 cursor-grab text-icon-muted @lg:block" />
                      <span className={cn("shrink-0 tabular-nums", status ? "text-brand" : "text-ink-secondary")}>{num(index + 1)}.</span>
                      <span>{step.label}{status && <span className={cn("block text-xs", status === "failed" ? "text-destructive" : "text-brand")}>{say[status]}</span>}</span>
                    </button>
                    {([-1, 1] as const).map((by) => (
                      <Button key={by} size="sm" className="size-11 px-0" variant="ghost" aria-label={`${by < 0 ? say.up : say.down}: ${step.label}`}
                        disabled={locked || !steps[index + by]} onClick={() => edit(move(steps, index, index + by))}>
                        {by < 0 ? <ArrowUp className="size-4" /> : <ArrowDown className="size-4" />}
                      </Button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
          {extras.length > 0 && <div className="mt-3"><Select aria-label={say.add} placeholder={say.add} value="" disabled={locked}
            options={extras.map(({ id, label }) => ({ value: id, label }))} onValueChange={(value) => {
              const step = extras.find(({ id }) => id === value);
              if (step) edit([...steps, step], step.id);
            }} /></div>}
        </div>
        {chosen && <fieldset disabled={locked} className="min-w-0 space-y-3">
          <legend className="mb-3 font-medium">{chosen.label}</legend>
          <Options label={say.tools} items={chosen.options ?? []} value={chosen.tools}
            change={(tools) => edit(steps.map((step) => step === chosen ? { ...step, tools } : step))} />
          <Button size="sm" variant="outline" onClick={() => edit(steps.filter((step) => step !== chosen))}>{say.remove}</Button>
        </fieldset>}
      </div>
    </Surface>
  );
}
