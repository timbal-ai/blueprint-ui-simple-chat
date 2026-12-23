import { num } from "@/house/format";
import { words } from "@/house/locale";
import { chartColor } from "./chart-math";
import { gridMove, gridSpace, heatLevel, weekdays } from "./heat-grid-model";
import { Plot } from "./plot";

const ramp = [7, 18, 34, 56, 88].map((strength) => `color-mix(in srgb, ${chartColor(0)} ${strength}%, var(--card))`);

export function HeatKey() {
  const text = words.work.charts.heat;
  return (
    <div className="flex items-center gap-1 text-xs text-ink-secondary">
      {text.less}
      {ramp.map((color) => (
        <span key={color} className="size-3 rounded-sm" style={{ backgroundColor: color }} />
      ))}
      {text.more}
    </div>
  );
}

interface HeatGridProps {
  title: string;
  cells: readonly (number | null)[];
  labels: readonly string[];
  read: (i: number) => string;
  at: number | null;
  onAt: (i: number | null) => void;
  totals?: { days: number[]; hours: number[]; peak: number };
}

export function HeatGrid({ title, cells, labels, read, at, onAt, totals }: HeatGridProps) {
  const max = Math.max(0, ...cells.map((v) => v ?? 0));
  const space = (width: number) => gridSpace(width, labels.length, !!totals);
  return (
    <Plot
      label={title}
      labels={cells.map(() => "")}
      scale={{ low: 0, high: 1, ticks: [] }}
      format={num}
      height={space(0).height}
      at={at}
      onAt={onAt}
      read={read}
      customAxes={(px, py, width) => space(width).pick(px, py)}
      navigate={(key, i) => gridMove(key, i, cells.length)}
    >
      {({ width, at: active }) => {
        const { x, y, step, row } = space(width);
        const gap = Math.min(step / 4, 3);
        const labelWidth = Math.max(...labels.map(label => label.length)) * 7;
        const stride = Math.ceil((labelWidth + 10) / step);
        return (
          <>
            {weekdays.map((day, i) => (
              <text
                key={day}
                className="chart-label"
                data-active={(active !== null && active % 7 === i) || undefined}
                y={y(i) + row / 2}
                dominantBaseline="central"
              >
                {day}
              </text>
            ))}
            {labels.map((label, i) => {
              const pos = x(i);
              if (i % stride || pos + labelWidth > width) return null;
              return (
                <text key={i} x={pos} y={totals ? y(7) + 15 : 11} className="chart-label">
                  {label}
                </text>
              );
            })}
            <g className="chart-wipe">
              {totals?.hours.map((v, i) => {
                const h = (v / Math.max(1, ...totals.hours)) * 24;
                return (
                  <rect
                    key={i}
                    x={x(i)}
                    width={step - gap}
                    y={y(0) - 5 - h}
                    height={h}
                    rx={1}
                    fill={chartColor(i === Math.floor((active ?? totals.peak) / 7) ? 0 : 3)}
                  />
                );
              })}
              {totals?.days.map((v, i) => (
                <rect
                  key={i}
                  x={x(labels.length) + 3}
                  width={(v / Math.max(1, ...totals.days)) * 24}
                  y={y(i)}
                  height={row - gap}
                  rx={2}
                  fill={chartColor(i === (active ?? totals.peak) % 7 ? 0 : 3)}
                />
              ))}
              {cells.map((value, i) => {
                const selected = (active ?? totals?.peak) === i;
                return (
                  <rect
                    key={i}
                    x={x(Math.floor(i / 7))}
                    y={y(i % 7)}
                    width={step - gap}
                    height={row - gap}
                    rx={Math.min(4, step / 6)}
                    fill={value === null ? "var(--chart-rule)" : ramp[heatLevel(value, max)]}
                    stroke={selected ? "var(--ink)" : "none"}
                    strokeWidth={1.5}
                    opacity={active === null || selected ? 1 : 0.4}
                  />
                );
              })}
            </g>
          </>
        );
      }}
    </Plot>
  );
}
