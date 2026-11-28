import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { ChartLegend } from "@/blocks/charts/chart-legend";
import { SeriesTooltip } from "@/blocks/charts/series-tooltip";
import { Info } from "@/ui/icons";
import { ChartContainer, ChartTooltip } from "@/ui/chart";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { ACCENT, activeDotProps, axisProps, CONTEXT, cursorProps, gridProps } from "@/blocks/charts/chart-parts";
import { metricChange, METRICS } from "@/examples/reports/report-metrics";
import { RANGES, type MetricKey, type Report } from "@/examples/reports/reports-data";

/**
 * The one chart on the page: the selected metric over the period (the accent
 * line) against the period before it (grey, dashed). Its caption is the
 * figure for the whole period and how it moved, stated in plain ink; how the
 * number is computed waits behind the info icon.
 *
 * Amounts (runs, latency, cost) are read from zero, so a wobble keeps its real
 * proportion. The success rate sits on a scale fitted to the data and capped
 * at 100%, where a zero baseline would flatten it.
 */
export function TrendChart({ report, metric, subject }: { report: Report; metric: MetricKey; subject: string }) {
  const meta = METRICS[metric];
  const animate = !useReducedMotion();
  const noun = RANGES[report.range].noun;
  const change = metricChange(metric, report.totals, report.previous);

  const data = useMemo(
    () =>
      report.points.map((point) => ({
        label: point.label,
        full: point.full,
        current: point[meta.current],
        previous: point[meta.previous],
      })),
    [report.points, meta],
  );

  const scale = useMemo(() => {
    if (meta.ceiling === undefined) return null;
    const lowest = Math.min(...data.flatMap((point) => [point.current, point.previous]));
    return ceilingScale(lowest, meta.ceiling);
  }, [data, meta.ceiling]);

  const motion = { isAnimationActive: animate, animationDuration: 450 };

  return (
    <figure className="flex min-w-0 flex-col gap-4">
      <figcaption className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-2xl font-normal text-ink tabular-nums">
            {meta.format(report.totals[metric])}
            <Tooltip>
              <TooltipTrigger
                aria-label={`How ${meta.label} is computed`}
                className="flex size-6 items-center justify-center rounded-md text-icon-muted outline-none transition-colors hover:text-ink-secondary focus-visible:shadow-(--shadow-focus)"
              >
                <Info className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent>{meta.hint}</TooltipContent>
            </Tooltip>
          </p>
          <p className="text-ink-secondary">
            {subject} · {change ? `${change} vs previous ${noun}` : `No previous ${noun} to compare`}
          </p>
        </div>
        <ChartLegend
          items={[
            { label: `Last ${noun}`, color: ACCENT },
            { label: `Previous ${noun}`, color: CONTEXT, dashed: true },
          ]}
        />
      </figcaption>

      <ChartContainer className="aspect-auto h-64 w-full sm:h-72">
        <LineChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: 0 }} accessibilityLayer>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" minTickGap={40} {...axisProps} />
          <YAxis
            width="auto"
            tickCount={meta.baseline === "zero" ? 5 : 4}
            tickFormatter={meta.axis}
            domain={scale?.domain ?? (meta.baseline === "zero" ? [0, "auto"] : ["auto", "auto"])}
            ticks={scale?.ticks}
            {...axisProps}
          />
          <ChartTooltip cursor={cursorProps} content={<SeriesTooltip format={meta.format} reverse />} />
          <Line
            type="linear"
            dataKey="previous"
            name={`Previous ${noun}`}
            stroke={CONTEXT}
            strokeWidth={1.75}
            strokeDasharray="5 4"
            strokeLinejoin="round"
            strokeLinecap="round"
            dot={false}
            activeDot={false}
            {...motion}
          />
          <Line
            type="linear"
            dataKey="current"
            name={`Last ${noun}`}
            stroke={ACCENT}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            dot={false}
            activeDot={activeDotProps}
            {...motion}
          />
        </LineChart>
      </ChartContainer>
    </figure>
  );
}

/**
 * Axis for a metric with a hard maximum (a rate tops out at 100%): round
 * steps counted down from the ceiling, far enough to hold the lowest value.
 */
function ceilingScale(lowest: number, ceiling: number) {
  const span = Math.max(ceiling - lowest, 0.1);
  const step = [0.5, 1, 2, 5, 10, 25].find((candidate) => span / candidate <= 4) ?? 25;
  const count = Math.ceil(span / step);
  const ticks = Array.from({ length: count + 1 }, (_, index) => Math.max(0, ceiling - step * (count - index)));
  return { domain: [ticks[0], ceiling] as [number, number], ticks };
}
