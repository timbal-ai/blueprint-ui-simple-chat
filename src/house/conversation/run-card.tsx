import { useId, useState, type ReactNode } from "react";

import { num } from "@/house/format";
import { FieldChevron, Pause, Square } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { IconButton } from "@/stacks/ui/icon-button";
import { ActivityMark } from "./activity-mark";
import { labels } from "./labels";
import { useElapsed } from "./use-elapsed";
import "./conversation.css";

type RunStatus = "running" | "done" | "failed";
export interface RunCardStep {
  id: string;
  label: string;
  detail?: string;
  status: RunStatus | "stopped" | "pending";
}

interface RunCardProps {
  overline?: string;
  title: string;
  icon?: ReactNode;
  status: RunStatus;
  steps: readonly RunCardStep[];
  progress?: "completed";
  defaultOpen?: boolean;
  onPause?: () => void;
  onStop?: () => void;
  className?: string;
}

function Duration() {
  const tenths = Math.floor(useElapsed(true, 100) / 100);
  return <span className="text-sm leading-6 tabular-nums">{num(Math.floor(tenths / 10))}.{tenths % 10}s</span>;
}

function Step({ step }: { step: RunCardStep }) {
  const { status, label, detail } = step;
  const active = status === "running";
  return (
    <li className={cn("relative flex gap-2.5 rounded-xl px-3 py-2.5 @md:gap-10", active && "bg-card ring-1 ring-border", status === "pending" && "text-ink-secondary")}>
      <span className="grid size-5 shrink-0 translate-y-0.5 place-items-center">
        <ActivityMark state={status} large={status === "done" || status === "pending"} />
      </span>
      <div className="min-w-0 flex-1 wrap-anywhere">
        <div className="flex gap-2.5 text-heading leading-6">
          <span className="min-w-0 flex-1">{label}</span>
          {active && <Duration />}
          {status === "pending" && <span className="text-sm leading-6">—</span>}
        </div>
        {detail && <p className="mt-0.5 text-body text-ink-secondary">{detail}</p>}
      </div>
    </li>
  );
}

export function RunCard({ overline, title, icon, status, steps, defaultOpen = false, onPause, onStop, className }: RunCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const done = steps.filter((step) => step.status === "done").length;
  const summary = labels.runProgress(done, steps.length);
  const state = status === "running" ? labels.running : status === "done" ? words.confirm.done : words.chat.failed;
  return (
    <section className={cn("@container min-w-0 rounded-2xl bg-card p-5 text-ink shadow-(--shadow-surface)", className)}>
      <div className="flex items-start gap-3">
        {icon && <span className="grid size-10 shrink-0 place-items-center rounded-xl inset-ring inset-ring-ink/10">{icon}</span>}
        <div className="min-w-0 flex-1 pt-0.5 font-medium wrap-anywhere">
          {overline && <p className="text-body leading-normal text-ink-secondary">{overline}</p>}
          <p className="conversation-run-title mt-0.5 leading-6">{title}</p>
        </div>
        {status === "running" && onPause && <IconButton size="sm" aria-label={labels.pause} onClick={onPause}><Pause /></IconButton>}
        {status === "running" && onStop && <IconButton size="sm" aria-label={labels.stop} onClick={onStop}><Square /></IconButton>}
        <IconButton size="sm" aria-label={words.chat.steps(steps.length)} aria-controls={id} aria-expanded={open} onClick={() => setOpen(!open)}>
          <FieldChevron className={cn("text-ink-secondary motion-safe:transition-transform", open && "rotate-180")} />
        </IconButton>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-sm",
          status === "running" && "bg-muted", status === "done" && "bg-success-chip text-success-chip-on", status === "failed" && "bg-danger-chip text-danger-chip-on")}>
          {status === "running" ? <ActivityMark state="running" /> : <span className="size-1.5" />}
          {state}
        </span>
        <span className="text-heading leading-normal text-ink-secondary tabular-nums first-letter:text-ink">{summary}</span>
      </div>
      <div role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} aria-valuetext={summary}
        className="mt-3 flex h-1.5 gap-0.75">
        {steps.map((step) => (
          <span key={step.id} className={cn("flex-1 rounded-full",
            step.status === "done" && "conversation-complete",
            step.status === "running" && "inset-ring inset-ring-ink/34",
            step.status === "pending" && "bg-border",
            step.status === "failed" && "inset-ring inset-ring-danger",
            step.status === "stopped" && "inset-ring inset-ring-ink-tertiary")} />
        ))}
      </div>
      <ol hidden={!open} id={id} className="conversation-plan mt-4 bg-surface-sunken p-2">
        {steps.map((step) => <Step key={step.id} step={step} />)}
      </ol>
      <span role="status" className="sr-only">{state} · {summary}</span>
    </section>
  );
}
