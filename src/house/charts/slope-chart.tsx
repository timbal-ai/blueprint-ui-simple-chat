import { useState } from "react";
import { words } from "@/house/locale";
import { ChartCard, ChartKey } from "./chart-card";
import { chartColor, chartScale } from "./chart-math";
import { PlotLabel, type ComparisonProps } from "./comparison-plot";
import { byGap, type ComparisonPair } from "./gap-chart-model";
import { Plot } from "./plot";
import { slopeLayout } from "./slope-chart-model";

export interface SlopeChartProps extends ComparisonProps {
  rows: readonly ComparisonPair[];
  before: string;
  after: string;
}

/** Leaders move labels without moving endpoints, even for ties. */
export function SlopeChart({ rows, before, after, format, formatAxis = format, ...card }: SlopeChartProps) {
  const [at, setAt] = useState<number | null>(null);
  const { lines, height, inset, nearest } = slopeLayout(byGap(rows));
  const row = lines[at ?? 0] ?? lines[0];
  return (
    <ChartCard {...card} figure={row ? format(row.after) : words.work.charts.missing} caption={row?.label}
      legend={row && <ChartKey items={[
        { label: before, color: chartColor(0), mark: "ring", value: format(row.before) },
        { label: after, color: chartColor(0), value: format(row.after) },
      ]} />}>
      {row && <Plot label={card.title} labels={lines.map((line) => line.label)} scale={chartScale([])} format={formatAxis} height={height}
        customAxes={nearest} at={at} onAt={setAt}
        read={(index) => {
          const line = lines[index]!;
          return `${line.label}, ${before}: ${format(line.before)}, ${after}: ${format(line.after)}`;
        }}>
        {({ width, at: active }) => {
          const { a, b } = inset(width);
          return (
            <>
              <PlotLabel x={0} y={8} width={width / 2 - 4}>{before}</PlotLabel>
              <PlotLabel x={width / 2 + 4} y={8} width={width / 2 - 4} className="text-right">{after}</PlotLabel>
              {[a, b].map((x) => <line key={x} x1={x} x2={x} y1={28} y2={height} stroke="var(--border)" />)}
              {[...lines].sort((x, y) => Number(x === row) - Number(y === row)).map((line) => {
                const selected = line === row;
                const color = chartColor(selected ? 0 : 2);
                const name = selected ? "font-medium text-ink" : "text-ink-secondary";
                return (
                  <g key={lines.indexOf(line)} className="chart-fade" opacity={active === null || selected ? 1 : 0.4}>
                    <PlotLabel x={0} y={line.left} width={a - 14} className={`text-right ${name}`}>{formatAxis(line.before)}</PlotLabel>
                    <PlotLabel x={b + 14} y={line.right} width={width - b - 14} className={name}>{formatAxis(line.after)} · {line.label}</PlotLabel>
                    <g className="chart-wipe" stroke={color}>
                      {line.start !== line.left && <line x1={a - 11} y1={line.left} x2={a} y2={line.start} />}
                      {line.end !== line.right && <line x1={b + 11} y1={line.right} x2={b} y2={line.end} />}
                      <line x1={a} y1={line.start} x2={b} y2={line.end} strokeWidth={selected ? 2.5 : 1.5} />
                      <circle cx={a} cy={line.start} r={4} fill="var(--card)" strokeWidth={2} />
                      <circle cx={b} cy={line.end} r={4} fill={color} />
                    </g>
                  </g>
                );
              })}
            </>
          );
        }}
      </Plot>}
    </ChartCard>
  );
}
