import { RecordLink } from "@/lib/record-link";
import { Disclosure, Tile } from "./marks";
import { StatusBadge } from "@/house/state/status-badge";
import { Layers } from "@/house/icons";
import { useState } from "react";
import { Wash } from "./wash";

import { num, time } from "@/house/format";
import "@/styles/reliability-actions.css";
import { ChartCard } from "@/house/charts/chart-card";
import { useStateMarks } from "@/house/charts/use-mark-reader";
import { clock, dateTime } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { trace, type RunStep } from "./meters";

export type { RunStep } from "./meters";
export interface RunTraceProps {
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Open the step from its name while keeping the chart interactive. */
  rowHref?: (row: RunStep) => string;
  label: string;
  started: string;
  medianSeconds: number;
  steps: readonly RunStep[];
  className?: string;
  summary?: { status: string; models: string; peak: number; path: string; held: string; scope: string; window: string };
}

export function RunTrace({ page, rowHref, label, started, medianSeconds, steps, className, summary }: RunTraceProps) {
  const { duration, ordered, longest } = trace(steps);
  const t = words.work.reliability.run;
  const { at, mark, reader } = useStateMarks(label, ordered.length, (i) => {
    const step = ordered[i];
    return [step.label, `+${clock(step.start * 1000)}`, clock(step.duration * 1000), step.critical && t.path]
      .filter(Boolean)
      .join(", ");
  });
  const selected = at === null ? null : ordered[at];
  const { chart: c } = words.work.reliability;
  const [open, show] = useState(false);
  const instant = (seconds: number) => time(new Date(Date.parse(started) + 1000 * seconds).toISOString());
  const delta = duration - medianSeconds;
  const key = [t.path, c.parallel, t.longest];
  const colors = ["text-ink", "text-ink-tertiary", "text-brand"];
  return (
    <ChartCard page={page}
      title={label}
      titleMark={<Tile icon={Layers} />}
      className={cn("reliability-actions @container", className)}
      note={
        <span className="flex flex-wrap items-center gap-2">
          {dateTime(started)}
          {summary?.status && <StatusBadge tone="info">{summary.status}</StatusBadge>}
        </span>
      }
      actions={ordered.length > 0 && <Disclosure label={c.run} open={open} onChange={show} />}
    >
      {!ordered.length ? (
        <PanelEmpty>{words.work.reliability.empty}</PanelEmpty>
      ) : (
        <>
          <p className="flex flex-wrap items-baseline gap-2 text-ink-secondary">
            <span className="text-display font-medium tabular-nums text-ink">{clock(duration * 1000)}</span>
            {delta < 0 ? "−" : "+"}
            {clock(Math.abs(delta) * 1000)} · {t.median} {summary?.window} ({clock(medianSeconds * 1000)})
          </p>
          {summary && (
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 rounded-xl bg-surface-sunken p-3">
              {[
                [t.path, summary.path],
                [c.threads, num(summary.peak)],
                [c.models, summary.models],
              ].map(([title, value]) => (
                <div key={title}>
                  <dt className="text-xs text-ink-secondary">{title}</dt>
                  <dd className={title === c.models ? "text-sm font-medium" : "text-figure font-medium tabular-nums"}>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="my-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
            <span className="flex items-center gap-1">
              <i className="reliability-wait h-2 w-4" />
              {c.waiting}
            </span>
            {key.map((title, i) => (
              <span key={title} className="flex items-center gap-1">
                <i className={cn("size-2 rounded-sm bg-current", colors[i])} />
                {title}
              </span>
            ))}
            <span>
              {c.finish} · {instant(duration)}
            </span>
          </div>
          {rowHref && <div {...reader} className="sr-only focus:not-sr-only">{reader["aria-valuetext"]}</div>}
          <div {...(rowHref ? { onPointerLeave: reader.onPointerLeave } : reader)} className="chart-reader touch-pan-y rounded-lg">
            <div className="mb-1 flex gap-4 text-xs text-ink-secondary">
              <span className="w-48">{summary?.scope}</span>
              <div className="hidden flex-1 justify-between @2xl:flex">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i}>{instant((i * duration) / 4)}</span>
                ))}
              </div>
              <span className="ml-auto w-20 text-right">{c.duration}</span>
            </div>
            {ordered.map((step, i) => (
              <div
                key={step.id}
                {...mark(i)}
                style={{ opacity: 1 }}
                className="chart-fade flex flex-wrap items-center gap-x-4 gap-y-1 py-2 @2xl:py-1.5"
              >
                <div
                  className={cn(
                    "min-w-0 flex-1 text-sm font-medium wrap-anywhere @2xl:w-48 @2xl:flex-none",
                    step.critical && "font-semibold",
                  )}
                >
                  {rowHref ? <RecordLink to={rowHref(step)} className="hover:underline">{step.label}</RecordLink> : step.label}
                  {open && (
                    <p className="text-xs text-ink-secondary">
                      {instant(step.start)} – {instant(step.start + step.duration)} · {step.critical ? t.path : c.parallel}
                    </p>
                  )}
                </div>
                <span className="w-20 text-right tabular-nums @2xl:order-last">{clock(1000 * step.duration)}</span>
                <div aria-hidden className="relative h-4 basis-full border-r border-hairline @2xl:flex-1">
                  {step.start > 0 && (
                    <i
                      className="reliability-wait absolute inset-y-1 left-0"
                      style={{ width: `${(100 * step.start) / (duration || 1)}%` }}
                    />
                  )}
                  {[0, 25, 50, 75].map((pos) => (
                    <i key={pos} className="absolute -inset-y-1.5 border-l border-hairline" style={{ left: `${pos}%` }} />
                  ))}
                  <i
                    className={cn(
                      "chart-widen absolute rounded-sm",
                      step.critical ? "inset-y-0 text-ink bg-ink" : "inset-y-1 text-ink-tertiary",
                      step.duration === longest && "border-b-4 border-brand",
                      at === i && "outline-1 outline-offset-2 outline-brand",
                    )}
                    style={{ left: `${(100 * step.start) / (duration || 1)}%`, width: `${(100 * step.duration) / (duration || 1)}%` }}
                  >
                    <Wash />
                  </i>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 rounded-xl border border-hairline p-3 text-xs text-ink-secondary">
            {summary?.held}
            {selected && (
              <span className="block text-ink">
                {selected.label} · {instant(selected.start)} – {instant(selected.start + selected.duration)} ·{" "}
                {selected.critical ? t.path : c.parallel}
              </span>
            )}
          </p>
        </>
      )}
    </ChartCard>
  );
}
