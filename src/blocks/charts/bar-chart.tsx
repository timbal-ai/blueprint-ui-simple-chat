import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ChartFrame } from "@/blocks/charts/chart-frame";
import { axisProps, CHART_HEIGHT, colorSeries, gridProps, type ChartHeight, type ChartPoint, type ChartSeries } from "@/blocks/charts/chart-parts";
import { SeriesTooltip } from "@/blocks/charts/series-tooltip";
import type { BlockStateProps } from "@/blocks/state";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { formatCompact } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ChartContainer, ChartTooltip } from "@/ui/chart";

export interface BarChartProps extends BlockStateProps {
  /** What the chart shows, read out in place of the drawing: "Tickets by team, this month". */
  label: string;
  /** A heading drawn above the chart: "Runs per day". Leave it out when the region already has one. */
  title?: string;
  /** One point per category; `label` names it. */
  data: ChartPoint[];
  series: ChartSeries[];
  /** `horizontal` lays the bars along the row, for long category names or many categories. */
  orientation?: "vertical" | "horizontal";
  /** Stack the series into one bar per category instead of side by side. Parts of a whole only. */
  stacked?: boolean;
  /** Formats a value in the tooltip. */
  formatValue?: (value: number, seriesKey: string) => string;
  /** Formats a tick on the value axis. Defaults to `formatValue`. */
  formatTick?: (value: number) => string;
  /** Plot height: 192, 256 or 320px. */
  height?: ChartHeight;
  /** Show the legend. Defaults to on when there is more than one series. */
  legend?: boolean;
}

/**
 * Compare categories: flat bars from zero, rounded at the value end only,
 * the accent for the first series and greys or accent shades for the rest.
 *
 * @avoid A change over time: that is `TrendChart`. One ranked breakdown that
 *   people read row by row: that is `BarList`.
 * @example
 * <BarChart
 *   label="Tickets by team, this month"
 *   data={teams.map((team) => ({ label: team.name, opened: team.opened, closed: team.closed }))}
 *   series={[{ key: "opened", label: "Opened" }, { key: "closed", label: "Closed" }]}
 * />
 */
export function BarChart({
  label,
  title,
  data,
  series,
  orientation = "vertical",
  stacked = false,
  formatValue = formatCompact,
  formatTick,
  height = "md",
  legend = series.length > 1,
  loading,
  error,
  empty,
}: BarChartProps) {
  const animate = !useReducedMotion();
  const horizontal = orientation === "horizontal";
  const colored = colorSeries(series);
  const tick = formatTick ?? ((value: number) => formatValue(value, series[0]?.key ?? ""));
  // Rounded at the value end only: the top of a column, the right of a row.
  const endRadius: [number, number, number, number] = horizontal ? [0, 2.5, 2.5, 0] : [2.5, 2.5, 0, 0];

  return (
    <ChartFrame label={label} title={title} data={data} series={series} height={height} legend={legend} formatValue={formatValue} loading={loading} error={error} empty={empty}>
      <ChartContainer className={cn("aspect-auto w-full", CHART_HEIGHT[height])}>
        <RechartsBarChart
          data={data}
          layout={horizontal ? "vertical" : "horizontal"}
          margin={{ top: 6, right: 6, bottom: 0, left: 0 }}
          barCategoryGap="24%"
          barGap={2}
          accessibilityLayer
        >
          <CartesianGrid {...gridProps} vertical={horizontal} horizontal={!horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" tickCount={5} tickFormatter={tick} {...axisProps} />
              <YAxis type="category" dataKey="label" width="auto" {...axisProps} />
            </>
          ) : (
            <>
              <XAxis dataKey="label" minTickGap={16} {...axisProps} />
              <YAxis width="auto" tickCount={5} tickFormatter={tick} {...axisProps} />
            </>
          )}
          <ChartTooltip cursor={{ fill: "var(--fill-hover)" }} content={<SeriesTooltip format={formatValue} />} />
          {colored.map((item, index) => (
            <Bar
              key={item.key}
              dataKey={item.key}
              name={item.label}
              fill={item.color}
              stackId={stacked ? "stack" : undefined}
              radius={!stacked || index === colored.length - 1 ? endRadius : 0}
              maxBarSize={36}
              isAnimationActive={animate}
              animationDuration={450}
            />
          ))}
        </RechartsBarChart>
      </ChartContainer>
    </ChartFrame>
  );
}
