import { type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

import { lineKey, usePlotWidth } from "@/house/controls/line-plot";
import { tickIndices } from "@/house/figures/trend-math";
import { cn } from "@/lib/utils";

import { place, type ChartScale } from "./chart-math";
import "@/styles/charts.css";

export interface PlotSpace {
  /** The inside of the plot, in px: `x` and `y` already count from its corner. */
  width: number;
  height: number;
  /** The middle of a point or a column. */
  x: (index: number) => number;
  y: (value: number) => number;
  /** A column's width; the gap between two points on a line. */
  step: number;
  at: number | null;
}

export interface PlotProps {
  /** What a screen reader hears before the value. */
  label: string;
  /** One word under each point or column. */
  labels: readonly string[];
  scale: ChartScale;
  format: (value: number) => string;
  /** The point in words: "Dec 4: $1,200, forecast". */
  read: (index: number) => string;
  at: number | null;
  onAt: (index: number | null) => void;
  /** `points` reach both edges (a line); `columns` keep half a column at each side (bars). */
  layout?: "points" | "columns";
  /** Allow extra space for wide labels such as 12-hour times. */
  tickSpacing?: number;
  /** Draw custom axes across the whole frame; map local pointer coordinates to a mark. */
  customAxes?: (x: number, y: number, width: number, height: number) => number;
  /** A matrix can navigate by row and by column. */
  navigate?: (key: string, at: number | null) => number | undefined;
  /** Hit-test irregular marks against the same scale as the drawing. */
  pick?: (px: number, py: number, space: PlotSpace) => number;
  height?: number;
  children: (space: PlotSpace) => ReactNode;
  /** The dark card beside the pointer. Leave it out where the card's own figure follows. */
  tip?: (index: number) => ReactNode;
  /** The hairline at the point being read (default true for points). */
  cursor?: boolean;
  className?: string;
}

/** Above the top rule, so a mark on it is whole. */
const HEAD = 10;
const FOOT = 26;

/**
 * The ground under a chart: rules, labels that never collide, and one stop
 * that reads it by pointer, touch or arrow keys. A chart draws inside it.
 */
export function Plot({ label, labels, scale, format, read, at, onAt, layout = "points", tickSpacing = 0, customAxes, navigate, pick, height = 200, children, tip, cursor = !customAxes && layout === "points", className }: PlotProps) {
  const { frame, width: outer } = usePlotWidth();
  const count = labels.length;
  const last = Math.max(0, count - 1);
  const left = customAxes ? 0 : Math.ceil(Math.max(...scale.ticks.map((tick) => format(tick).length)) * 6.4) + 10;
  const frameHeight = customAxes ? height + HEAD * 2 : HEAD + height + FOOT;
  const width = Math.max(1, outer - left);
  const columns = layout === "columns";
  const step = columns ? width / Math.max(1, count) : width / Math.max(1, last);
  const x = (index: number) => (columns ? (index + 0.5) * step : count > 1 ? index * step : width / 2);
  const y = (value: number) => place(value, scale, height);
  const longest = Math.max(1, ...labels.map((text) => text.length)) * 6.4 + 14;
  const shown = customAxes ? [] : tickIndices(count, width, Math.max(longest, tickSpacing));
  const active = at !== null && at < count ? at : null;

  const point = (event: PointerEvent<HTMLDivElement>) => {
    if (!count) return;
    const box = event.currentTarget.getBoundingClientRect();
    const inside = event.clientX - box.left;
    if (pick) return onAt(pick(inside, event.clientY - box.top, { width, height, x, y, step, at: active }));
    const index = customAxes ? customAxes(inside, event.clientY - box.top, width, height) : columns ? Math.floor(inside / step) : Math.round(inside / step);
    onAt(Math.max(0, Math.min(last, index)));
  };
  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = customAxes && event.key === "ArrowDown" ? "ArrowRight" : customAxes && event.key === "ArrowUp" ? "ArrowLeft" : event.key;
    const next = navigate?.(event.key, active) ?? lineKey(direction, active ?? (direction === "ArrowRight" ? -1 : count), last);
    if (next === undefined || (next === null && active === null)) return;
    event.preventDefault();
    event.stopPropagation();
    onAt(next);
  };

  return (
    <div ref={frame} className={cn("relative min-w-0", className)} style={{ height: frameHeight }}>
      {outer > 0 ? (
        <>
          <svg aria-hidden width={outer} height={frameHeight} className="block overflow-visible">
            {!customAxes && scale.ticks.map((tick) => {
              const line = HEAD + Math.round(y(tick)) + 0.5;
              return (
                <g key={tick}>
                  <line x1={left} x2={outer} y1={line} y2={line} stroke={tick === 0 || tick === scale.low ? "var(--border)" : "var(--chart-rule)"} />
                  <text x={left - 10} y={line} textAnchor="end" dominantBaseline="central" className="chart-label">
                    {format(tick)}
                  </text>
                </g>
              );
            })}
            {shown.map((index) => {
              const edge = !columns && count > 1 ? (index === 0 ? "start" : index === last ? "end" : "middle") : "middle";
              return (
                <text key={index} x={left + x(index)} y={HEAD + height + 18} textAnchor={edge} className="chart-label" data-active={index === active || undefined}>
                  {labels[index]}
                </text>
              );
            })}
            <g transform={`translate(${left} ${HEAD})`}>
              {cursor && active !== null ? <line x1={x(active)} x2={x(active)} y2={height} stroke="var(--input)" /> : null}
              {children({ width, height, x, y, step, at: active })}
            </g>
          </svg>
          <div
            role="slider"
            tabIndex={count ? 0 : -1}
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={last}
            aria-valuenow={active ?? last}
            aria-valuetext={count ? read(active ?? last) : undefined}
            className="chart-reader absolute touch-pan-y rounded-lg"
            style={{ left, right: 0, top: HEAD, height }}
            onPointerDown={point}
            onPointerMove={point}
            onPointerLeave={(event) => event.pointerType !== "touch" && onAt(null)}
            onBlur={() => onAt(null)}
            onKeyDown={key}
          />
          {tip && active !== null ? (
            <div aria-hidden className="chart-tip" style={x(active) > width / 2 ? { right: width - x(active) + 12 } : { left: left + x(active) + 12 }}>
              {tip(active)}
            </div>
          ) : null}
        </>
      ) : count ? (
        <div className="sr-only" role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={last}
          aria-valuenow={active ?? last} aria-valuetext={read(active ?? last)} />
      ) : null}
    </div>
  );
}

/** One line of the dark card: mark, word, value. */
export function TipRow({ color, label, value }: { color?: string; label: string; value: string }) {
  return (
    <p className="flex items-center gap-2">
      {color ? (
        <svg aria-hidden viewBox="0 0 8 8" className="size-2 shrink-0">
          <circle cx={4} cy={4} r={4} fill={color} />
        </svg>
      ) : null}
      <span className="chart-tip-label min-w-0 flex-1 truncate">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </p>
  );
}
