import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { changeOf, hasValue, monotonePath, nearestIndex, niceScale, runsOf, tickIndices, type TrendValue } from "@/house/figures/trend-math";
import { ArrowDownRight, ArrowUpRight } from "@/house/icons";
import { words } from "@/house/locale";

export interface TrendSeries {
  /** The period in the legend's words, e.g. "Dec 1 – Dec 31, 2026". */
  label: string;
  /** One value per point, oldest first; `null` where there is none yet, which the line skips instead of falling to zero. */
  values: TrendValue[];
  /** One date per point, as the reading writes it, e.g. "Nov 27, 2026". */
  dates: string[];
}

export interface TrendChartProps {
  /** The series' name, at the top of the reading, e.g. "Sessions". */
  name: string;
  current: TrendSeries;
  /** The same points one period earlier: a dotted line on the same scale. Leave it out where there is none. */
  comparison?: TrendSeries | null;
  /** One short date per point of `current`, written under the plot, e.g. "Nov 21". */
  ticks: string[];
  /** A value in the reading. */
  format: (value: number) => string;
  /** A value on the scale (default `format`). */
  formatAxis?: (value: number) => string;
  /** A share with no sign, e.g. 0.98 as "98 %". */
  formatPercent: (ratio: number) => string;
  /** After the change in the reading (default the locale's "on the comparison"). */
  comparisonLabel?: string;
  /** Whether a rise is good news (default true): it picks the change's colour. */
  higherIsBetter?: boolean;
  /** The plot's height at 620 px of width; it keeps its proportion when narrower. */
  height?: number;
  /** The reading of a point with no value (default the locale's "No data"). */
  missingLabel?: string;
}

/** From the top of the svg to the top rule: room for the top label. */
const TOP = 8;
/** From the bottom rule to the middle of the dates, and from there to the svg's foot. */
const DATES = 21;
const FOOT = 8;
/** The plot starts at least this far in; the scale's labels end this far before it. */
const GUTTER = 48;
const LABEL_GAP = 22;
const RIGHT = 4;
const DOT = 5;
/** From the hairline to the reading's edge. */
const TIP_GAP = 23;
const TIP_WIDTH = 196;

/**
 * A series over time, read as the reference reads one: quiet rules with the scale
 * at the left, the dates under the plot, the current period as a solid line
 * in the accent and the earlier one dotted in its lighter tint, and a
 * legend under them. Under the pointer (or the arrow keys) a hairline marks the
 * point, a dot sits on each line and a dark card gives the date, the value
 * and, where there is an earlier period, the change against it. A point with
 * no value is a gap in its line and reads `missingLabel`, never a zero.
 */
