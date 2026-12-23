import { useState } from "react";
import { words } from "@/house/locale";
import { ChartCard, ChartKey } from "./chart-card";
import { chartColor, chartScale } from "./chart-math";
import { ComparisonPlot, type ComparisonProps } from "./comparison-plot";
import { targetRows, type TargetRow } from "./target-bars-model";

export interface TargetBarsProps extends ComparisonProps {
  rows: readonly TargetRow[];
}

export function TargetBars({ rows, format, formatAxis = format, ...card }: TargetBarsProps) {
  const [at, setAt] = useState<number | null>(null);
  const data = targetRows(rows);
  const row = data[at ?? 0] ?? data[0];
  const text = words.work.charts;
  const scale = chartScale(data.flatMap(({ actual, target, low, high }) => [actual, target, low, high]), { steps: 5 });
  const colors = [chartColor(3), chartColor(4), chartColor(5)];
  return (
    <ChartCard {...card} figure={row ? format(row.actual) : text.missing} caption={row && `${row.label} · ${text.compare.target}: ${format(row.target)}`}
      legend={row && <ChartKey className="gap-x-2" items={[
        { label: text.actual, color: chartColor(0) },
        { label: text.compare.target, color: "var(--ink)" },
        ...text.compare.bands.map((label, index) => ({ label, color: colors[index]! })),
      ]} />}>
      {row && <ComparisonPlot label={card.title} labels={data.map((item) => item.label)} scale={scale} format={formatAxis} at={at} onAt={setAt}
        values={data.map((item) => formatAxis(item.actual))}
        read={(index) => {
          const item = data[index]!;
          return `${item.label}, ${text.actual}: ${format(item.actual)}, ${text.compare.target}: ${format(item.target)}, ${text.compare.bands[1]}: ${text.range(format(item.low), format(item.high))}`;
        }}>
        {({ x, start, end }, index) => {
          const item = data[index]!;
          const stops = [start, x(item.low), x(item.high), end];
          const zero = x(0);
          const value = x(item.actual);
          const target = x(item.target);
          return (
            <>
              {colors.map((fill, i) => <rect key={fill} x={stops[i]} y={-12} height={24} width={stops[i + 1]! - stops[i]!} fill={fill} />)}
              <rect className="chart-widen" style={{ transformOrigin: item.actual < 0 ? "right" : "left" }}
                x={Math.min(zero, value)} y={-4} height={8} width={Math.abs(value - zero)} rx={4} fill={chartColor(0)} />
              <line x1={target} x2={target} y1={-10} y2={10} stroke="var(--ink)" strokeWidth={2} />
            </>
          );
        }}
      </ComparisonPlot>}
    </ChartCard>
  );
}
