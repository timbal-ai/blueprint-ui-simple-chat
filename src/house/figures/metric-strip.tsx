import { useState, type ComponentProps, type ReactNode } from "react";
import { Link } from "react-router-dom";

import { Sparkline } from "@/house/figures/marks";
import { TrendHoverCard, type TrendCardContent } from "@/house/figures/trend-card";
import { hasValue, type TrendValue } from "@/house/figures/trend-math";
import { ArrowDownRight, ArrowUpRight, ChevronDown } from "@/house/icons";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";

export interface Metric {
  /** What it counts: "Open", "Waiting", "Overdue". */
  label: string;
  /** The figure as shown: 342, "63 %", "$1.2M" (format it with `@/house/format`). */
  value: ReactNode;
  /** A quiet word after the figure: "h", "of 524". */
  suffix?: string;
  /** What the figure is made of, or against what. Said on hover or focus, never on the row. */
  hint?: ReactNode;
  /** The last days of the figure, drawn beside it for its shape alone; `null` is a day with no value yet, a gap. */
  spark?: TrendValue[] | null;
  /**
   * The figure's whole series: hovering, focusing or tapping the figure opens
   * it as a card with the full chart (`TrendHoverCard`), and the sparkline is
   * drawn from its current values. Its `value` defaults to the figure's own.
   */
  trend?: MetricTrend | null;
  /** Where the figure is answered: the whole cell becomes the link. */
  href?: string;
}

export type MetricTrend = Omit<TrendCardContent, "value"> & { value?: ReactNode };

const SIZE = {
  compact: { row: "grid-cols-2 @xl/figures:grid-cols-4", cell: "px-2 py-1", label: "text-xs leading-4", figure: "h-5 text-table", spark: 14, hint: "inset-x-2", lead: "px-2 pb-1" },
  md: { row: "grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]", cell: "px-4 py-1.5", label: "text-xs leading-5", figure: "h-5 text-sm", spark: 18, hint: "inset-x-4", lead: "px-4 pb-1.5" },
  lg: { row: "grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]", cell: "px-5 py-3", label: "text-sm leading-5", figure: "h-9 text-2xl", spark: 28, hint: "inset-x-5", lead: "px-5 pb-1" },
} as const;

/**
 * The line of figures a list or a record opens its body with, where the
 * figures answer a question: a small label, the figure under it and, when
 * there is a series, its shape beside it. One colour, no card, no caption.
 *
 * The pointer or the keyboard on a figure dims the others and opens what the
 * figure counts (its `hint`) under the cell, or over it when a wrapped line
 * follows, so no figure is covered. A change against another period, with no
 * series, is said there too: "Up 12 % on November". A figure with a `trend`
 * opens its whole series instead, the change worked out from the earlier
 * period, as the reference's home does (`TrendHoverCard`). With more figures than the width
 * holds, they wrap onto a second line in the same columns: the row never moves sideways.
 *
 * `size="compact"` fits up to four figures in the header's status slot,
 * two across on a phone. `size="lg"` is the wallboard, for a
 * screen on the wall (live values, a queue's waiting and answered).
 *
 * `lead` is the one control that sets what every figure counts over, above
 * the line at its start: a report's period (`PeriodPicker`). Only for
 * figures that it really changes; a count of what is open now takes none.
 */
