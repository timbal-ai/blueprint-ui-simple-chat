import { RecordLink } from "@/lib/record-link";
import { useBlockFilters } from "@/house/list/use-block-filters";
import { useLayoutEffect, useRef, useState } from "react";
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

export interface AgentFilters { selected: string }
export interface AgentsOverviewProps {
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Open a run from the preview, or directly from its row on a narrow screen. */
  rowHref?: (row: AgentRun) => string;
  /** Keep the previewed run in the address for Back. */
  filters?: AgentFilters;
  /** Receive the run picked in the live list. */
  onFiltersChange?: (next: AgentFilters) => void;
  label: string;
  runs: readonly AgentRun[];
  credits?: { limit: number; used: number };
  onRetry?: (runId: string) => void | Promise<void>;
  className?: string;
}

/** Selection follows a run id, never a row position in the live feed. */
export function AgentsOverview({ page, rowHref, filters, onFiltersChange, label, runs, credits, onRetry, className }: AgentsOverviewProps) {
  const say = words.work.assistant.fleet;
  const [{ selected: picked }, update] = useBlockFilters({ selected: "" }, filters, onFiltersChange);
  const current = runs.find(({ id }) => id === picked) ?? runs.find(({ state }) => state === "waiting") ?? runs[0];
  const grid = useRef<HTMLDivElement>(null);
  const [beside, setBeside] = useState(false);
  const routed = !!rowHref && !!current;
  useLayoutEffect(() => {
    const target = grid.current;
    if (!routed || !target) return;
    const measure = () => setBeside(getComputedStyle(target).gridTemplateColumns.split(" ").length > 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(target);
    return () => observer.disconnect();
  }, [routed]);
  const preview = !rowHref || beside;
  const safeLink = safeHref(current?.request?.href);
  return (
    <Surface label={label} className={cn(page && "rounded-none bg-transparent p-0 shadow-none", className)}>
      {(!page || credits) && <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        {!page && <h2 className="text-heading font-medium">{label}</h2>}
        {credits && <p className="text-xs text-ink-secondary">{say.credits} <span className="ml-1 text-body font-medium tabular-nums text-ink">{num(creditsLeft(credits.limit, credits.used))}</span></p>}
      </header>}
      {current ? <div ref={grid} className="grid gap-4 @2xl:grid-cols-2">
        <ul className="space-y-1">
          {runs.map((run) => {
            const style = "flex w-full flex-wrap items-baseline justify-between gap-x-2 rounded-xl px-3 py-2 text-left outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus) aria-pressed:inset-ring aria-pressed:inset-ring-brand";
            const face = <>
                <span className="font-medium">{run.agent}</span>
                <span className={cn("text-xs", run.state === "failed" ? "text-destructive" : run.state === "waiting" ? "text-brand" : "text-ink-secondary")}>{say[run.state]}</span>
                <span className="w-full text-ink-secondary">{run.task}</span>
            </>;
            return <li key={run.id}>
              {rowHref && !preview ? <RecordLink to={rowHref(run)} className={style}>{face}</RecordLink> : (
                <button type="button" aria-pressed={current === run} onClick={() => update({ selected: run.id })} className={style}>{face}</button>
              )}
            </li>;
          })}
        </ul>
        {preview && <section className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <h3 className="font-medium">{say.log} · {rowHref ? <RecordLink to={rowHref(current)} className="hover:underline">{current.agent}</RecordLink> : current.agent}</h3>
            <span className="text-xs text-ink-secondary">{say.attempts}: {num(current.retries)}</span>
          </div>
          <Log key={current.id} label={say.log} entries={current.entries} />
          {safeLink && <a href={safeLink} className="inline-flex min-h-11 items-center text-brand underline-offset-2 hover:underline">{current.request?.label}</a>}
          {current.state === "failed" && onRetry && <ConfirmButton key={current.id} act={say.retry} title={say.retryAsk} description={current.task} onConfirm={() => confirmAction(() => onRetry(current.id))} />}
        </section>}
      </div> : <Empty />}
    </Surface>
  );
}
