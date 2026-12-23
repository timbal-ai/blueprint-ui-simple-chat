import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { FigureChange } from "./figure";
import { useEffect, useId, useState } from "react";
import { ChartWash } from "@/house/charts/chart-fill";
import { bandPath, chartColor, chartScale, stack } from "@/house/charts/chart-math";
import { FunnelChart } from "@/house/charts/funnel-chart";
import { Plot, TipRow } from "@/house/charts/plot";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Slider } from "@/house/controls/slider";
import { num, pctMoved } from "@/house/format";
import { Pause, Play } from "@/house/icons";
import { words } from "@/house/locale";

import { cn } from "@/lib/utils";
import { Figure, type FigureProps } from "./figure";

export interface GrowthWindow {
  label: string;
  dates: readonly string[];
  metrics: readonly { label: string; value: number; prior: number; lower?: boolean; format?: (value: number) => string }[];
  sources: readonly { label: string; visits: readonly number[]; joins: number }[];
  steps: readonly { label: string; value: number }[];
  pages: readonly { label: string; cumulative: readonly number[] }[];
}

function PageRace({ dates, pages }: GrowthWindow) {
  const t = words.work.usage.reports;
  const [at, set] = useState(0);
  const [playing, toggle] = useState(
    () => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const wash = useId();
  const end = dates.length - 1;
  useEffect(() => {
    if (!playing || end < 1) return;
    const timer = setInterval(() => set((i) => (i + 1) % (end + 1)), 850);
    return () => clearInterval(timer);
  }, [playing, end]);
  const rows = pages.map((p) => ({ label: p.label, value: p.cumulative[at] ?? 0 })).sort((a, b) => b.value - a.value);
  return (
    <Figure
      section
      className="flex flex-col justify-between"
      label={t.landing}
      action={<span className="text-2xl font-medium">{dates[at]}</span>}
    >
      <div className="relative" style={{ height: rows.length * 38 }}>
        {rows.map(({ label, value }, i) => (
          <div
            key={label}
            className="absolute flex h-9 w-full items-center gap-2 motion-safe:transition-transform motion-safe:duration-200"
            style={{ transform: `translateY(${i * 38}px)` }}
          >
            <span className="w-1/3 text-xs">{label}</span>
            <svg aria-hidden className="h-5 min-w-0 flex-1">
              <defs>
                <ChartWash across id={`${wash}-${i}`} from={0.68} to={1} color={chartColor(i ? 2 : 0)} />
              </defs>
              <rect
                rx={4}
                height="100%"
                className="motion-safe:transition-all motion-safe:duration-200"
                width={`${(100 * value) / Math.max(1, rows[0].value)}%`}
                fill={`url(#${wash}-${i})`}
              />
            </svg>
            <span className="w-14 text-right text-xs">{num(value)}</span>
          </div>
        ))}
      </div>
      {end > 0 && (
        <div className="flex items-center gap-2 text-xs text-ink-secondary">
          <GlyphButton label={playing ? t.pause : t.play} onClick={() => toggle(!playing)}>
            {playing ? <Pause /> : <Play />}
          </GlyphButton>
          {dates[0]}
          <div className="min-w-0 flex-1">
            <Slider
              aria-label={t.date}
              max={end}
              value={[at]}
              onValueChange={([n]) => {
                toggle(false);
                set(n);
              }}
              formatValue={(i) => dates[i]}
            />
          </div>
          {dates[end]}
        </div>
      )}
    </Figure>
  );
}

function Channels({ sources, dates }: GrowthWindow) {
  const { reports: t, common } = words.work.usage;
  const [at, pick] = useState<number | null>(null);
  const [focus, highlight] = useState<number | null>(null);
  const wash = useId();
  const series = sources.map((s) => dates.map((_, i) => s.visits[i] ?? 0));
  const layers = stack(series);
  const totals = dates.map((_, i) => layers.at(-1)?.[i]?.to ?? 0);
  const peak = Math.max(1, ...totals);
  const rows = sources.map((s, i) => ({ label: s.label, visits: series[i].reduce((a, b) => a + b, 0), joins: s.joins }));
  const sum = { label: common.total, visits: totals.reduce((a, b) => a + b, 0), joins: rows.reduce((a, b) => a + b.joins, 0) };
  return (
    <Figure
      section
      label={t.channels}
      action={
        <span className="text-xs text-ink-secondary">
          {at === null ? `${dates[0]} – ${dates.at(-1)}` : `${dates[at]} · ${num(totals[at])}`}
        </span>
      }
    >
      <div className="grid items-center gap-5 @3xl:grid-cols-3">
        <div className="min-w-0 @3xl:col-span-2">
          <Plot
            label={t.channels}
            labels={dates}
            height={218}
            scale={chartScale([0, peak])}
            format={() => ""}
            at={at}
            onAt={pick}
            read={(i) => [dates[i], ...rows.map((s, j) => `${s.label}: ${num(series[j][i])}`)].join(", ")}
            tip={(i) => (
              <>
                <TipRow label={dates[i]} value={num(totals[i])} />
                {rows.map((s, j) => (
                  <TipRow key={s.label} color={chartColor(j)} label={s.label} value={num(series[j][i])} />
                ))}
              </>
            )}
          >
            {({ x, height }) =>
              layers.map((layer, j) => {
                const points = (key: "to" | "from") =>
                  layer.map((p, i) => ({ x: x(i), y: height * (0.5 + (p[key] - totals[i] / 2) / peak) }));
                return (
                  <g key={j} className="chart-wipe" opacity={focus === null || focus === j ? 1 : 0.25}>
                    <defs>
                      <ChartWash color={chartColor(j)} id={`${wash}-${j}`} from={0.97} to={0.54} />
                    </defs>
                    <path
                      d={bandPath(points("to"), points("from"))}
                      fill={`url(#${wash}-${j})`}
                      stroke="var(--card)"
                      strokeWidth={1}
                    />
                  </g>
                );
              })
            }
          </Plot>
        </div>
        <table className="w-full text-right text-body">
          <thead className="text-xs">
            <tr>
              {[t.source, t.visits, t.joins, t.rate].map((s) => (
                <th key={s} className="pb-1 font-normal text-ink-secondary first:text-left">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...rows, sum].map(({ label, visits, joins }, i) => (
              <tr
                key={label}
                className="last:border-t last:border-hairline last:font-medium"
                onPointerEnter={() => highlight(i < rows.length ? i : null)}
                onPointerLeave={() => highlight(null)}
              >
                <th className="py-2 text-left text-sm font-medium">
                  {i < rows.length && (
                    <i className="mr-2 inline-block h-3 w-1 rounded-full align-middle" style={{ background: chartColor(i) }} />
                  )}
                  {label}
                </th>
                <td>{num(visits)}</td>
                <td>{num(joins)}</td>
                <td>{visits ? `${num((100 * joins) / visits, 1)}%` : num(null)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  );
}

export function GrowthAnalytics({
  label,
  subtitle,
  periods,
  className,
}: FigureProps & { subtitle: string; periods: readonly GrowthWindow[] }) {
  const [range, set] = useState("");
  const data = periods.find((p) => p.label === range) ?? periods[0];
  const { reports: t, common } = words.work.usage;
  return (
    <section className={cn("@container w-full min-w-0 space-y-4 text-body text-ink tabular-nums", className)}>
      <BlockHeader
        title={label}
        line={
          <>
            {subtitle} {data?.dates.length ? ` · ${data.dates[0]} – ${data.dates.at(-1)}` : ""}
          </>
        }
        aside={
          data && (
            <SegmentedControl
              className="max-sm:h-13 max-sm:*:min-h-11"
              aria-label={t.period}
              options={periods.map((p) => ({ label: p.label, value: p.label }))}
              value={data.label}
              onValueChange={set}
            />
          )
        }
      />
      {!data?.dates.length ? (
        common.none
      ) : (
        <div className="space-y-4" key={data.label}>
          <div className="grid divide-y divide-hairline rounded-(--r-card) bg-card shadow-(--shadow-surface) @xl:grid-cols-4 @xl:divide-x @xl:divide-y-0">
            {data.metrics.map((m) => (
              <div className="space-y-1 p-5" key={m.label}>
                <p className="text-2xl font-medium">{(m.format ?? num)(m.value)}</p>
                <p className="text-body text-ink-secondary">{m.label}</p>
                <p className="text-xs text-ink-secondary">
                  <FigureChange difference={m.prior ? m.value - m.prior : 0} lower={m.lower}>
                    {pctMoved(m.prior ? m.value / m.prior - 1 : null)}
                  </FigureChange>{" "}
                  {t.previous}
                </p>
              </div>
            ))}
          </div>
          <Channels {...data} />
          <div className="grid gap-4 @3xl:grid-cols-2 [&_.chart-figure]:text-2xl!">
            <FunnelChart title={t.funnel} steps={data.steps} note={data.label} />
            <PageRace {...data} />
          </div>
        </div>
      )}
    </section>
  );
}
