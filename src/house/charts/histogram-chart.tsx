import { useId, useState, type ReactNode } from "react";
import { Select } from "@/house/controls/select";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { ChartCard, ChartKey } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor, chartScale } from "./chart-math";
import { intervals } from "./histogram-chart-model";
import { Plot } from "./plot";

export interface HistogramChartProps {
  title: string;
  note?: ReactNode;
  values: readonly number[];
  widths: readonly number[];
  unit: string;
  showValues?: boolean;
  className?: string;
}

export function HistogramChart({ title, note, values, widths, unit, showValues, className }: HistogramChartProps) {
  const { histogram: text, missing } = words.work.charts;
  const wash = useId();
  const options = [...new Set(widths.filter((w) => Number.isFinite(w) && w > 0))];
  const [choice, setChoice] = useState(options[0]);
  const width = options.includes(choice) ? choice : options[0];
  const bins = intervals(values, width);
  const [at, setAt] = useState<number | null>(null);
  const counts = bins.map((bin) => bin.values.length);
  const peak = counts.indexOf(Math.max(...counts));
  const current = bins[at ?? peak] ?? bins[peak];
  const range = ({ low, high }: typeof current) => {
    if (high === Infinity) return `${num(low, 6)}+ ${unit}`;
    const start = low === -Infinity ? "" : `${num(low, 6)} – `;
    return `${start}${text.below} ${num(high, 6)} ${unit}`;
  };
  const scale = chartScale([Math.max(3, ...counts)]);
  return (
    <ChartCard
      title={title}
      note={note}
      className={className}
      figure={current ? num(current.values.length) : missing}
      caption={current && range(current)}
      actions={
        options.length > 1 && (
          <Select
            aria-label={text.width}
            className="w-fit!"
            value={String(width)}
            options={options.map((w) => ({ value: String(w), label: `${num(w, 6)} ${unit}` }))}
            onValueChange={(value) => {
              setChoice(Number(value));
              setAt(null);
            }}
          />
        )
      }
      legend={
        current &&
        (showValues ? (
          <p className="text-ink-secondary tabular-nums wrap-anywhere">
            {[...current.values]
              .sort((a, b) => a - b)
              .map((v) => num(v, 4))
              .join(" · ") || missing}
          </p>
        ) : (
          <ChartKey items={[{ color: chartColor(0), label: text.count, value: num(counts.reduce((a, b) => a + b, 0)) }]} />
        ))
      }
    >
      {current && (
        <Plot
          layout="columns"
          label={title}
          labels={bins.map((bin) => (bin.low === -Infinity ? "…" : num(bin.low, 6)))}
          scale={scale}
          format={num}
          read={(i) => [
            range(bins[i]), `${text.count}: ${num(counts[i])}`,
            showValues && bins[i].values.map(v => num(v, 4)).join(", "),
          ].filter(Boolean).join(", ")}
          at={at}
          onAt={setAt}
        >
          {({ step, y, height, at: active }) => (
            <g className="chart-grow" fill={`url(#${wash})`}>
              <defs><ChartWash id={wash} from={1} to={0.5} /></defs>
              {counts.map((count, i) => (
                <rect
                  key={i}
                  x={i * step + Math.min(1, step / 10)}
                  width={step - Math.min(2, step / 5)}
                  y={y(count)}
                  height={height - y(count)}
                  rx={Math.min(step / 8, 3)}
                  opacity={active === i || (active === null && peak === i) ? 1 : active === null ? 0.65 : 0.4}
                />
              ))}
            </g>
          )}
        </Plot>
      )}
    </ChartCard>
  );
}
