import { useState, type ReactNode } from "react";
import { num, signed } from "@/house/format";
import { words } from "@/house/locale";
import { candleScale, type Candle } from "./candle-chart-model";
import { ChartCard, ChartKey } from "./chart-card";
import { chartColor } from "./chart-math";
import { Plot } from "./plot";

export interface CandleChartProps {
  title: string;
  note?: ReactNode;
  points: readonly Candle[];
  format: (value: number) => string;
  formatAxis?: (value: number) => string;
  marketTones?: boolean;
  height?: number;
  renderPrice?: (value: number) => ReactNode;
}

export function CandleChart({ title, note, points, format, formatAxis = format, marketTones, height = 240, renderPrice }: CandleChartProps) {
  const { candle: text, missing } = words.work.charts;
  const [at, setAt] = useState<number | null>(null);
  const current = points[at ?? points.length - 1];
  const { scale, volumeHeight } = candleScale(points);
  const fields = ["open", "high", "low", "close", "volume"] as const;
  const show = (p: Candle, k: (typeof fields)[number]) => (k === "volume" ? num(p[k]) : format(p[k]));
  const up = marketTones ? "var(--success)" : chartColor(0);
  const down = marketTones ? "var(--danger)" : "var(--ink)";
  return (
    <ChartCard
      title={title}
      note={note}
      figure={current ? (renderPrice ?? format)(current.close) : missing}
      caption={
        current &&
        `${text.close} · ${current.label}${current.open ? ` · ${signed(((current.close - current.open) / Math.abs(current.open)) * 100, "%")}` : ""}`
      }
      legend={
        current && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ChartKey
              items={[
                { label: text.up, color: up },
                { label: text.down, color: down },
              ]}
            />
            <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums">
              {fields
                .filter((k) => k !== "close")
                .map((k) => (
                  <div key={k} className="flex gap-1">
                    <dt className="text-ink-secondary">{text[k]}</dt>
                    <dd>{show(current, k)}</dd>
                  </div>
                ))}
            </dl>
          </div>
        )
      }
    >
      <Plot
        label={title}
        labels={points.map(({ label }) => label.length > 8 ? `${label.slice(0, 6)}…` : label)}
        scale={scale}
        format={formatAxis}
        height={height}
        layout="columns"
        at={at}
        onAt={setAt}
        read={(i) => [points[i].label, ...fields.map((k) => `${text[k]}: ${show(points[i], k)}`)].join(", ")}
      >
        {({ x, y, step, height, at: active }) => {
          const width = Math.min(20, step * 0.65);
          return (
            <g className="chart-wipe">
              {points.map((p, i) => {
                const color = p.close >= p.open ? up : down;
                const top = y(Math.max(p.open, p.close));
                const volume = volumeHeight(p.volume, height);
                return (
                  <g key={i} fill={color} opacity={active === null || active === i ? 1 : 0.4}>
                    <line x1={x(i)} x2={x(i)} y1={y(p.high)} y2={y(p.low)} stroke={color} />
                    <rect x={x(i) - width / 2} width={width} y={top} height={Math.max(1.5, Math.abs(y(p.open) - y(p.close)))} rx={1} />
                    <rect
                      x={x(i) - width / 2}
                      width={width}
                      y={height - volume}
                      height={volume}
                      opacity={active === i ? 1 : 0.3}
                      rx={1}
                    />
                  </g>
                );
              })}
            </g>
          );
        }}
      </Plot>
    </ChartCard>
  );
}
