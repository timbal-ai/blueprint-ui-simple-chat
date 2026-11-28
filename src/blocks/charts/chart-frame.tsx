import type { ReactNode } from "react";

import { BlockStates } from "@/blocks/block-states";
import { ChartLegend } from "@/blocks/charts/chart-legend";
import { CHART_HEIGHT, colorSeries, type ChartHeight, type ChartPoint, type ChartSeries } from "@/blocks/charts/chart-parts";
import type { BlockStateProps } from "@/blocks/state";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/ui/skeleton";

interface ChartFrameProps extends BlockStateProps {
  label: string;
  title?: string;
  data: ChartPoint[];
  series: ChartSeries[];
  height: ChartHeight;
  legend: boolean;
  formatValue: (value: number, seriesKey: string) => string;
  children: ReactNode;
}

/**
 * What the Recharts blocks share around the plot: the legend, the states in
 * the plot's own footprint, and the same numbers as a table for anyone who
 * cannot see the drawing.
 */
export function ChartFrame({ label, title, data, series, height, legend, formatValue, loading, error, empty, children }: ChartFrameProps) {
  const colored = colorSeries(series);
  return (
    <figure data-slot="chart-block" aria-label={label} className="flex min-w-0 flex-col gap-3">
      {title ? <ChartTitle>{title}</ChartTitle> : null}
      {legend && !loading && !error && data.length > 0 ? (
        <ChartLegend items={colored.map((item) => ({ label: item.label, color: item.color, dashed: item.comparison }))} />
      ) : null}
      <div className={cn("flex w-full flex-col justify-center", CHART_HEIGHT[height])}>
        <BlockStates
          loading={loading}
          error={error}
          empty={empty ?? { title: "No data for this period" }}
          isEmpty={data.length === 0}
          skeleton={<Skeleton className={cn("w-full rounded-lg", CHART_HEIGHT[height])} />}
        >
          {children}
        </BlockStates>
      </div>
      {loading || error || data.length === 0 ? null : (
        <table className="sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col" />
              {series.map((item) => (
                <th key={item.key} scope="col">
                  {item.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((point, index) => (
              <tr key={index}>
                <th scope="row">{point.title ?? point.label}</th>
                {series.map((item) => {
                  const value = point[item.key];
                  return <td key={item.key}>{typeof value === "number" ? formatValue(value, item.key) : "–"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </figure>
  );
}

/** The heading above a chart: the page's section size, so charts and tables line up under the same kind of title. */
export function ChartTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-sm font-medium text-ink">{children}</h2>;
}
