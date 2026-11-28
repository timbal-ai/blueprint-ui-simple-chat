import { Area, CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceLine, XAxis, YAxis } from "recharts";

import { ChartFrame } from "@/blocks/charts/chart-frame";
import {
  activeDotProps,
  axisProps,
  CHART_HEIGHT,
  colorSeries,
  cursorProps,
  gridProps,
  type ChartHeight,
  type ChartPoint,
  type ChartSeries,
} from "@/blocks/charts/chart-parts";
import { SeriesTooltip } from "@/blocks/charts/series-tooltip";
import type { BlockStateProps } from "@/blocks/state";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { formatCompact } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ChartContainer, ChartTooltip } from "@/ui/chart";

export interface TrendAnnotation {
  /** The `label` of the point it marks. */
  at: string;
  /** The `label` where it ends, to mark a stretch instead of a moment. */
  to?: string;
  /** Two or three words: "Deploy", "Incident". */
  label: string;
}

export interface TrendChartProps extends BlockStateProps {
  /** What the chart shows, read out in place of the drawing: "Runs per day, last 28 days". */
  label: string;
  /** A heading drawn above the chart: "Runs per day". Leave it out when the region already has one. */
  title?: string;
  /** In time order, oldest first. */
  data: ChartPoint[];
  /** One series is the usual; add a `comparison` one for the period before. */
  series: ChartSeries[];
  /** `area` fills under the line: use it for a volume, never for a rate. */
  variant?: "line" | "area";
  /** Formats a value in the tooltip. */
  formatValue?: (value: number, seriesKey: string) => string;
  /** Formats a tick on the value axis. Defaults to `formatValue`. */
  formatTick?: (value: number) => string;
  /** `zero` reads amounts from zero. `fit` fits the scale to the data, for a rate that hovers near its ceiling. */
  baseline?: "zero" | "fit";
  /** The hard maximum of the scale (1 for a rate shown as a share, 100 for a percentage). */
  ceiling?: number;
  /** Moments or stretches to mark on the time axis. */
  annotations?: TrendAnnotation[];
  /** Plot height: 192, 256 or 320px. */
  height?: ChartHeight;
  /** Show the legend. Defaults to on when there is more than one series. */
  legend?: boolean;
}

/**
 * How a number moves over time: straight lines on a hairline grid, the
 * accent for what the chart is about and a grey dashed line for what it is
 * compared with. The tooltip follows the pointer and the arrow keys.
 *
 * @avoid Comparing categories: that is `BarChart`. What a total is made of:
 *   that is `BarList`. A single number: that is `Figure`.
 * @example
 * <TrendChart
 *   label="Orders per day, last 28 days"
 *   data={days.map((day) => ({ label: formatShortDate(day.date), orders: day.orders, previous: day.previousOrders }))}
 *   series={[{ key: "orders", label: "Last 28 days" }, { key: "previous", label: "Previous 28 days", comparison: true }]}
 *   loading={report.isLoading}
 *   error={report.blockError}
 * />
 */
export function TrendChart({
  label,
  title,
  data,
  series,
  variant = "line",
  formatValue = formatCompact,
  formatTick,
  baseline = "zero",
  ceiling,
  annotations = [],
  height = "md",
  legend = series.length > 1,
  loading,
  error,
  empty,
}: TrendChartProps) {
  const animate = !useReducedMotion();
  const motion = { isAnimationActive: animate, animationDuration: 450 };
  const colored = colorSeries(series);
  // The comparison is drawn first so the series the chart is about sits on top.
  const ordered = [...colored.filter((item) => item.comparison), ...colored.filter((item) => !item.comparison)];

  return (
    <ChartFrame label={label} title={title} data={data} series={series} height={height} legend={legend} formatValue={formatValue} loading={loading} error={error} empty={empty}>
      <ChartContainer className={cn("aspect-auto w-full", CHART_HEIGHT[height])}>
        <ComposedChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: 0 }} accessibilityLayer>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" minTickGap={40} {...axisProps} />
          <YAxis
            width="auto"
            tickCount={5}
            tickFormatter={formatTick ?? ((value: number) => formatValue(value, series[0]?.key ?? ""))}
            domain={[baseline === "zero" ? 0 : "auto", ceiling ?? "auto"]}
            allowDataOverflow={ceiling !== undefined}
            {...axisProps}
          />
          {annotations.map((annotation) =>
            annotation.to ? (
              <ReferenceArea
                key={annotation.at}
                x1={annotation.at}
                x2={annotation.to}
                fill="var(--ink)"
                fillOpacity={0.05}
                stroke="none"
                label={{ value: annotation.label, position: "insideTop", className: "fill-ink-tertiary" }}
              />
            ) : (
              <ReferenceLine
                key={annotation.at}
                x={annotation.at}
                stroke="var(--ink-disabled)"
                strokeDasharray="2 3"
                label={{ value: annotation.label, position: "insideTopRight", className: "fill-ink-tertiary" }}
              />
            ),
          )}
          <ChartTooltip cursor={cursorProps} content={<SeriesTooltip format={formatValue} reverse />} />
          {ordered.map((item) =>
            item.comparison ? (
              <Line
                key={item.key}
                type="linear"
                dataKey={item.key}
                name={item.label}
                stroke={item.color}
                strokeWidth={1.75}
                strokeDasharray="5 4"
                strokeLinejoin="round"
                strokeLinecap="round"
                dot={false}
                activeDot={false}
                {...motion}
              />
            ) : variant === "area" ? (
              <Area
                key={item.key}
                type="linear"
                dataKey={item.key}
                name={item.label}
                stroke={item.color}
                strokeWidth={2}
                strokeLinejoin="round"
                fill={item.color}
                fillOpacity={0.1}
                dot={false}
                activeDot={activeDotProps}
                {...motion}
              />
            ) : (
              <Line
                key={item.key}
                type="linear"
                dataKey={item.key}
                name={item.label}
                stroke={item.color}
                strokeWidth={series.length > 2 ? 2 : 2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
                dot={false}
                activeDot={activeDotProps}
                {...motion}
              />
            ),
          )}
        </ComposedChart>
      </ChartContainer>
    </ChartFrame>
  );
}
