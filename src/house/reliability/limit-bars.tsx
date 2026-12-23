import { StatusBadge } from "@/house/state/status-badge";
import { Disclosure, Tile } from "./marks";
import { Computer, ChartBar } from "@/house/icons";
import { useState } from "react";

import { Database, Layers, Globe } from "@/house/icons";
import { ChartCard } from "@/house/charts/chart-card";
import { useStateMarks } from "@/house/charts/use-mark-reader";
import { minorCurrency, num, pct, pctMoved } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { bullet, busiest, type HostLoad } from "./meters";
import { Wash } from "./wash";
import "@/styles/reliability-actions.css";

export type { HostLoad } from "./meters";
export type LimitBarsProps = { label: string; note?: string; className?: string; limit?: number } & (
  | { kind: "load"; hosts: readonly HostLoad[]; alert: number; sortByCpu?: boolean }
  | {
      kind: "spend";
      spent: number;
      budget: number;
      forecast: number;
      currency?: string;
      credits?: number;
      through?: string;
      workloads: readonly { label: string; amount: number }[];
    }
);

function Bar({ meter, thick, memory }: { meter: ReturnType<typeof bullet>; thick?: boolean; memory?: boolean }) {
  return (
    <div aria-hidden className={cn("relative flex-1 rounded-sm bg-fill", thick ? "my-4 h-2.5" : "h-1.5")}>
      {thick && <i className="absolute inset-y-0 left-0 rounded-sm bg-ink-tertiary" style={{ width: meter.end }} />}
      <i
        className={cn("chart-widen absolute inset-y-0 left-0", memory ? "text-ink-secondary" : "text-brand")}
        style={{ width: meter.spent }}
      >
        <Wash />
      </i>
      {parseFloat(meter.spent) > parseFloat(meter.tick) && (
        <i
          className="absolute inset-y-0 rounded-r-sm bg-danger-fill"
          style={{ left: meter.tick, right: `calc(100% - ${meter.spent})` }}
        />
      )}
      <i
        className={cn("absolute -inset-y-1 border-l border-ink", thick ? "border-l-2" : "border-dashed")}
        style={{ left: meter.tick }}
      />
    </div>
  );
}

