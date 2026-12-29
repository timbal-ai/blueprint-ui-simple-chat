import type { ReactNode } from "react";

import { num } from "@/house/format";
import { cn } from "@/lib/utils";

import type { ChartCardProps } from "./chart-card";
import { place } from "./chart-math";
import { Plot, type PlotProps } from "./plot";

export interface ComparisonProps extends Pick<ChartCardProps, "title" | "note" | "actions"> {
  format: (value: number) => string;
  formatAxis?: (value: number) => string;
}

/** Keep the full name in the reader and use the available label width on the plot. */
export function PlotLabel({ x, y, width, children, className }: {
  x: number; y: number; width: number; children: ReactNode; className?: string;
}) {
  return (
    <foreignObject x={x} y={y - 10} width={Math.max(0, width)} height={20}>
      <div className={cn("truncate text-xs leading-5 text-ink-secondary tabular-nums", className)}>{children}</div>
    </foreignObject>
  );
}

interface RowSpace {
  start: number;
  end: number;
  x: (value: number) => number;
}

interface ComparisonPlotProps extends Pick<PlotProps, "label" | "labels" | "scale" | "format" | "at" | "onAt" | "read"> {
  values?: string[];
  ranked?: boolean;
  guide?: (space: RowSpace, height: number) => ReactNode;
  children: (space: RowSpace, index: number) => ReactNode;
}

export function ComparisonPlot({ values, ranked, children, guide, ...props }: ComparisonPlotProps) {
  const { labels, format, scale } = props;
  const step = 40;
  const floor = labels.length * step;
  const slot = Math.max(48, ...scale.ticks.map((tick) => format(tick).length * 8 + 16));
  return (
    <Plot {...props} height={floor + 24} customAxes={(_, y) => Math.floor(y / step)}>
      {({ width, at }) => {
        const rank = ranked ? 24 : 0;
        const start = Math.min(width * (ranked ? 0.39 : 0.35), Math.max(68, ...labels.map((label) => label.length * 7 + rank + 20)));
        const right = values ? Math.min(width * 0.24, Math.max(...values.map((value) => value.length * 8 + 14))) : 6;
        const end = width - right;
        const x = (value: number) => end - place(value, scale, end - start);
        const space = { start, end, x };
        // Keep the two ends and skip intermediate ticks evenly on narrow cards.
        const intervals = scale.ticks.length - 1;
        const stride = Math.ceil(intervals / Math.max(1, Math.floor((end - start - (values ? 0 : slot / 2)) / slot)));
        return (
          <>
            {scale.ticks.map((tick, index) => {
              if (index && (intervals - index) % stride !== 0) return null;
              if (index && index < stride && index !== intervals) return null;
              // As wide as its words, so the last one stays under its own rule.
              const room = Math.min(width, format(tick).length * 8 + 4);
              const left = Math.max(0, Math.min(width - room, x(tick) - room / 2));
              return (
                <g key={index}>
                  <line x1={x(tick)} x2={x(tick)} y2={floor} stroke={tick === 0 ? "var(--border)" : "var(--chart-rule)"} />
                  <PlotLabel x={left} y={floor + 14} width={room} className="text-center text-ink-tertiary">{format(tick)}</PlotLabel>
                </g>
              );
            })}
            {labels.map((label, index) => (
              <g key={index} transform={`translate(0 ${(index + 0.5) * step})`} className="chart-fade" opacity={at === null || index === at ? 1 : 0.4}>
                {ranked && <PlotLabel x={0} y={0} width={rank} className="text-ink-tertiary">{num(index + 1)}</PlotLabel>}
                <PlotLabel x={rank} y={0} width={start - rank - 12} className="text-ink">{label}</PlotLabel>
                {children(space, index)}
                {values && <PlotLabel x={end + 8} y={0} width={right - 8} className="text-right text-ink">{values[index]}</PlotLabel>}
              </g>
            ))}
            {guide?.(space, floor)}
          </>
        );
      }}
    </Plot>
  );
}
