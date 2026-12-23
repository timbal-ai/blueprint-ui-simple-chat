import { useId, useState } from "react";
import { usePlotWidth } from "@/house/controls/line-plot";
import { hasValue, type TrendValue } from "@/house/figures/trend-math";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor, chartScale, linePaths, place } from "./chart-math";
import { packLabels } from "./labeled-lines-model";
import { Plot } from "./plot";

export interface LabeledLinesProps {
  titleMark?: React.ReactNode;
  controls?: React.ReactNode;
  comparison?: string;
  title: string;
  labels: readonly string[];
  series: readonly { label: string; values: readonly TrendValue[] }[];
  highlight?: number;
  format?: (value: number) => string;
  formatAxis?: (value: number) => string;
}

export function LabeledLines({ title, titleMark, labels, series, highlight = 0, format = num, formatAxis = format,controls,comparison }: LabeledLinesProps) {
  const wash = useId();
  const [at, setAt] = useState<number | null>(null);
  const { frame, width } = usePlotWidth();
  const focus = series[highlight] ? highlight : 0;
  const current = at !== null && at < labels.length ? at : labels.length - 1;
  const space = Math.max(76, Math.min(width * 0.32, 156));
  const display = (value?: TrendValue) => hasValue(value) ? format(value) : words.work.charts.missing;
  const lines = series.map(({ label, values }, i) => ({
    label, values: labels.map((_, j) => values[j] ?? null),
    color: chartColor(i === focus ? 0 : Math.min(3, i < focus ? i + 1 : i)),
    height: 8 + 16 * (Math.ceil(label.length * 10 / space) + Math.max(1, ...values.map(value => Math.ceil(display(value).length * 9 / space)))),
  }));
  const height = Math.max(202, lines.reduce((sum, line) => sum + line.height, 0));
  const scale = chartScale(lines.flatMap(line => line.values), { zero: false });
  const centers = packLabels(lines.map(line => ({
    y: place([...line.values].reverse().find(hasValue) ?? scale.low, scale, height), height: line.height,
  })), height);
  return (
    <ChartCard title={title} titleMark={titleMark} actions={controls} figure={display(lines[focus]?.values[current])}
      caption={[lines[focus]?.label, labels[current],at===null&&comparison].filter(Boolean).join(" · ")}>
      <div ref={frame} className="relative" style={{ paddingRight: space + 20 }}>
        <Plot label={title} labels={labels} scale={scale} format={formatAxis} at={at} onAt={setAt} height={height} tickSpacing={72}
          read={i => [labels[i], ...lines.map(line => `${line.label}: ${display(line.values[i])}`)].join(", ")}>
          {({ x, y, width: end }) => lines.map(({ values, color }, i) => {
            const last = values.reduce<number>((j, value, k) => hasValue(value) ? k : j, -1);
            return (
              <g key={i} className="chart-wipe" fill="none" stroke={color} strokeLinecap="round">
                {i === focus && <defs><ChartWash id={wash} from={0.24} /></defs>}
                {i === focus && linePaths(values, x, y).map((d, j) => d.includes("C") && <path key={j} stroke="none" d={`${d}V${height}H${d.slice(1).split(",")[0]}Z`} fill={`url(#${wash})`} />)}
                {linePaths(values, x, y).map((d, j) => <path key={j} d={d} strokeWidth={i === focus ? 2.5 : 1.5} />)}
                {last >= 0 && <path d={`M${x(last)} ${y(values[last]!)}H${end + 2}L${end + 15} ${centers[i]}`} strokeOpacity={0.65} />}
                {values.map((value, j) => hasValue(value) && (current === j || (!hasValue(values[j - 1]) && !hasValue(values[j + 1]))) &&
                  <circle key={j} cx={x(j)} cy={y(value)} r={4} fill={color} stroke="var(--card)" strokeWidth={1.5} />)}
              </g>
            );
          })}
        </Plot>
        {lines.map(({ label, color, values }, i) => (
          <div key={i} className="absolute right-0 -translate-y-1/2 text-xs leading-4 break-all tabular-nums" style={{ top: centers[i] + 10, width: space }}>
            <p className="font-medium" style={{ color: i === focus ? color : undefined }}>{label}</p>
            <p className="text-ink-secondary">{display(values[current])}</p>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}
