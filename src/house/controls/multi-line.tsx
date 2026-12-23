import { useId, useMemo, useState, type PointerEvent } from "react";

import { num } from "@/house/format";
import { ArrowDownRight, ArrowUpRight, ClockHistory } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";

import { gutter, lineChange, lineColor, lineKey, makePlot, toggleLine, usePlotWidth, type LineSeries } from "./line-plot";
import "@/styles/multi-line.css";

export type { LineSeries } from "./line-plot";

interface MultiLineProps {
  title?: string;
  description?: string;
  series: LineSeries[];
  labels: string[];
  height?: number;
  format?: (n: number) => string;
  hidden?: string[];
  onHiddenChange?: (next: string[]) => void;
  compare?: boolean;
  onCompareChange?: (next: boolean) => void;
  className?: string;
}

type Plot = ReturnType<typeof makePlot>;

function LineDrawing({ plot, height, width, at, reading, format }: {
  plot: Plot;
  height: number;
  width: number;
  at: number;
  reading: boolean;
  format: (n: number) => string;
}) {
  const gradient = useId();
  const { x, y, ticks, traces } = plot;
  const lead = traces.find((trace) => trace.order === 0);
  const cursor = Math.round(x(at)) + 0.5;
  return (
    <svg aria-hidden className="block overflow-visible" width="100%" height={height}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--chart-1)" stopOpacity={0.32} />
          <stop offset="1" stopColor="var(--chart-1)" stopOpacity={0} />
        </linearGradient>
      </defs>
      {ticks.map((tick) => {
        const guide = Math.round(y(tick)) + 0.5;
        return (
          <g key={tick}>
            <line x1={gutter} x2={width} y1={guide} y2={guide} stroke="var(--line-grid)" />
            <text x={gutter - 8} y={guide} textAnchor="end" dominantBaseline="central" fill="var(--ink-tertiary)" className="text-xs tabular-nums">{format(tick)}</text>
          </g>
        );
      })}
      <line x1={gutter} x2={width} y1={height - 0.5} y2={height - 0.5} stroke="var(--border)" />
      {lead?.path && <path d={`${lead.path} L${width},${height} H${gutter} Z`} fill={`url(#${gradient})`} />}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {traces.map(({ id, earlier, order, color }) => earlier && (
          <path key={id} d={earlier} stroke={order ? "var(--line-previous)" : color} opacity={order ? 0.55 : 0.4} />
        ))}
        {traces.slice().reverse().map(({ id, path, order, color }) => (
          <path key={id} d={path} strokeWidth={1.5} stroke={color} opacity={order && reading ? 0.75 : 1} />
        ))}
      </g>
      {reading && <line x1={cursor} x2={cursor} y2={height} stroke="var(--input)" />}
      {traces.map(({ id, color, order, values }) => {
        if ((!reading && order) || !Number.isFinite(values[at])) return null;
        const primary = !order && reading;
        return (
          <circle
            key={id}
            cx={x(at)}
            cy={y(values[at])}
            r={order ? 3 : primary ? 4.5 : 3.5}
            stroke={primary ? "var(--card)" : color}
            strokeWidth={primary ? 2 : 1.5}
            fill={primary ? color : "var(--card)"}
          />
        );
      })}
    </svg>
  );
}