export function MetricStrip({
  metrics,
  label,
  size = "md",
  lead,
  className,
}: {
  metrics: (Metric | null | false | undefined)[];
  /** What the line is, for a screen reader: "This week". */
  label: string;
  size?: keyof typeof SIZE;
  /** The control every figure is counted by (the period), drawn above the line. */
  lead?: ReactNode;
  className?: string;
}) {
  const shown = metrics.filter((metric): metric is Metric => Boolean(metric));
  const [active, setActive] = useState<number | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const [above, setAbove] = useState(false);
  const look = SIZE[size];
  const lift = (index: number) => (event: { currentTarget: HTMLElement }) => {
    const cell = event.currentTarget.getBoundingClientRect();
    const strip = event.currentTarget.closest("dl")?.getBoundingClientRect();
    // A wrapped line below would be covered by a card hanging under the cell; it opens over the cell instead.
    setAbove(Boolean(strip && cell.bottom < strip.bottom - 1));
    setActive(index);
  };

  if (shown.length === 0) return null;

  return (
    <div data-metric-size={size} data-active={active !== null ? "" : undefined} className={cn("group/strip relative min-w-0", size === "compact" && "@container/figures", className)} onPointerLeave={() => setActive(null)}>
      {lead ? <div className={cn("flex", look.lead)}>{lead}</div> : null}
      {/* A figure on a page is 14rem at most, as the reference's strip (226 px a figure), so a few do not stretch over the row; the wallboard fills it. */}
      <dl aria-label={label} className={cn("grid min-w-0 gap-y-1", look.row)} style={size === "md" ? { maxWidth: `${shown.length * 14}rem` } : undefined}>
        {shown.map((metric, index) => {
          const on = active === index;
          const series = metric.spark ?? metric.trend?.current.values;
          const spark = series && series.filter(hasValue).length >= 3 ? series : null;
          const trend = metric.trend && metric.trend.current.values.filter(hasValue).length >= 2 ? metric.trend : null;
          // A figure with a hint and no link is reached by Tab, so its hint opens for the keyboard too.
          const focusable = Boolean(metric.hint && !metric.href && !trend);
          const cell = {
            "data-on": on ? "" : undefined,
            onPointerEnter: lift(index),
            onFocus: lift(index),
            onBlur: () => setActive(null),
            className: cn(
              "relative flex min-w-0 flex-col rounded-lg outline-none transition-opacity duration-(--duration-quick) focus-visible:shadow-(--shadow-focus)",
              "group-data-active/strip:opacity-45 data-on:opacity-100",
              look.cell,
            ),
          };
          const body = (
            <>
              <dt className={cn("truncate pb-0.5 text-ink-secondary", look.label)}>
                {metric.href ? (
                  // The link stretches over its cell, so the whole cell is the target.
                  <Link to={metric.href} className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:shadow-(--shadow-focus)">
                    <span className={cn(on ? "text-ink" : null, on && !trend ? "underline decoration-dotted underline-offset-2" : null)}>{metric.label}</span>
                  </Link>
                ) : trend ? (
                  // The card is what the figure opens: the label is its button, stretched over the cell.
                  <button type="button" aria-expanded={opened === index} className="rounded-sm text-left outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:shadow-(--shadow-focus)">
                    <span className={cn(on ? "text-ink" : null)}>{metric.label}</span>
                  </button>
                ) : (
                  <span className={cn(on && metric.hint ? "text-ink underline decoration-dotted underline-offset-2" : null)}>{metric.label}</span>
                )}
              </dt>
              <dd className={cn("flex min-w-0 items-center gap-3", look.figure)}>
                <Figure metric={metric} compact={size === "compact"} />
                {trend ? <Change trend={trend} /> : null}
                {spark ? (
                  <span aria-hidden className={cn("min-w-0 flex-1", size === "lg" ? "max-w-24" : size === "compact" ? "hidden max-w-10 @xl/figures:block" : "max-w-16")}>
                    <Sparkline values={spark} tone="brand" height={look.spark} />
                  </span>
                ) : null}
                {metric.hint ? <span className="sr-only">{metric.hint}</span> : null}
              </dd>
              {/* The card hangs under the cell (over it when a wrapped line follows), aligned to the label's start. The house's `Tooltip` draws it on the body, so no frame around the row can cut it. */}
              {on && metric.hint && !trend ? (
                <div aria-hidden className={cn("pointer-events-none absolute inset-y-0", look.hint)}>
                  <Tooltip open size="md" placement={above ? "top" : "bottom"} title={metric.label} content={metric.hint} className="h-full w-full">
                    <span className="block h-full w-full" />
                  </Tooltip>
                </div>
              ) : null}
            </>
          );
          return trend ? (
            <TrendHoverCard
              key={metric.label}
              {...cell}
              card={{ ...trend, value: trend.value ?? metric.value }}
              onOpenChange={(open) => setOpened((current) => (open ? index : current === index ? null : current))}
            >
              {body}
            </TrendHoverCard>
          ) : (
            <div key={metric.label} tabIndex={focusable ? 0 : undefined} {...cell}>
              {body}
            </div>
          );
        })}
      </dl>
    </div>
  );
}

/** Keep the figure ahead of its sparkline. A long name never runs into the next column. */
function Figure({ metric, compact }: { metric: Metric; compact: boolean }) {
  const className = cn("min-w-0 truncate tabular-nums text-ink", compact ? "font-medium" : "font-semibold");
  const value = (
    <>
      {metric.value}
      {metric.suffix ? <span className="ml-1 text-sm font-normal text-ink-tertiary">{metric.suffix}</span> : null}
    </>
  );
  // A trend or hint already owns the cell's tooltip.
  if (!metric.trend && !metric.hint && (typeof metric.value === "string" || typeof metric.value === "number")) {
    return <Truncated className={className} text={`${metric.value}${metric.suffix ? ` ${metric.suffix}` : ""}`}>{value}</Truncated>;
  }
  return <span className={className}>{value}</span>;
}

/** Optional figures outside a table. On a table the same choice belongs in its search bar (`summary`). */
export function MetricSummary(props: ComponentProps<typeof MetricStrip>) {
  if (!props.metrics.some(Boolean)) return null;
  return (
    <details className="group/summary min-w-0 shrink-0">
      <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-1 rounded-md px-1 text-table font-medium text-ink-secondary outline-none hover:text-ink focus-visible:shadow-(--shadow-focus) pointer-coarse:min-h-11 [&::-webkit-details-marker]:hidden">
        {props.label}
        <ChevronDown aria-hidden className="size-4 shrink-0 group-open/summary:rotate-180" />
      </summary>
      <MetricStrip {...props} />
    </details>
  );
}

/**
 * The change against the earlier period beside the figure, as the reference's
 * strip says it: an arrow and a percent, in the success tone when the change
 * is good and grey otherwise (the card says how bad). Only where the trend
 * has an earlier period and a change.
 */
function Change({ trend }: { trend: MetricTrend }) {
  const ratio = trend.comparison?.values.length && trend.change !== undefined && trend.change !== null && Number.isFinite(trend.change) ? trend.change : null;
  if (ratio === null || ratio === 0) return null;
  const good = ratio > 0 === (trend.higherIsBetter ?? true);
  return (
    <span data-tone={good ? "success" : undefined} className={cn("-ml-1.5 inline-flex shrink-0 items-center text-xs font-medium tabular-nums", good ? "text-tone-fg" : "text-ink-secondary")}>
      <span className="sr-only">{ratio > 0 ? words.trend.up : words.trend.down} </span>
      {ratio > 0 ? <ArrowUpRight aria-hidden className="size-3.5" /> : <ArrowDownRight aria-hidden className="size-3.5" />}
      {trend.formatPercent(Math.abs(ratio))}
    </span>
  );
}