export function LimitBars(props: LimitBarsProps) {
  const [full, expand] = useState(false);
  const { limits: t, chart: c, monitor: m } = words.work.reliability;
  const all = props.kind === "load" ? (props.sortByCpu ? [...props.hosts].sort((a, b) => b.cpu - a.cpu) : busiest(props.hosts)) : [];
  if (props.kind === "load") {
    const exceeded = (host: HostLoad) => Number(Math.max(host.cpu, host.memory) > props.alert);
    all.sort((a, b) => exceeded(b) - exceeded(a));
  }
  const sorted = full
    ? all
    : all.slice(
        0,
        props.kind === "load" && props.limit !== undefined
          ? Math.max(props.limit, all.filter((host) => Math.max(host.cpu, host.memory) > props.alert).length)
          : undefined,
      );
  const { at, reader, mark } = useStateMarks(props.label, sorted.length * 2, (i) => {
    const item = sorted[Math.floor(i / 2)];
    const key = i % 2 ? "memory" : "cpu";
    return `${item.label}, ${t[key]}: ${pct(item[key])}`;
  });
  const styles = cn("reliability-actions @container", props.className);
  const toggle = (label: string) => <Disclosure label={label} open={full} onChange={expand} />;
  if (props.kind === "load") {
    const { alert } = props;
    const excess = all.filter((host) => Math.max(host.cpu, host.memory) > alert).length;
    const selected = at === null ? null : sorted[Math.floor(at / 2)];
    return (
      <ChartCard
        title={props.label}
        titleMark={<Tile icon={Computer} />}
        className={styles}
        note={props.note}
        actions={props.limit && all.length > Math.max(excess, props.limit) ? toggle(`${m.all} · ${num(all.length)}`) : undefined}
      >
        {!all.length ? (
          <PanelEmpty>{words.work.reliability.empty}</PanelEmpty>
        ) : (
          <>
            <p className="mb-3 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
              <span className="text-2xl font-medium text-ink tabular-nums">{num(excess)}</span>
              <span className="mr-2 text-body">{c.over}</span>
              <i className="h-3 border-l border-dashed border-ink" />
              {t.alert} · {pct(alert)}
              {selected && (
                <span className="ml-auto text-ink">
                  {selected.label} · {at! % 2 ? t.memory : t.cpu} {pct(at! % 2 ? selected.memory : selected.cpu)}
                </span>
              )}
            </p>
            <div {...reader} className="chart-reader touch-pan-y rounded-lg">
              <div className="hidden grid-cols-10 gap-4 px-2 pb-1 text-xs text-ink-secondary @2xl:grid">
                <span className="col-span-3">{t.host}</span>
                <span>{c.zone}</span>
                <span className="col-span-3 flex items-center gap-2">
                  <i className="size-2 rounded-sm bg-brand" />
                  {t.cpu}
                </span>
                <span className="col-span-3 flex items-center gap-2">
                  <i className="size-2 rounded-sm bg-ink-secondary" />
                  {t.memory}
                </span>
              </div>
              {sorted.map((host, i) => {
                const Icon = host.role === "storage" ? Database : host.role === "edge" ? Globe : Layers;
                return (
                  <div
                    key={host.id}
                    className={cn(
                      "grid grid-cols-3 items-center gap-x-4 gap-y-1 px-2 py-2 tabular-nums @2xl:grid-cols-10 @2xl:py-1",
                      Math.max(host.cpu, host.memory) > alert && "rounded-lg bg-surface-sunken font-medium",
                    )}
                  >
                    <span className="col-span-2 flex flex-wrap items-center gap-2 wrap-anywhere @2xl:col-span-3">
                      <Icon className="size-4 shrink-0 text-ink-secondary" />
                      <span className="text-sm font-medium">{host.label}</span>
                      {Math.max(host.cpu, host.memory) > alert && <StatusBadge tone="warning">{t.alert}</StatusBadge>}
                    </span>
                    <span className="text-right text-xs text-ink-secondary @2xl:text-left">{host.zone}</span>
                    {(["cpu", "memory"] as const).map((key, j) => (
                      <div
                        key={key}
                        {...mark(2 * i + j)}
                        style={{ opacity: 1 }}
                        className="chart-fade col-span-3 flex items-center gap-2"
                      >
                        <span className="w-16 text-xs @2xl:hidden">{t[key]}</span>
                        <Bar meter={bullet(host[key], alert, host[key], 1)} memory={!!j} />
                        <span className={cn("w-10 text-right", host[key] > alert && "text-danger")}>{pct(host[key])}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </ChartCard>
    );
  }
  const { spent, forecast, budget, credits, currency, workloads } = props;
  const meter = bullet(spent, budget, forecast, Math.max(spent, budget, forecast) * 1.07);
  const { format } = minorCurrency(currency);
  const ordered = [...workloads].sort((a, b) => b.amount - a.amount);
  return (
    <ChartCard
      title={props.label}
      titleMark={<Tile icon={ChartBar} />}
      className={styles}
      note={props.note}
      actions={props.limit && workloads.length > props.limit && toggle(c.usage)}
    >
      <div className="grid items-start gap-5 @xl:grid-cols-2">
        <div>
          <p className="flex flex-wrap items-baseline gap-x-2 text-ink-secondary">
            <span className="text-display font-medium tabular-nums text-ink">{format(spent)}</span>
            {credits ? `${num(credits)} ${c.credits} × ${format(Math.round(spent / credits))}` : t.spent}
          </p>
          <Bar meter={meter} thick />
          <div className="flex justify-between text-xs text-ink-secondary">
            {format(0)}
            <span>
              {t.budget} · {format(budget)}
            </span>
          </div>
        </div>
        <dl className="space-y-2 rounded-xl border border-hairline p-3 tabular-nums">
          <div className="flex justify-between gap-2">
            <dt className="text-ink-secondary">
              {t.forecast} {props.through}
            </dt>
            <dd>
              {format(meter.forecast)} {budget > 0 && ` · ${pctMoved(meter.forecast / budget - 1)}`}
            </dd>
          </div>
          {meter.excess > 0 && (
            <div className="flex justify-between gap-2">
              <dt className="text-ink-secondary">{t.excess}</dt>
              <dd>
                <StatusBadge tone="neutral">{format(meter.excess)}</StatusBadge>
              </dd>
            </div>
          )}
          {(full ? ordered : ordered.slice(0, props.limit)).map((row) => (
            <div key={row.label} className="flex justify-between gap-2">
              <dt className="text-sm font-medium wrap-anywhere">{row.label}</dt>
              <dd>{format(row.amount)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </ChartCard>
  );
}
