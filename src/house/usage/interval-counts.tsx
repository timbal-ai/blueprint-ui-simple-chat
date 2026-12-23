import { useId, useState } from "react";
import { ChartWash } from "@/house/charts/chart-fill";
import { chartScale } from "@/house/charts/chart-math";
import { Plot } from "@/house/charts/plot";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Figure, type FigureProps } from "./figure";
import { histogram } from "./analysis";
export function IntervalCounts({
  values,
  widths,
  unit,
  names,
  ...props
}: FigureProps & { values: readonly number[]; widths: readonly number[]; unit: string; names?: readonly string[] }) {
  const options = [...new Set(widths.filter((n) => Number.isSafeInteger(n) && n > 0))];
  const [choice, set] = useState(options[0]);
  const width = options.includes(choice) ? choice : options[0];
  const [at, pick] = useState<number | null>(null);
  const [cursor, inspect] = useState<number | null>(null);
  const wash = useId();
  const { bins: t, common, reports } = words.work.usage;
  const bins = histogram(values, width);
  const rows = values
    .map((v, i) => ({ v, name: names?.[i] ?? `${t.count} ${num(i + 1)}` }))
    .filter(({ v }) => Number.isFinite(v) && v >= 0)
    .sort((a, b) => a.v - b.v);
  const selected = at !== null && bins[at] ? at : null;
  const shown = rows.filter(({ v }) => selected === null || Math.min(99, Math.floor(v / width)) === selected);
  const range = (i: number) => `${num(i * width)}${i === 99 ? "+" : ` – ${num((i + 1) * width)}`} ${unit}`;
  return (
    <Figure
      {...props}
      action={
        <span className="text-xs text-ink-secondary">
          {num(rows.length)} · {t.count}
        </span>
      }
    >
      {!bins.length ? (
        common.none
      ) : (
        <div className="grid gap-5 @3xl:grid-cols-5">
          <div className="min-w-0 space-y-3 @3xl:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {t.width}
              <SegmentedControl
                aria-label={t.width}
                className="max-sm:h-13 max-sm:*:min-h-11"
                value={String(width)}
                options={options.map((w) => ({ label: `${num(w)} ${unit}`, value: String(w) }))}
                onValueChange={(v) => {
                  set(+v);
                  pick(null);
                  inspect(null);
                }}
              />
            </div>
            <div
              onPointerUp={() => {
                if (cursor !== null) pick(cursor);
              }}
              onKeyDownCapture={(e) => {
                if (e.key === "Escape") pick(null);
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  pick(cursor ?? selected ?? bins.length - 1);
                }
              }}
            >
              <Plot
                label={props.label}
                labels={bins.map(() => "")}
                scale={chartScale([Math.max(3, ...bins.map((b) => b.length)) + 1])}
                format={num}
                layout="columns"
                height={164}
                read={(i) => `${range(i)}: ${num(bins[i].length)}`}
                at={cursor ?? selected}
                onAt={inspect}
              >
                {({ step, x, y, height }) => (
                  <g className="chart-grow">
                    <defs>
                      <ChartWash id={wash} from={1} to={0.54} />
                    </defs>
                    {Array.from({ length: bins.length + 1 }, (_, i) => i).map((i) => {
                      const end = i === bins.length;
                      const stride = Math.max(1, Math.ceil(56 / step));
                      if (!end && (i % stride !== 0 || bins.length - i < stride)) return null;
                      return (
                        <text
                          key={i}
                          y={height + 18}
                          x={step * i}
                          textAnchor={end ? "end" : i === 0 ? "start" : "middle"}
                          className="chart-label"
                        >
                          {end ? `${num((i === 100 ? 99 : i) * width)}${i === 100 ? "+" : ""} ${unit}` : num(i * width)}
                        </text>
                      );
                    })}
                    {bins.map((bin, i) => (
                      <g key={i}>
                        {cursor === i && (
                          <rect x={step * i} y={1} width={step} height={height - 1} rx={6} fill="none" stroke="var(--chart-1)" />
                        )}
                        <rect
                          x={step * i + step * 0.025}
                          y={y(bin.length)}
                          width={step * 0.95}
                          height={height - y(bin.length)}
                          rx={5}
                          fill={`url(#${wash})`}
                          opacity={selected === null || selected === i ? 1 : 0.25}
                        />
                        {step > 26 && (
                          <text x={x(i)} y={y(bin.length) - 7} textAnchor="middle" className="chart-label">
                            {num(bin.length)}
                          </text>
                        )}
                      </g>
                    ))}
                  </g>
                )}
              </Plot>
            </div>
            <p className="text-xs text-ink-secondary">
              {reports.boundary} {num(width)} {unit} → {range(1)}
            </p>
          </div>
          <div className="rounded-xl bg-surface-sunken p-4 @3xl:col-span-2">
            <div className="mb-2 flex items-center justify-between">
              <p aria-live="polite">
                <span className="text-2xl font-medium">{num(shown.length)}</span>{" "}
                <span className="text-ink-secondary">{selected === null ? common.values : range(selected)}</span>
              </p>
              <Button className="min-h-11" variant="ghost" disabled={selected === null} onClick={() => pick(null)}>
                {common.all}
              </Button>
            </div>
            {!shown.length && common.none}
            <ul className="space-y-1.5">
              {shown.map(({ name, v }, i) => (
                <li className="flex justify-between gap-2 rounded-lg bg-card px-3 py-2" key={i}>
                  <span className="text-sm font-medium">{name}</span>
                  <span>
                    {num(v, 4)} <span className="text-ink-secondary">{unit}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Figure>
  );
}