export function TrendChart({
  name,
  current,
  comparison,
  ticks,
  format,
  formatAxis = format,
  formatPercent,
  comparisonLabel = words.trend.comparison,
  higherIsBetter = true,
  height = 193,
  missingLabel = words.trend.missing,
}: TrendChartProps) {
  const id = useId();
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [pointerY, setPointerY] = useState<number | null>(null);
  const [headroom, setHeadroom] = useState(0);

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const measure = () => {
      setWidth(node.clientWidth);
      setHeadroom(node.offsetTop);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const count = current.values.length;
  const earlier = comparison && comparison.values.length ? comparison.values.slice(0, Math.max(count, 1)) : null;
  const known = [...current.values, ...(earlier ?? [])].filter(hasValue);
  const scale = niceScale(Math.max(0, ...known), 3, known.every(Number.isInteger));
  // The scale's longest label decides how far in the plot starts (about 6 px a character at 11 px).
  const labelWidth = Math.max(...scale.ticks.map((tick) => formatAxis(tick).length)) * 6.2;
  const left = Math.max(GUTTER, Math.ceil(labelWidth + LABEL_GAP + 2));
  const plotWidth = Math.max(1, width - left - RIGHT);
  const plotHeight = width > 0 ? Math.round(Math.max(120, Math.min(height, (width / 572) * height))) : height;
  const x = (index: number) => left + (count < 2 ? plotWidth / 2 : (index / (count - 1)) * plotWidth);
  const y = (value: number) => TOP + plotHeight - (value / (scale.top || 1)) * plotHeight;
  const svgHeight = TOP + plotHeight + DATES + FOOT;
  const shown = tickIndices(count, plotWidth);

  const read = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setActive(nearestIndex(event.clientX - box.left, left, plotWidth, count));
    setPointerY(event.clientY - box.top);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActive(event.key === "Home" ? 0 : count - 1);
      setPointerY(null);
      return;
    }
    if (!step) return;
    event.preventDefault();
    setPointerY(null);
    setActive((at) => Math.min(count - 1, Math.max(0, at === null ? (step > 0 ? 0 : count - 1) : at + step)));
  };

  const at = active !== null && active < count ? active : null;
  const now = at !== null ? current.values[at] : undefined;
  const then = at !== null && earlier ? earlier[at] : undefined;
  const ratio = at !== null && earlier ? changeOf(now, then) : null;
  const good = ratio !== null && ratio !== 0 && ratio > 0 === higherIsBetter;
  const tipHeight = earlier ? 150 : 76;
  const onRight = at !== null && x(at) + TIP_GAP + TIP_WIDTH <= width;
  const onLeft = at !== null && x(at) - TIP_GAP - TIP_WIDTH >= 0;
  // On a narrow chart a point in the middle has room on neither side: the reading rises over the header instead of hiding the lines.
  const tipLeft =
    at === null ? 0 : onRight ? x(at) + TIP_GAP : onLeft ? x(at) - TIP_GAP - TIP_WIDTH : Math.min(Math.max(0, x(at) - TIP_WIDTH / 2), width - TIP_WIDTH);
  const tipTop =
    at !== null && !onRight && !onLeft
      ? -Math.min(tipHeight + 6, Math.max(0, headroom - 4))
      : Math.max(0, Math.min(pointerY === null ? TOP + plotHeight * 0.35 : pointerY - 12, svgHeight - tipHeight));

  return (
    <div data-slot="trend-chart">
      <div
        ref={frame}
        role="group"
        tabIndex={0}
        aria-label={`${name}: ${current.label}. ${words.trend.keys}`}
        aria-describedby={at !== null ? `${id}-tip` : undefined}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        className="relative rounded-sm outline-none focus-visible:shadow-(--shadow-focus)"
      >
        {width > 0 ? (
          <svg
            width={width}
            height={svgHeight}
            aria-hidden
            className="block touch-pan-y overflow-visible"
            onPointerMove={read}
            onPointerDown={read}
            onPointerLeave={(event) => event.pointerType !== "touch" && setActive(null)}
          >
            {scale.ticks.map((tick) => (
              <g key={tick}>
                <line x1={left} x2={width - RIGHT} y1={Math.round(y(tick)) + 0.5} y2={Math.round(y(tick)) + 0.5} stroke="var(--trend-rule)" strokeWidth={1} />
                <text x={left - LABEL_GAP} y={y(tick)} textAnchor="end" dominantBaseline="central">
                  {formatAxis(tick)}
                </text>
              </g>
            ))}
            {shown.map((index) => (
              <text key={index} x={x(index)} y={TOP + plotHeight + DATES} textAnchor={count < 2 ? "middle" : index === 0 ? "start" : index === count - 1 ? "end" : "middle"} dominantBaseline="central">
                {ticks[index]}
              </text>
            ))}
            {earlier ? <Line values={earlier} x={x} y={y} stroke="var(--trend-line-earlier)" dashed /> : null}
            <Line values={current.values} x={x} y={y} stroke="var(--trend-line)" />
            {at !== null ? (
              <g>
                <line x1={Math.round(x(at)) + 0.5} x2={Math.round(x(at)) + 0.5} y1={TOP} y2={TOP + plotHeight} stroke="var(--trend-cursor)" strokeWidth={1} />
                {hasValue(then) ? <circle cx={x(at)} cy={y(then)} r={DOT} fill="var(--trend-line-earlier)" /> : null}
                {hasValue(now) ? <circle cx={x(at)} cy={y(now)} r={DOT} fill="var(--trend-line)" /> : null}
              </g>
            ) : null}
          </svg>
        ) : (
          <div style={{ height: svgHeight }} />
        )}

        {at !== null ? (
          <div id={`${id}-tip`} role="status" data-slot="trend-tip" className="pointer-events-none absolute flex flex-col" style={{ left: tipLeft, top: tipTop }}>
            <span data-slot="trend-tip-title">{name}</span>
            <Reading date={current.dates[at]} value={hasValue(now) ? format(now) : missingLabel} />
            {earlier ? (
              <>
                {ratio !== null ? (
                  <span data-slot="trend-tip-change" data-good={good || undefined} data-bad={(!good && ratio !== 0) || undefined} className="flex items-center">
                    <b className="flex items-center">
                      {ratio !== 0 ? <span className="sr-only">{ratio > 0 ? `${words.trend.up} ` : `${words.trend.down} `}</span> : null}
                      {ratio > 0 ? <ArrowUpRight aria-hidden className="-mx-1.25 -my-px size-4.5" /> : ratio < 0 ? <ArrowDownRight aria-hidden className="-mx-1.25 -my-px size-4.5" /> : null}
                      <span className={ratio !== 0 ? "ml-1" : undefined}>{formatPercent(Math.abs(ratio))}</span>
                    </b>
                    {comparisonLabel}
                  </span>
                ) : (
                  <span aria-hidden className="h-8.5" />
                )}
                {at < earlier.length ? <Reading earlier date={comparison?.dates[at]} value={hasValue(then) ? format(then) : missingLabel} /> : null}
              </>
            ) : null}
          </div>
        ) : null}
      </div>

      <ul data-slot="trend-legend" className="flex flex-wrap items-center">
        <li className="flex items-center">
          <span aria-hidden data-slot="trend-swatch" />
          {current.label}
        </li>
        {earlier && comparison ? (
          <li className="flex items-center">
            <span aria-hidden data-slot="trend-swatch" data-series="earlier" />
            {comparison.label}
          </li>
        ) : null}
      </ul>
    </div>
  );
}

/** A series as one smooth line per run of values: it breaks at a point with none, and a lone value is a dot. */
function Line({ values, x, y, stroke, dashed }: { values: TrendValue[]; x: (index: number) => number; y: (value: number) => number; stroke: string; dashed?: boolean }) {
  return (
    <>
      {runsOf(values).map((run) =>
        run.length === 1 ? (
          <circle key={run[0]} cx={x(run[0]!)} cy={y(values[run[0]!] as number)} r={1.5} fill={stroke} />
        ) : (
          <path
            key={run[0]}
            d={monotonePath(run.map((index) => ({ x: x(index), y: y(values[index] as number) })))}
            fill="none"
            stroke={stroke}
            strokeWidth={2}
            strokeDasharray={dashed ? "2.5 2" : undefined}
            strokeLinejoin="round"
            strokeLinecap={dashed ? undefined : "round"}
          />
        ),
      )}
    </>
  );
}

function Reading({ earlier, date, value }: { earlier?: boolean; date?: string; value: string }) {
  return (
    <>
      <span data-slot="trend-tip-date" className="flex items-center">
        <span aria-hidden data-slot="trend-swatch" data-series={earlier ? "earlier" : undefined} />
        {date}
      </span>
      <span data-slot="trend-tip-value" className="self-start">
        {value}
      </span>
    </>
  );
}
