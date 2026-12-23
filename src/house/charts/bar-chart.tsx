import { useId, useState } from "react";

import { hasValue, tickIndices, type TrendValue } from "@/house/figures/trend-math";
import { words } from "@/house/locale";
import { barGeometry, lastColumn, type BarSeries } from "./bar-chart-model";
import { ChartCard, ChartKey, type ChartKeyItem } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor, chartScale } from "./chart-math";
import { PlotLabel, type ComparisonProps } from "./comparison-plot";
import { Plot } from "./plot";

export interface BarChartProps extends ComparisonProps {
  labels: readonly string[];
  series: readonly BarSeries[];
  /** Column index to feature at rest. */
  highlight?: number;
  height?: number;
}

export function BarChart({ labels, series, highlight, height, format, formatAxis = format, ...card }: BarChartProps) {
  const [at, setAt] = useState<number | null>(null);
  const text = words.work.charts;
  const wash = useId();
  const featured = highlight !== undefined && labels[highlight] !== undefined ? highlight : undefined;
  const active = at !== null && at < labels.length ? at : null;
  const reading = active ?? featured ?? lastColumn(labels, series);
  const scale = chartScale(series.flatMap(({ values, previous }) => [...values.slice(0, labels.length), ...(previous?.slice(0, labels.length) ?? [])]), { steps: 4 });
  const show = (value: TrendValue | undefined) => hasValue(value) ? format(value) : text.missing;
  const key = (index: number) => series.flatMap<ChartKeyItem>(({ label, values, previous }, order) => {
    const current = { label, color: chartColor(order), value: show(values[index]) };
    if (!previous) return [current];
    return [current, { label: series.length > 1 ? `${label} · ${text.previous}` : text.previous, color: chartColor(1), mark: "ring", value: show(previous[index]) }];
  });
  const populated = Boolean(labels.length && series.length);
  return (
    <ChartCard {...card} figure={show(series[0]?.values[reading])}
      caption={populated && [labels[reading], series.length > 1 && series[0]?.label].filter(Boolean).join(" · ")}
      legend={populated && <ChartKey items={key(reading)} />}>
      {populated && <Plot label={card.title} labels={labels.map(() => "")} scale={scale} format={formatAxis} layout="columns" height={height}
        at={active} onAt={setAt} read={(index) => [labels[index], ...key(index).map((item) => `${item.label}: ${item.value}`)].join(", ")}>
        {({ x, y, width, step, height: floor }) => {
          const zero = y(0);
          const slot = Math.min(110, Math.max(32, ...labels.map((label) => label.length * 8 + 10)));
          const ticks = tickIndices(labels.length, width, slot);
          const labelWidth = Math.min(width, step * (ticks[1] ?? labels.length));
          return (
            <>
              <defs>{series.map((_, order) => <ChartWash key={order} id={`${wash}-${order}`} color={chartColor(order)} from={1} to={0.5} />)}</defs>
              {labels.map((_, index) => (
                <g key={index} className="chart-fade" opacity={active === null || active === index ? 1 : 0.4}>
                  {series.map((item, order) => {
                    const { offset, width: bar } = barGeometry(step, series.length, order);
                    const center = x(index) + offset;
                    const value = item.values[index];
                    const previous = item.previous?.[index];
                    const size = item.previous ? bar * 0.76 : bar;
                    const color = featured !== undefined && index !== (active ?? featured) ? chartColor(order + 2) : `url(#${wash}-${order})`;
                    return (
                      <g key={order}>
                        {hasValue(previous) && <rect x={center - bar / 2} width={bar} y={Math.min(zero, y(previous))} height={Math.abs(zero - y(previous))}
                          fill="none" rx={3} stroke={chartColor(1)} strokeDasharray="3 2" />}
                        {hasValue(value) && <rect className="chart-grow" style={{ transformOrigin: value < 0 ? "top" : "bottom" }}
                          x={center - size / 2} width={size} y={Math.min(zero, y(value))} height={Math.max(1, Math.abs(zero - y(value)))} rx={Math.min(3, size / 4)} fill={color} />}
                      </g>
                    );
                  })}
                </g>
              ))}
              {ticks.map((index) => {
                const left = Math.max(0, x(index) - labelWidth / 2);
                const right = Math.min(width, x(index) + labelWidth / 2);
                return <PlotLabel key={index} x={left} y={floor + 16} width={right - left - 3} className="text-center">{labels[index]}</PlotLabel>;
              })}
            </>
          );
        }}
      </Plot>}
    </ChartCard>
  );
}
