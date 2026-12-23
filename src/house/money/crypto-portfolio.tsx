import { useId, useState } from "react";
import { ChartCard } from "@/house/charts/chart-card";
import { ChartWash } from "@/house/charts/chart-fill";
import { chartColor, chartScale, linePaths } from "@/house/charts/chart-math";
import { Plot } from "@/house/charts/plot";
import { DonutChart } from "@/house/charts/donut-chart";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { Sparkline } from "@/house/figures/marks";
import { dateTime, dayMonth, minorCurrency, num, pctMoved } from "@/house/format";
import { words } from "@/house/locale";
import { save } from "@/house/confirm/save";
import { SortableList } from "@/stacks/ui/sortable-list";
import { Badge } from "@/stacks/ui/badge";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ArrowDownRight, ArrowUpRight, Plus, X } from "@/house/icons";
import { Desk, Surface, Visibility, Money } from "./finance-ui";
import { total, type Account, type Entry } from "./ledger";
import type { Point } from "./parts";

export interface CryptoPortfolioProps extends Account {
  holdings: readonly Entry[];
  history: readonly Point[];
  /** Optional intraday closes, in timestamp order, for short horizons. */
  shortHistory?: readonly (Point & { time: string })[];
  prices: readonly (Entry & { name?: string; trend?: number[] })[];
  asOf: string;
  cost?: number;
  initialWatch?: readonly string[];
}
export function CryptoPortfolio({
  holdings,
  history,
  shortHistory,
  prices,
  asOf,
  cost,
  initialWatch,
  currency,
  ...desk
}: CryptoPortfolioProps) {
  const { portfolio: p, desk: s, common: c } = words.work.money,
    { format } = minorCurrency(currency);
  const wash = useId();
  const [at, inspect] = useState<number | null>(null);
  const [hidden, hide] = useState(false),
    [period, choose] = useState("30"),
    [watch, update] = useState<string[] | null>(null),
    [adding, add] = useState(false);
  const sum = total(holdings),
    range = history.slice(-Number(period) - 1),
    prev = history.at(-2)?.amount;
  const display = (n: number) => (hidden ? "••••" : format(Math.round(n)));
  const intraday = Number(period) <= 7 && range.length ? shortHistory?.filter((p) => p.date >= range[0].date) : undefined;
  const points = intraday?.length
    ? intraday.map((p) => ({ label: `${dayMonth(p.date)} · ${p.time}`, value: p.amount }))
    : range.map((p) => ({ label: dayMonth(p.date), value: p.amount }));
  const change = (n: number, base?: number) => (base && !hidden ? pctMoved(n / base - 1) : "—");
  const values = points.map((p) => p.value),
    last = points.length - 1;
  const peak = values.reduce((best, n, i) => (n > values[best] ? i : best), 0);
  const current = points[at ?? last] ?? points[last];
  const gain = current && current.value - values[0];
  const move = (item: (typeof prices)[number]) => (item.trend?.[0] ? item.amount / item.trend[0] - 1 : 0);
  const best = prices.filter((r) => holdings.some((h) => h.id === r.id)).sort((a, b) => move(b) - move(a))[0];
  const ids = watch ?? initialWatch ?? prices.map((r) => r.id);
  const available = prices.filter((r) => !ids.includes(r.id));
  function reorder(next: string[]) {
    void save({ send: async () => update(next), undo: async () => update([...ids]), done: c.saved });
  }
  const facts = [
    [s.cost, cost !== undefined ? display(cost) : "—", `${num(holdings.length)} · ${p.assets}`],
    [s.gain, cost !== undefined ? display(sum - cost) : "—", change(sum, cost)],
    ["24h", prev !== undefined ? display(sum - prev) : "—", change(sum, prev)],
    [s.mover, best?.label ?? "—", best ? pctMoved(move(best)) : "—"],
  ];
  return (
    <Desk {...desk}>
      <div className="grid min-w-0 gap-4">
        <div className="min-w-0 space-y-4">
          <ChartCard
            title={desk.label}
            note={`${p.assets} · ${num(holdings.length)}`}
            figure={
              <span className="text-display">
                <Money value={display(current?.value ?? sum)} />
              </span>
            }
            change={current && !hidden ? { text: `${display(gain)} (${change(current.value, values[0])})`, up: gain >= 0 } : undefined}
            caption={at !== null ? current?.label : undefined}
            actions={<Visibility hidden={hidden} change={hide} />}
          >
            {points.length > 0 ? (
              <Plot
                label={desk.label}
                labels={points.map((p) => p.label)}
                scale={chartScale(values, { zero: false })}
                format={display}
                at={at}
                onAt={inspect}
                cursor
                height={220}
                read={(i) => `${points[i].label}: ${display(values[i])}`}
                customAxes={(x, _, w) => Math.max(0, Math.min(last, Math.round((x / w) * last)))}
              >
                {({ width, height, x, y }) => {
                  const bottom = height - 24;
                  const priceY = (n: number) => 38 + (y(n) * (bottom - 42)) / height;
                  const path = linePaths(values, x, priceY)[0];
                  const marks = [...new Set([0, last, peak])];
                  const color = chartColor(0);
                  const labelY: number[] = [];
                  return (
                    <>
                      <defs>
                        <ChartWash id={wash} from={0.24} />
                      </defs>
                      {path && (
                        <>
                          <path d={`${path} V${bottom} H0Z`} fill={`url(#${wash})`} />
                          <path d={path} fill="none" stroke={color} strokeWidth={2} />
                        </>
                      )}
                      {marks.map((i, j) => {
                        const px = x(i),
                          py = priceY(values[i]);
                        let top = py - 12;
                        while (marks.slice(0, j).some((k, m) => Math.abs(x(k) - px) < 138 && Math.abs(labelY[m] - top) < 16)) top -= 18;
                        labelY.push(top);
                        return (
                          <g key={i}>
                            <circle cx={px} cy={py} r={3} fill="var(--card)" stroke={color} strokeWidth={2} />
                            <text
                              x={px}
                              y={top}
                              textAnchor={px < 72 ? "start" : px > width - 72 ? "end" : "middle"}
                              className="fill-ink-secondary text-xs"
                              stroke="var(--card)"
                              strokeWidth={3}
                              paintOrder="stroke"
                            >
                              {display(values[i])}
                            </text>
                          </g>
                        );
                      })}
                      {at !== null && points[at] && <circle cx={x(at)} cy={priceY(values[at])} r={4} fill={color} />}
                      <text y={height} className="chart-label">
                        {points[0].label}
                      </text>
                      {last > 0 && (
                        <text x={width} y={height} className="chart-label" textAnchor="end">
                          {points[last].label}
                        </text>
                      )}
                    </>
                  );
                }}
              </Plot>
            ) : (
              c.empty
            )}
            <div className="mt-3 flex justify-center">
              <SegmentedControl
                size="sm"
                value={period}
                aria-label={s.period}
                options={[1, 7, 30, 90, 365].map((n) => ({ label: `${num(n)}d`, value: String(n) }))}
                onValueChange={(v) => {
                  inspect(null);
                  choose(v);
                }}
              />
            </div>
          </ChartCard>
          <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
            {facts.map(([label, value, note]) => (
              <Surface key={label} className="space-y-1 p-3 @md:p-3">
                <div className="text-xs text-ink-secondary">{label}</div>
                <div className="text-figure font-medium">
                  <Money value={value} />
                </div>
                <div className="text-xs text-ink-secondary">{note}</div>
              </Surface>
            ))}
          </div>
        </div>
        <div className="min-w-0 space-y-4">
          <DonutChart
            className="[&_.chart-reader_ul]:basis-44 [&_.chart-reader_.aspect-square]:max-w-44 [&_.chart-reader>div]:gap-5"
            title={p.assets}
            format={display}
            items={holdings.map((r) => ({ label: r.label, value: r.amount }))}
          />
          <Surface>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-heading font-medium">{p.watch}</h3>
                <div className="text-xs text-ink-secondary">
                  {p.asOf} {dateTime(asOf)}
                </div>
              </div>
              {!!available.length && (
                <GlyphButton label={adding ? words.confirm.cancel : s.add} onClick={() => add(!adding)}>
                  {adding ? <X /> : <Plus />}
                </GlyphButton>
              )}
            </div>
            {adding && available.length > 0 && (
              <Select
                aria-label={s.add}
                options={available.map((r) => ({ value: r.id, label: r.label }))}
                value=""
                placeholder={s.add}
                onValueChange={(id) => {
                  reorder([...ids, id]);
                  add(false);
                }}
              />
            )}
            {!ids.length && c.empty}
            <SortableList
              className="[&>ul]:gap-0! [&>ul]:divide-y [&>ul]:divide-hairline [&_li]:rounded-none! [&_li]:shadow-none! [&_li]:px-0! [&_li]:py-3!"
              aria-label={p.watch}
              removable
              items={ids.flatMap((id) => {
                const r = prices.find((v) => v.id === id);
                return r
                  ? [
                      {
                        id,
                        label: r.label,
                        description: r.name,
                        trailing: (
                          <div className="flex items-center gap-2">
                            {r.trend && (
                              <div className="hidden w-28 @md:block">
                                <Sparkline values={r.trend.map((n) => n - r.trend![0])} height={28} tone="brand" />
                              </div>
                            )}
                            <div className="text-right text-sm font-medium text-ink">
                              {format(r.amount)}
                              <div className="mt-0.5">
                                <Badge
                                  tone={move(r) > 0 ? "success" : move(r) < 0 ? "warning" : "neutral"}
                                  icon={move(r) > 0 ? <ArrowUpRight /> : move(r) < 0 ? <ArrowDownRight /> : undefined}
                                >
                                  {pctMoved(move(r))}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ),
                      },
                    ]
                  : [];
              })}
              onItemsChange={(items) => reorder(items.map((r) => r.id))}
            />
          </Surface>
        </div>
      </div>
    </Desk>
  );
}
