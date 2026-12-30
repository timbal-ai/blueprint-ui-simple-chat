import { useId, useState } from "react";

import { Database, FieldChevron } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { ActivityMark } from "./activity-mark";
import { labels } from "./labels";

interface ToolCallProps {
  title: string;
  status: "running" | "success" | "error";
  tool: string;
  input?: string;
  output?: string;
  className?: string;
}

/** Input and output are already formatted by the thread. Render both as inert text. */
export function ToolCall({ title, status, tool, input, output, className }: ToolCallProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const expandable = Boolean(input || output);
  const state = status === "running" ? "running" : status === "success" ? "done" : "failed";
  const label = status === "running" ? labels.running : status === "success" ? labels.success : words.chat.failed;
  return (
    <div className={cn("@container min-w-0 rounded-2xl bg-card text-ink shadow-(--shadow-surface)", className)}>
      <button type="button" onClick={() => expandable && setOpen(!open)}
        aria-expanded={expandable ? open : undefined} aria-controls={expandable ? id : undefined}
        className="flex w-full items-center gap-3 rounded-2xl p-4 text-left outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-brand">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl inset-ring inset-ring-ink/10"><Database aria-hidden className="size-4" /></span>
        <span className="min-w-0 flex-1 text-sm leading-5 font-medium wrap-anywhere">{title}</span>
        <span className={cn(
          "flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm @max-sm:px-1.5",
          state === "running" && "bg-muted text-ink-secondary",
          state === "done" && "bg-success-chip text-success-chip-on",
          state === "failed" && "bg-danger-chip text-danger-chip-on",
        )}>
          <ActivityMark state={state} inherit />
          <span className="@max-sm:sr-only">{label}</span>
        </span>
        {expandable && <FieldChevron aria-hidden className={cn("mr-1 size-4 shrink-0 text-ink-secondary motion-safe:transition-transform", open && "rotate-180")} />}
      </button>
      {expandable && (
        <div id={id} hidden={!open} className="px-4 pb-4">
          <dl className="space-y-4 rounded-2xl bg-surface-sunken p-4">
            {input && <div>
              <dt className="flex items-center justify-between gap-2 text-body leading-normal text-ink-secondary">
                {labels.input}<code className="truncate text-xs leading-normal">{tool}</code>
              </dt>
              <dd className="mt-2 font-mono text-xs leading-relaxed wrap-anywhere whitespace-pre-wrap">{input}</dd>
            </div>}
            {output && <div>
              <dt className="text-body leading-normal text-ink-secondary">{labels.output}</dt>
              <dd className="mt-2 font-mono text-xs leading-relaxed wrap-anywhere whitespace-pre-wrap">{output}</dd>
            </div>}
          </dl>
        </div>
      )}
    </div>
  );
}
