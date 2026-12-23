import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { confirmAction, type Entry } from "./actions";
import { creditsLeft } from "./model";
import { Empty, Log, Surface } from "./parts";

export interface AgentRun {
  id: string;
  agent: string;
  task: string;
  state: "running" | "waiting" | "failed" | "done";
  request?: { label: string; href: string };
  retries: number;
  entries: readonly Entry[];
}

export interface AgentsOverviewProps {
  label: string;
  runs: readonly AgentRun[];
  credits?: { limit: number; used: number };
  onRetry?: (runId: string) => void | Promise<void>;
  className?: string;
}

/** Selection follows a run id, never a row position in the live feed. */
export function AgentsOverview({ label, runs, credits, onRetry, className }: AgentsOverviewProps) {
  const say = words.work.assistant.fleet;
  const [picked, pick] = useState<string>();
  const current = runs.find(({ id }) => id === picked) ?? runs.find(({ state }) => state === "waiting") ?? runs[0];
  const safeLink = safeHref(current?.request?.href);
  return (
    <Surface label={label} className={className}>
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-heading font-medium">{label}</h2>
        {credits && <p className="text-xs text-ink-secondary">{say.credits} <span className="ml-1 text-body font-medium tabular-nums text-ink">{num(creditsLeft(credits.limit, credits.used))}</span></p>}
      </header>
      {current ? <div className="grid gap-4 @2xl:grid-cols-2">
        <ul className="space-y-1">
          {runs.map((run) => (
            <li key={run.id}>
              <button type="button" aria-pressed={current === run} onClick={() => pick(run.id)}
                className="flex w-full flex-wrap items-baseline justify-between gap-x-2 rounded-xl px-3 py-2 text-left outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus) aria-pressed:inset-ring aria-pressed:inset-ring-brand">
                <span className="font-medium">{run.agent}</span>
                <span className={cn("text-xs", run.state === "failed" ? "text-destructive" : run.state === "waiting" ? "text-brand" : "text-ink-secondary")}>{say[run.state]}</span>
                <span className="w-full text-ink-secondary">{run.task}</span>
              </button>
            </li>
          ))}
        </ul>
        <section className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <h3 className="font-medium">{say.log} · {current.agent}</h3>
            <span className="text-xs text-ink-secondary">{say.attempts}: {num(current.retries)}</span>
          </div>
          <Log key={current.id} label={say.log} entries={current.entries} />
          {safeLink && <a href={safeLink} className="inline-flex min-h-11 items-center text-brand underline-offset-2 hover:underline">{current.request?.label}</a>}
          {current.state === "failed" && onRetry && <ConfirmButton key={current.id} act={say.retry} title={say.retryAsk} description={current.task} onConfirm={() => confirmAction(() => onRetry(current.id))} />}
        </section>
      </div> : <Empty />}
    </Surface>
  );
}