export function MultiLine({
  title, description, series, labels, height = 200, format = num,
  compare, onCompareChange, hidden, onHiddenChange, className,
}: MultiLineProps) {
  const text = words.figureControls;
  const [localHidden, setLocalHidden] = useState<string[]>([]);
  const [localCompare, setLocalCompare] = useState(false);
  const [cursor, setCursor] = useState<number | null>(null);
  const { frame, width } = usePlotWidth();
  const omitted = hidden ?? localHidden;
  const comparing = compare ?? localCompare;
  const last = Math.max(0, labels.length - 1);
  const at = Math.min(cursor ?? last, last);
  const reading = cursor !== null && labels.length > 0;
  const plot = useMemo(() => makePlot(series, omitted, comparing, width, height, last), [series, omitted, comparing, width, height, last]);
  const value = series[0]?.values[at] ?? 0;
  const change = lineChange(value, series[0]?.previous?.[at]);
  const Arrow = change?.up ? ArrowUpRight : ArrowDownRight;
  const position = plot.x(at);
  const readings = plot.traces.map((line) => ({
    ...line,
    figure: format(line.values[at] ?? 0),
    delta: comparing && lineChange(line.values[at], line.previous?.[at]),
  }));

  function readPoint(event: PointerEvent) {
    if (!frame.current || !labels.length) return;
    const left = frame.current.getBoundingClientRect().left + gutter;
    const point = Math.round((event.clientX - left) / Math.max(1, width - gutter) * last);
    setCursor(Math.max(0, Math.min(point, last)));
  }

  return (
    <div className={cn("multi-line w-full max-w-2xl rounded-2xl bg-card p-5 text-body text-ink", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        {(title || description) && (
          <div className="min-w-0 space-y-0.5">
            {title && <p className="line-title truncate text-heading font-medium">{title}</p>}
            {description && <p className="truncate text-ink-secondary">{description}</p>}
          </div>
        )}
        {series.some((line) => line.previous?.length) && (
          <button
            type="button"
            className="line-compare flex h-8 items-center gap-1.5 rounded-full px-3 font-medium text-ink-secondary"
            aria-pressed={comparing}
            onClick={() => {
              if (compare === undefined) setLocalCompare(!comparing);
              onCompareChange?.(!comparing);
            }}
          >
            <ClockHistory className="size-4" strokeWidth={1.2} aria-hidden />{text.previous}
          </button>
        )}
      </div>
      <div className="my-4">
        <p className="line-reading truncate font-medium tabular-nums">{format(value)}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-ink-secondary">
          {change && (
            <span className="flex shrink-0 items-center gap-0.5 font-medium tabular-nums" data-rising={change.up}>
              <Arrow className="size-4" strokeWidth={1.2} aria-hidden />
              <span className="sr-only">{change.up ? text.up : text.down}</span>{change.text}
            </span>
          )}
          <span className="truncate">{change ? <>{series[0].label} · {reading ? labels[at] : text.comparison}</> : reading ? labels[at] : series[0]?.label}</span>
        </p>
      </div>
      <div ref={frame} className="relative" style={{ height }}>
        <LineDrawing plot={plot} height={height} width={width} at={at} reading={reading} format={format} />
        <div
          role="slider"
          tabIndex={labels.length ? 0 : -1}
          aria-label={text.read(title ?? text.chart)}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={at}
          aria-valuetext={labels.length ? `${labels[at]}: ${readings.map(({ label, figure }) => `${label} ${figure}`).join(", ")}` : undefined}
          className="absolute -inset-1 touch-pan-y rounded-xl"
          onPointerDown={readPoint}
          onPointerMove={readPoint}
          onPointerLeave={() => setCursor(null)}
          onPointerCancel={() => setCursor(null)}
          onBlur={() => setCursor(null)}
          onKeyDown={(event) => {
            const next = lineKey(event.key, at, last);
            if (next === undefined) return;
            // Escape also belongs to the mobile sheet containing the chart.
            if (next !== null) event.preventDefault();
            setCursor(next);
          }}
        />
        {reading && (
          <div
            aria-hidden
            className="line-tip"
            style={position > width / 2 ? { right: width - position + 12 } : { left: position + 12 }}
          >
            <p className="mb-1.5 truncate text-xs">{labels[at]}</p>
            <ul className="space-y-1">
              {readings.map(({ id, label, figure, color, delta }) => (
                <li key={id} className="flex items-center gap-2">
                  <svg aria-hidden className="size-2 shrink-0" viewBox="0 0 8 8"><circle cx="4" cy="4" r="4" fill={color} /></svg>
                  <span className="flex-1 truncate">{label}</span>
                  <span className="font-medium tabular-nums">{figure}</span>
                  {delta && <span className="w-11 text-right text-xs leading-normal tabular-nums" data-rising={delta.up}>{delta.text}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="relative mt-2 h-4 text-xs text-ink-tertiary tabular-nums" style={{ marginLeft: gutter }}>
        <span>{labels[0]}</span>
        {last > 1 && <span className="absolute -translate-x-1/2" style={{ left: `${100 * Math.floor(last / 2) / last}%` }}>{labels[Math.floor(last / 2)]}</span>}
        <span className="absolute right-0">{labels[last]}</span>
      </div>
      <div role="group" aria-label={text.series} className="mt-4 flex flex-wrap gap-1">
        {series.map((line, order) => {
          const on = !omitted.includes(line.id);
          return (
            <button
              key={line.id}
              type="button"
              className="line-key flex h-7 max-w-full items-center gap-1.5 rounded-full pr-2.5 pl-2"
              aria-pressed={on}
              disabled={on && plot.traces.length === 1}
              onClick={() => {
                const next = toggleLine(series.map((entry) => entry.id), omitted, line.id);
                if (hidden === undefined) setLocalHidden(next);
                onHiddenChange?.(next);
              }}
            >
              <svg aria-hidden className="size-2.5 shrink-0" viewBox="0 0 10 10">
                <circle cx="5" cy="5" r={on ? 5 : 4.5} fill={on ? lineColor(order) : "none"} stroke={on ? "none" : lineColor(order)} />
              </svg>
              <span className="truncate">{line.label}</span>
              <span className="line-key-value tabular-nums">{format(line.values[at] ?? 0)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
