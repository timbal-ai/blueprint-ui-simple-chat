import { BlockHeader } from "@/house/layout/block-header";
import { FigureChange } from "./figure";
import { useId, useState } from "react";
import { ChartWash } from "@/house/charts/chart-fill";
import { chartColor, chartScale, linePaths } from "@/house/charts/chart-math";
import { Plot } from "@/house/charts/plot";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Figure, type FigureProps } from "./figure";

export interface RevenuePeriod {
  label: string;
  description: string;
  readings: readonly { label: string; amount: number }[];
  locations: readonly { label: string; amount: number; prior: number }[];
}

/** Readings and location totals in minor units. */
export function RevenueOverview({
  label,
  subtitle,
  groupLabel,
  periods,
  initial,
  currency,
  className,
}: FigureProps & {
  subtitle: string;
  groupLabel: string;
  periods: readonly RevenuePeriod[];
  initial?: string;
  currency?: string;
}) {
  const [range, set] = useState(initial);
  const [at, pick] = useState<number | null>(null);
  const wash = useId();
  const { reports: t, common } = words.work.usage;
  const period = periods.find((p) => p.label === range) ?? periods[0];
  if (!period) return <Figure label={label}>{common.none}</Figure>;
  const { format } = minorCurrency(currency);
  const stores = [...period.locations].sort((a, b) => b.amount - a.amount);
  const total = stores.reduce((a, b) => a + b.amount, 0);
  const prior = stores.reduce((a, b) => a + b.prior, 0);
  const values = period.readings.map((p) => p.amount);
  const high = values.indexOf(Math.max(...values)),
    low = values.indexOf(Math.min(...values));
  const delta = (a: number, b: number) => (b ? `${a > b ? "+" : ""}${num((100 * (a - b)) / b, 1)}%` : num(null));
  const reading = at !== null ? period.readings[at] : undefined;
  return (
    <div className={cn("@container w-full min-w-0 text-body text-ink tabular-nums", className)}>
      <div className="grid gap-4 @3xl:grid-cols-3">
        <section className="flex min-w-0 flex-col justify-between rounded-(--r-card) bg-card p-5 text-center shadow-(--shadow-surface) @3xl:col-span-2">
          <div>
            <BlockHeader title={label} line={subtitle} className="justify-center" />
            <p className="mt-3 text-display font-medium">{format(reading?.amount ?? total)}</p>
            <p className="text-xs text-ink-secondary">
              {reading?.label ?? (
                <>
                  <FigureChange difference={total - prior}>
                    {total > prior ? "+" : ""}
                    {format(total - prior)} ({delta(total, prior)})
                  </FigureChange>{" "}
                  {t.previous}
                </>
              )}
            </p>
          </div>
          {values.length ? (
            <Plot
              label={label}
              labels={period.readings.map((r) => r.label)}
              scale={chartScale(values, { zero: false })}
              format={format}
              at={at}
              onAt={pick}
              height={158}
              customAxes={(x, _, w) => Math.round((x / w) * (values.length - 1))}
              cursor
              read={(i) => `${period.readings[i].label}: ${format(values[i])}`}
            >
              {({ x, y, height, width, at: active }) => (
                <g className="chart-wipe">
                  <defs>
                    <ChartWash id={wash} />
                    <clipPath id={`${wash}-past`}>
                      <rect width={active === null ? width : x(active)} height={height} />
                    </clipPath>
                  </defs>
                  <g opacity={active === null ? 1 : 0.26}>
                    {linePaths(values, x, (n) => 20 + y(n) * 0.74).map((d) => (
                      <g key={d}>
                        <path d={`${d}V${height}H0Z`} fill={`url(#${wash})`} />
                        <path d={d} stroke={chartColor(0)} strokeWidth={1.6} fill="none" />
                      </g>
                    ))}
                  </g>
                  {active !== null && (
                    <g clipPath={`url(#${wash}-past)`}>
                      {linePaths(values, x, (n) => 20 + y(n) * 0.74).map((d) => (
                        <path key={d} d={d} stroke={chartColor(0)} strokeWidth={1.6} fill="none" />
                      ))}
                    </g>
                  )}
                  {active !== null && (
                    <circle cx={x(active)} cy={20 + y(values[active]) * 0.74} r={4} fill={chartColor(0)} stroke="var(--card)" />
                  )}
                  {[...new Set([high, low])].map((i) => (
                    <g key={i}>
                      <circle cx={x(i)} cy={20 + y(values[i]) * 0.74} r={3.5} fill={chartColor(0)} stroke="var(--card)" />
                      <text
                        className="chart-label"
                        x={Math.max(40, Math.min(width - 40, x(i)))}
                        y={20 + y(values[i]) * 0.74 + (i === low ? 17 : -10)}
                        textAnchor="middle"
                      >
                        {format(values[i])}
                      </text>
                    </g>
                  ))}
                </g>
              )}
            </Plot>
          ) : (
            common.none
          )}
          <div>
            <SegmentedControl
              aria-label={t.period}
              size="sm"
              className="max-sm:h-13 max-sm:*:min-h-11 max-sm:*:min-w-11 max-sm:*:px-1"
              options={periods.map((p) => ({ value: p.label, label: p.label }))}
              value={period.label}
              onValueChange={(v) => {
                pick(null);
                set(v);
              }}
            />
          </div>
        </section>
        <Figure section label={groupLabel} line={period.description}>
          <ul className="space-y-4">
            {stores.map(({ label: name, amount, prior }, i) => (
              <li key={name}>
                <div className="flex items-baseline gap-2">
                  <span className="flex-1 text-sm font-medium">{name}</span>
                  <span className="font-medium">{format(amount)}</span>
                  <span className="min-w-12 text-right text-xs text-ink-secondary">
                    <FigureChange difference={prior ? amount - prior : 0}>{delta(amount, prior)}</FigureChange>
                  </span>
                </div>
                <svg aria-hidden className="mt-1 h-1.5 w-full rounded-full bg-fill">
                  <defs>
                    <ChartWash id={`${wash}-${i}`} across from={1} to={0.62} color={chartColor(i ? 2 : 0)} />
                  </defs>
                  <rect
                    rx="3"
                    width={`${(100 * amount) / Math.max(1, stores[0].amount)}%`}
                    height="100%"
                    fill={`url(#${wash}-${i})`}
                  />
                </svg>
              </li>
            ))}
          </ul>
        </Figure>
      </div>
    </div>
  );
}
