import { useId } from "react";
import { usePlotWidth } from "@/house/controls/line-plot";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor } from "./chart-math";
import { funnel, type FunnelStep } from "./funnel-chart-model";
import { useMarkReader } from "./use-mark-reader";

export interface FunnelChartProps {
  title: string;
  note?: string;
  steps: readonly FunnelStep[];
}

export function FunnelChart({ title, note, steps }: FunnelChartProps) {
  const text = words.work.charts;
  const wash = useId();
  const { frame, width } = usePlotWidth();
  const { rows, conversion } = funnel(steps);
  const wide = width >= rows.length * 114 && rows.every(row => row.label.length < 17);
  const percent = (n: number) => `${num(n * 100, 1)}%`;
  const detail = ({ label, loss }: typeof rows[number]) =>
    loss === null ? label : `${label} · ${loss >= 0 ? text.lost(num(loss)) : `+${num(-loss)}`}`;
  const { at, pick, reader } = useMarkReader(title, rows.length, i => `${detail(rows[i])}: ${num(rows[i].value)}`);
  const current = at === null ? null : rows[at];
  return (
    <ChartCard title={title} note={note}
      figure={current ? num(current.value) : conversion === null ? text.missing : percent(conversion)}
      caption={current ? detail(current) : text.conversion}>
      <div ref={frame} {...reader} className={`chart-reader touch-pan-y tabular-nums ${wide ? "flex" : "grid gap-3"}`}>
        {rows.map(({ label, value, fraction, change }, i) => {
          const color = chartColor((at ?? rows.length - 1) === i ? 0 : 2);
          const prior = rows[i - 1];
          const delta = change !== null && <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-xs text-ink-secondary">
            {change > 0 ? "+" : ""}{percent(change)}
          </span>;
          return (
            <div key={i} className="chart-fade relative min-w-0 flex-1" style={{ opacity: at === null || i === at ? 1 : 0.4 }}
              onPointerDown={() => pick(i)} onPointerMove={() => pick(i)}>
              {wide ? (
                <>
                  <div className="relative h-48 border-b border-hairline">
                    {prior && <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute bottom-0 h-40 w-2/5 -translate-x-1/2">
                      <defs><ChartWash across id={`${wash}-${i}`} color={chartColor(2)} from={0.5} to={0.12} /></defs>
                      <path fill={`url(#${wash}-${i})`} d={`M0 100V${100 - prior.fraction * 100}C50 ${100 - prior.fraction * 100} 50 ${100 - fraction * 100} 100 ${100 - fraction * 100}V100Z`} />
                    </svg>}
                    <div className="chart-grow absolute inset-x-1/5 bottom-0 rounded-t-md" style={{ height: `${fraction * 10}rem`, background: `linear-gradient(${color}, color-mix(in srgb, ${color} 50%, var(--card)))` }} />
                    <span className="absolute inset-x-0 pb-1 text-center font-medium" style={{ bottom: `${fraction * 10}rem` }}>{num(value)}</span>
                    <span className="absolute -translate-x-1/2" style={{ bottom: `${(fraction + (prior?.fraction ?? 0)) * 5 + 0.5}rem` }}>{delta}</span>
                  </div>
                  <p className="mt-2 text-center wrap-anywhere text-ink-secondary">{label}</p>
                </>
              ) : (
                <>
                  <div className="mb-1 flex flex-wrap items-center gap-2"><span className="mr-auto wrap-anywhere">{label}</span>{delta}<b className="font-medium">{num(value)}</b></div>
                  <div className="chart-widen h-4 rounded-sm" style={{ width: `${fraction * 100}%`, background: `linear-gradient(90deg, color-mix(in srgb, ${color} 50%, var(--card)), ${color})` }} />
                </>
              )}
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}
