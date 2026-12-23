import { useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Switch } from "@/stacks/ui/switch";
import { ChartCard, ChartKey } from "./chart-card";
import { chartColor, chartScale } from "./chart-math";
import { Plot } from "./plot";
import { boxSummary } from "./spread-chart-model";

export interface SpreadChartProps {
  title: string;
  note?: ReactNode;
  groups: readonly { label: string; values: readonly number[] }[];
  format: (value: number) => string;
  formatAxis?: (value: number) => string;
  showPoints?: boolean;
}

export function SpreadChart({ title, note, groups, format, formatAxis = format, showPoints = false }: SpreadChartProps) {
  const { spread: text, missing } = words.work.charts;
  const [points, setPoints] = useState(showPoints);
  const [at, setAt] = useState<number | null>(null);
  const boxes = groups.map((group) => boxSummary(group.values));
  const index = at !== null && at < boxes.length ? at : boxes.findIndex(Boolean);
  const box = boxes[index];
  const blue = chartColor(0);
  const read = (i: number) => {
    const b = boxes[i];
    return (
      `${groups[i].label}: ` +
      (b
        ? [
            `${text.lower} ${format(b.low)}`,
            `Q1 ${format(b.q1)}`,
            `${text.median} ${format(b.median)}`,
            `Q3 ${format(b.q3)}`,
            `${text.upper} ${format(b.high)}`,
            `${text.outliers} ${num(b.outliers.length)}`,
            b.sorted.map((v) => format(v)).join(", "),
          ].join(", ")
        : missing)
    );
  };
  return (
    <ChartCard
      title={title}
      note={note}
      figure={box ? format(box.median) : missing}
      caption={`${text.median} · ${groups[index]?.label ?? missing}`}
      actions={<Switch size="sm" label={text.points} checked={points} onCheckedChange={setPoints} />}
      legend={
        <ChartKey
          items={[
            { label: text.middle, color: blue, value: box ? `${format(box.q1)}–${format(box.q3)}` : missing },
            { label: text.whiskers, color: chartColor(1), value: box ? `${format(box.low)}–${format(box.high)}` : missing },
            { label: text.outliers, color: chartColor(1), mark: "ring", value: box ? num(box.outliers.length) : missing },
          ]}
        />
      }
    >
      <Plot
        label={title}
        layout="columns"
        labels={groups.map((g) => (g.label.length > 9 ? `${g.label.slice(0, 7)}…` : g.label))}
        scale={chartScale(
          boxes.flatMap((b) => b?.sorted ?? []),
          { zero: false, steps: 4 },
        )}
        format={formatAxis}
        at={at}
        onAt={setAt}
        read={read}
      >
        {({ x, y, step, at: active }) => {
          const half = Math.min(step * 0.29, 34);
          return (
            <g className="chart-wipe">
              {boxes.map((b, i) => {
                if (!b) return null;
                const ink = chartColor(1);
                return (
                  <g key={i} transform={`translate(${x(i)} 0)`} opacity={active === null || active === i ? 1 : 0.4}>
                    <path
                      d={`M0 ${y(b.low)}V${y(b.q1)}M0 ${y(b.q3)}V${y(b.high)}M${-half / 2} ${y(b.low)}h${half}M${-half / 2} ${y(b.high)}h${half}`}
                      stroke={ink}
                    />
                    <rect
                      x={-half}
                      width={half * 2}
                      y={y(b.q3)}
                      height={y(b.q1) - y(b.q3)}
                      rx={4}
                      stroke={blue}
                      fill={blue}
                      fillOpacity={0.12}
                    />
                    {points &&
                      b.sorted.map(
                        (v, j) =>
                          v >= b.low &&
                          v <= b.high && (
                            <circle
                              key={j}
                              cx={half * (((j * 0.618) % 1) - 0.5) * 1.7}
                              cy={y(v)}
                              r={Math.min(half, 2)}
                              fill={ink}
                              opacity={0.55}
                            />
                          ),
                      )}
                    <path d={`M${-half} ${y(b.median)}h${half * 2}`} stroke={blue} strokeWidth={2.5} />
                    {b.outliers.map((v, j) => (
                      <circle key={j} cy={y(v)} r={Math.min(3, half)} stroke={ink} fill="var(--card)" />
                    ))}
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
