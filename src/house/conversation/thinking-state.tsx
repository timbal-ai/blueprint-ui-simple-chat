import { useId, useState } from "react";

import { num } from "@/house/format";
import { FieldChevron } from "@/house/icons";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { ActivityMark } from "./activity-mark";
import { labels } from "./labels";
import { useElapsed } from "./use-elapsed";

interface ThinkingStateProps {
  state: "thinking" | "searching" | "done";
  label?: string;
  text?: readonly string[];
  steps?: readonly { label: string; meta?: string; state: "pending" | "done" | "failed" | "stopped" }[];
}

/**
 * What the agent is doing, a size under what it says: the answer is what gets read.
 * The disclosure stays open across token updates and the transition to done.
 */
export function ThinkingState({ state, label, text, steps }: ThinkingStateProps) {
  const [open, setOpen] = useState(false);
  const details = useId();
  const live = state !== "done";
  const seconds = 1 + Math.floor(useElapsed(live) / 1000);
  const title = label ?? (live ? words.chat.thinking : labels.thought(seconds));
  const head = (
    <>
      <ActivityMark state={live ? "running" : "done"} />
      <span data-slot={live ? "shimmer" : undefined} className={cn("min-w-0 wrap-anywhere", live ? "conversation-live" : "text-ink-secondary")}>{title}</span>
      {live && <span className="shrink-0 text-ink-secondary tabular-nums">{num(seconds)}s</span>}
    </>
  );
  if (!steps?.length && !text?.length) {
    return <div role="status" className="flex items-center gap-2 text-body text-ink">{head}</div>;
  }
  return (
    <div className="min-w-0 text-body text-ink">
      <button type="button" aria-expanded={open} aria-controls={details} onClick={() => setOpen(!open)}
        className="flex max-w-full items-center gap-2 rounded-full text-left outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background">
        {head}
        <FieldChevron className={cn("size-4 shrink-0 text-ink-secondary motion-safe:transition-transform", open && "rotate-180")} />
      </button>
      <div hidden={!open} id={details} className="mt-2 ml-2 space-y-2 border-l border-border pl-4 wrap-anywhere">
        {text?.map((paragraph, i) => <p key={i} className="leading-relaxed text-ink-secondary">{paragraph}</p>)}
        {steps?.length ? (
          <ol className="space-y-1.5">
            {steps.map((step, i) => (
              <li key={i} className="flex min-w-0 items-center gap-2">
                <ActivityMark state={step.state} />
                <span className="max-w-3/4 shrink-0 truncate">{step.label}</span>
                {step.meta && <Truncated text={step.meta} className="text-ink-tertiary" />}
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
