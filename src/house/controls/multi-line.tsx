import { useId, useMemo, useState, type PointerEvent } from "react";

import { num } from "@/house/format";
import { ChartWash } from "@/house/charts/chart-fill";
import { GlyphButton } from "./glyph-button";
import { ArrowDownRight, ArrowUpRight, ClockHistory } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";

import { gutter, lineChange, lineColor, lineKey, makePlot, toggleLine, usePlotWidth, type LineSeries } from "./line-plot";
import "@/styles/multi-line.css";

export type { LineSeries } from "./line-plot";

interface MultiLineProps {
  renderFigure?: (value: number) => React.ReactNode;
  compactCompare?: boolean;
  endLabels?: boolean;
  titleMark?: React.ReactNode;
  seriesColors?: Readonly<Record<string, string>>;
  dashedSeries?: string;
  guides?: readonly { index: number; label: string }[];
  summary?: string;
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

function LineDrawing({ plot, height, width, at, reading, format, guides, dashedSeries, endLabels }: {
  endLabels?: boolean;
  dashedSeries?: string;
  guides?: MultiLineProps["guides"];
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
  const ends = endLabels ? traces.flatMap(({id,label,values,color}) => {
    const value = values.at(-1);
    return value !== undefined && Number.isFinite(value) ? [{id,label,color,top:y(value)}] : [];
  }).sort((a,b)=>a.top-b.top) : [];
  let baseline = -9;
  ends.forEach((item, index) => {
    baseline = Math.min(height - 8 - (ends.length-index-1)*16, Math.max(item.top, baseline + 16));
    item.top = baseline;
  });
  return (
    <svg aria-hidden className="block overflow-visible" width="100%" height={height}>
      <defs>
        <ChartWash id={gradient} color="var(--chart-1)" />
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
      {guides?.map(({ index, label }) => (
        <g key={index}>
          <line x1={x(index)} x2={x(index)} y2={height} stroke="var(--ink-tertiary)" strokeDasharray="3 3" />
          {width > 480 && <text x={Math.max(gutter + 66, Math.min(width - 66, x(index)))} y={-6} textAnchor="middle" className="text-xs" fill="var(--ink-secondary)">{label}</text>}
        </g>
      ))}
      {lead?.path && <path d={`${lead.path} L${width},${height} H${gutter} Z`} fill={`url(#${gradient})`} />}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {traces.map(({ id, earlier, order, color }) => earlier && (
          <path key={id} d={earlier} stroke={order ? "var(--line-previous)" : color} opacity={order ? 0.55 : 0.4} />
        ))}
        {traces.slice().reverse().map(({ id, path, order, color }) => (
          <path key={id} d={path} strokeDasharray={id === dashedSeries ? "4 3" : undefined} strokeWidth={1.5} stroke={color} opacity={order && reading ? 0.75 : 1} />
        ))}
      </g>
      {ends.map(({id,label,top,color}) => (
        <text key={id} x={width + 7} y={top} dominantBaseline="central" fill={color} className="text-xs font-medium">{label}</text>
      ))}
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
  title, description, series, labels, height = 200, format = num, renderFigure, compactCompare,
  compare, onCompareChange, hidden, onHiddenChange, className, guides, summary, dashedSeries, endLabels, titleMark, seriesColors,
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
  const plot = useMemo(() => {
    const result = makePlot(series, omitted, comparing, width, height, last);
    if (seriesColors) for (const line of result.traces) line.color = seriesColors[line.id] ?? line.color;
    return result;
  }, [series, omitted, comparing, width, height, last, seriesColors]);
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
    <div className={cn("multi-line w-full max-w-2xl rounded-(--r-card) bg-card p-4 text-body text-ink", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        {titleMark}
        {(title || description) && (
          <div className={cn("min-w-0 space-y-0.5",titleMark && "flex-1")}>
            {title && <p className="line-title truncate text-heading font-medium">{title}</p>}
            {description && <p className="truncate text-ink-secondary">{description}</p>}
          </div>
        )}
        {series.some((line) => line.previous?.length) && (compactCompare ? (
          <GlyphButton label={text.previous} aria-pressed={comparing} className="line-compare-compact aria-pressed:bg-fill"
            onClick={() => {
              if (compare === undefined) setLocalCompare(!comparing);
              onCompareChange?.(!comparing);
            }}>
            <ClockHistory className="size-4" aria-hidden />
          </GlyphButton>
        ) : (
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
        ))}
      </div>
      <div className="my-4">
        <p className="line-reading truncate font-medium tabular-nums">{renderFigure ? renderFigure(value) : format(value)}</p>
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
      {summary && <p className="mb-3 text-ink-secondary">{summary}</p>}
      {guides && width <= 480 && <p className="mb-2 text-xs text-ink-secondary">{guides.map(item => item.label).join(" · ")}</p>}
      <div ref={frame} className={cn("relative", guides && width > 480 && "mt-8",endLabels && "mr-10")} style={{ height }}>
        <LineDrawing plot={plot} height={height} width={width} at={at} reading={reading} format={format} guides={guides} dashedSeries={dashedSeries} endLabels={endLabels} />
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
      <div className={cn("relative mt-2 h-4 text-xs text-ink-tertiary tabular-nums",endLabels && "mr-10")} style={{ marginLeft: gutter }}>
        <span>{labels[0]}</span>
        {last > 1 && <span className="absolute -translate-x-1/2" style={{ left: `${100 * Math.floor(last / 2) / last}%` }}>{labels[Math.floor(last / 2)]}</span>}
        <span className="absolute right-0">{labels[last]}</span>
      </div>
      <div role="group" aria-label={text.series} className="mt-4 flex flex-wrap gap-1">
        {series.map((line, order) => {
          const on = !omitted.includes(line.id);
          const color = seriesColors?.[line.id] ?? lineColor(order);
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
                {on && dashedSeries === line.id ? <path d="M0 5H10" stroke={color} strokeWidth={2} strokeDasharray="3 2" /> :
                <circle cx="5" cy="5" r={on ? 5 : 4.5} fill={on ? color : "none"} stroke={on ? "none" : color} />}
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
