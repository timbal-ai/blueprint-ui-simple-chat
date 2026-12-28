import { useId, useState } from "react";

import { hasValue } from "@/house/figures/trend-math";
import { words } from "@/house/locale";
import { ChartCard, ChartKey } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor, chartScale } from "./chart-math";
import { ComparisonPlot, type ComparisonProps } from "./comparison-plot";
import { rankedRows, type RankRow } from "./rank-chart-model";

export interface RankChartProps extends ComparisonProps {
  rows: readonly RankRow[];
  target?: number;
  /** `limit` when less is better (waste, delays): what goes over it stands out. */
  aim?: "reach" | "limit";
  shape?: "bars" | "dots";
}

export function RankChart({ rows, target, aim = "reach", shape = "dots", format, formatAxis = format, ...card }: RankChartProps) {
  const wash = useId();
  const [at, setAt] = useState<number | null>(null);
  const data = rankedRows(rows);
  const row = data[at ?? 0] ?? data[0];
  const text = words.work.charts;
  const scale = chartScale([...data.map((item) => item.value), target ?? null], { steps: 5 });
  const dots = shape === "dots";
  const { compare } = text;
  const limit = aim === "limit";
  const goal = hasValue(target) ? `${limit ? compare.limit : compare.target}: ${format(target)}` : undefined;
  const stands = (value: number) => hasValue(target) && (limit ? value > target : value >= target);
  return (
    <ChartCard {...card} figure={row ? format(row.value) : text.missing} caption={row?.label}
      legend={row && goal && <ChartKey items={[
        // Only what is drawn: a key for a mark nobody has says something false.
        ...(data.some((item) => stands(item.value)) ? [{ label: limit ? compare.over : compare.met, color: chartColor(0) }] : []),
        ...(data.some((item) => !stands(item.value)) ? [{ label: limit ? compare.within : compare.below, color: chartColor(1), mark: dots ? "ring" as const : "dot" as const }] : []),
        { label: goal, color: chartColor(1), mark: "dash" },
      ]} />}>
      {row && <ComparisonPlot ranked label={card.title} labels={data.map((item) => item.label)} values={data.map((item) => formatAxis(item.value))}
        scale={scale} format={formatAxis} at={at} onAt={setAt}
        read={(index) => [`${data[index]!.label}: ${format(data[index]!.value)}`, goal].filter(Boolean).join(", ")}
        guide={({ x }, height) => hasValue(target) && <line x1={x(target)} x2={x(target)} y2={height} stroke={chartColor(1)} strokeDasharray="3 3" />}>
        {({ x }, index) => {
          const value = data[index]!.value;
          const below = hasValue(target) && !stands(value);
          const color = chartColor(below || (!goal && index !== (at ?? 0)) ? 1 : 0);
          const from = x(0);
          const to = x(value);
          return (
            <g className="chart-widen" style={{ transformOrigin: value < 0 ? "right" : "left" }}>
              <defs><ChartWash across id={`${wash}-${index}`} color={color} from={value < 0 ? 1 : 0.5} to={value < 0 ? 0.5 : 1} /></defs>
              <rect x={Math.min(from, to)} y={dots ? -1 : -7} height={dots ? 2 : 14} width={Math.abs(to - from)} rx={3} fill={dots ? chartColor(3) : `url(#${wash}-${index})`} />
              {dots && <circle cx={to} r={4.5} stroke={color} strokeWidth={1.5} fill={below ? "var(--card)" : color} />}
            </g>
          );
        }}
      </ComparisonPlot>}
    </ChartCard>
  );
}
