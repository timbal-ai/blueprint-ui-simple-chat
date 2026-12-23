import { useState, type ReactNode } from "react";
import { tickIndices } from "@/house/figures/trend-math";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { ChartCard, ChartKey, type ChartKeyItem } from "./chart-card";
import { chartColor, chartScale } from "./chart-math";
import { Plot, type PlotSpace } from "./plot";
import { closestPoint, leastSquares } from "./scatter-chart-model";

export interface ScatterChartProps {
  title: string;
  note?: ReactNode;
  points: readonly { label: string; x: number; y: number; size?: number }[];
  xLabel: string;
  yLabel: string;
  sizeLabel?: string;
  formatX: (value: number) => string;
  formatY: (value: number) => string;
  formatAxis?: (value: number) => string;
  formatSize?: (value: number) => string;
  trend?: boolean;
  /** Label of the point to ring and read at rest. */
  outlier?: string;
}

export function ScatterChart({
  title,
  note,
  points,
  xLabel,
  yLabel,
  sizeLabel,
  formatX,
  formatY,
  formatAxis = formatY,
  formatSize = num,
  trend,
  outlier,
}: ScatterChartProps) {
  const { scatter: text, missing } = words.work.charts;
  const [at, setAt] = useState<number | null>(null);
  const data = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).sort((a, b) => a.x - b.x);
  const named = data.findIndex((p) => p.label === outlier);
  const current = data[at ?? (named < 0 ? data.length - 1 : named)];
  const line = trend && leastSquares(data);
  const size = Math.max(0, ...data.map((p) => p.size ?? 0));
  const xs = chartScale(
    data.map((p) => p.x),
    { zero: false, steps: 5 },
  );
  const ends = line ? [data[0].x, data[data.length - 1].x].map((x) => ({ x, y: line.slope * x + line.intercept })) : [];
  const ys = [...data, ...ends].map((p) => p.y);
  const pad = size ? (Math.max(...ys) - Math.min(...ys) || 1) * 0.13 : 0;
  const scale = chartScale(ys.length ? [Math.min(...ys) - pad, Math.max(...ys) + pad] : [], { zero: false, steps: 4 });
  const inset = size ? 19 : 7;
  const x = (v: number, width: number) => inset + ((width - 2 * inset) * (v - xs.low)) / (xs.high - xs.low);
  const locate = ({ width, y }: PlotSpace) => data.map((p) => ({ x: x(p.x, width), y: y(p.y) }));
  const blue = chartColor(0);
  const key: ChartKeyItem[] = [{ label: yLabel, color: blue }];
  if (line)
    key.push({ label: text.trend, mark: "dash", color: chartColor(1), value: line.r === null ? undefined : `r = ${num(line.r, 2)}` });
  if (size) key.push({ label: sizeLabel ? `${text.size}: ${sizeLabel}` : text.size, mark: "ring", color: blue });
  const describe = (p: typeof current) =>
    [
      p.label === outlier && text.outlier,
      p.label,
      `${xLabel}: ${formatX(p.x)}`,
      p.size !== undefined && `${sizeLabel ?? text.size}: ${formatSize(p.size)}`,
    ]
      .filter(Boolean)
      .join(" · ");
  return (
    <ChartCard
      title={title}
      note={note}
      figure={current ? formatY(current.y) : missing}
      caption={current && describe(current)}
      legend={<ChartKey items={key} />}
    >
      <Plot
        label={title}
        labels={data.map(() => "")}
        scale={scale}
        format={formatAxis}
        at={at}
        onAt={setAt}
        cursor={false}
        pick={(px, py, space) => closestPoint(locate(space), px, py)}
        read={(i) => `${describe(data[i])}, ${yLabel}: ${formatY(data[i].y)}`}
      >
        {(space) => {
          const { width, y, at: active } = space;
          const slot = Math.max(...xs.ticks.map((t) => formatX(t).length)) * 7 + 18;
          return (
            <>
              {tickIndices(xs.ticks.length, width, slot).map((i) => (
                <text
                  key={i}
                  className="chart-label"
                  x={x(xs.ticks[i], width)}
                  y={space.height + 18}
                  textAnchor={!i ? "start" : i === xs.ticks.length - 1 ? "end" : "middle"}
                >
                  {formatX(xs.ticks[i])}
                </text>
              ))}
              <g className="chart-wipe">
                {ends.length > 0 && (
                  <line
                    x1={x(ends[0].x, width)}
                    y1={y(ends[0].y)}
                    x2={x(ends[1].x, width)}
                    y2={y(ends[1].y)}
                    stroke={chartColor(1)}
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                )}
                {locate(space).map(({ x: cx, y: cy }, i) => {
                  const radius = size ? Math.max(3, 17 * Math.sqrt(Math.max(0, data[i].size ?? 0) / size)) : 4.5;
                  return (
                    <g key={i} opacity={active === null || active === i ? 1 : 0.4}>
                      {i === named && <circle cx={cx} cy={cy} r={radius + 4} stroke={blue} fill="none" strokeWidth={2} />}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={radius}
                        fill={blue}
                        fillOpacity={size && active !== i ? 0.23 : 1}
                        stroke={size ? blue : "var(--card)"}
                        strokeWidth={1.5}
                      />
                    </g>
                  );
                })}
              </g>
            </>
          );
        }}
      </Plot>
    </ChartCard>
  );
}
