import type { ReactNode } from "react";

import { Sparkline } from "@/blocks/charts/sparkline";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, Info } from "@/ui/icons";
import { Skeleton } from "@/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

export interface FigureDelta {
  /** The change, already formatted: "12%", "1.4 s". */
  text: string;
  direction: "up" | "down" | "flat";
  /** Which direction is good news. Leave it out when neither is: the delta then stays grey. */
  good?: "up" | "down";
}

export interface FigureProps {
  /** What the number is: "Orders", "Median reply time". */
  label: string;
  /** The number, already formatted. */
  value: ReactNode;
  /** How it moved against the comparison. */
  delta?: FigureDelta;
  /** What it is compared with, after the delta: "vs previous 28 days". */
  context?: string;
  /** How the number is computed. Waits behind an info icon. */
  hint?: string;
  /** The series behind the number, drawn as a `Sparkline`. */
  trend?: number[];
  loading?: boolean;
  className?: string;
}

/**
 * One number, its name, and how it moved: type on the page, no card, no icon
 * tile, no coloured background. A few of these in a row are the vitals of a
 * `monitor` screen; one can head a chart.
 *
 * @avoid A row of these above a list or a board to "summarise" it: open on
 *   the list. More than four in a row: the rest belong in a table.
 * @example
 * <Figure
 *   label="Median reply time"
 *   value={formatSeconds(report.replyTime)}
 *   delta={{ text: "18%", direction: "down", good: "down" }}
 *   context="vs previous 28 days"
 *   trend={report.days.map((day) => day.replyTime)}
 * />
 */
export function Figure({ label, value, delta, context, hint, trend, loading, className }: FigureProps) {
  const tone = !delta || delta.direction === "flat" || !delta.good ? undefined : delta.direction === delta.good ? "success" : "danger";
  const Arrow = delta?.direction === "up" ? ArrowUp : delta?.direction === "down" ? ArrowDown : null;
  const moved = delta?.direction === "up" ? "Up" : delta?.direction === "down" ? "Down" : "No change";

  return (
    <div data-slot="figure" className={cn("flex min-w-0 items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        <p className="flex items-center gap-1 text-sm text-ink-secondary">
          <span className="truncate">{label}</span>
          {hint ? (
            <Tooltip>
              <TooltipTrigger
                aria-label={`How ${label.toLowerCase()} is computed`}
                className="flex size-5 shrink-0 items-center justify-center rounded-md text-icon-muted outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:text-ink-secondary focus-visible:shadow-(--shadow-focus)"
              >
                <Info className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent>{hint}</TooltipContent>
            </Tooltip>
          ) : null}
        </p>
        {loading ? (
          <div aria-busy="true" className="flex flex-col gap-1.5 pt-1.5">
            <span className="sr-only">Loading</span>
            <Skeleton className="h-6.5 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
        ) : (
          <>
            <p className="text-2xl font-normal text-ink tabular-nums">{value}</p>
            {delta || context ? (
              <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-ink-tertiary">
                {delta ? (
                  <span data-tone={tone} className={cn("inline-flex items-center gap-0.5 tabular-nums", tone ? "text-tone-fg" : "text-ink-secondary")}>
                    {Arrow ? <Arrow aria-hidden className="size-3" /> : null}
                    <span className="sr-only">{moved} </span>
                    {delta.text}
                  </span>
                ) : null}
                {context}
              </p>
            ) : null}
          </>
        )}
      </div>
      {trend && !loading ? <Sparkline values={trend} className={cn("mb-1 shrink-0", tone ? undefined : "text-ink-tertiary")} /> : null}
    </div>
  );
}
