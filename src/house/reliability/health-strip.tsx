import { ChartCard } from "@/house/charts/chart-card";
import { useStateMarks } from "@/house/charts/use-mark-reader";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { DottedMap, type DottedMapOutline } from "@/house/figures/dotted-map";
import { minutes, num } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import "@/styles/reliability-actions.css";
import { commit } from "./commit";
import { elapsed, readings, type HealthData } from "./health";

export type { HealthData, Service, Region, Connector, TableReading } from "./health";

export type HealthStripProps = HealthData & {
  label: string;
  className?: string;
  outline?: DottedMapOutline;
  /** Show the impact and recovery action for failed sources. */
  onReconnect?: (id: string) => void | Promise<void>;
};

export function HealthStrip(props: HealthStripProps) {
  const t = words.work.reliability.health;
  const items = readings(props);
  const healthy = items.filter(item => !item.rank).length;
  const summary = `${num(healthy)} / ${num(items.length)}`;
  const mapped = props.kind === "region" && props.outline;
  const { at, mark, reader } = useStateMarks(props.label, items.length, i =>
    [items[i].label, items[i].value, items[i].state, items[i].detail].filter(Boolean).join(", "));
  const selected = at === null ? null : items[at];
  return (
    <ChartCard title={props.label} className={cn("reliability-actions", props.className)}
      figure={selected ? selected.value ?? selected.state : items.length ? summary : undefined}
      caption={selected ? [selected.label, selected.value && selected.state].filter(Boolean).join(" · ") : t[props.kind]}>
      {!items.length ? <PanelEmpty>{words.work.reliability.empty}</PanelEmpty> : (
        <>
          <div {...reader} className="chart-reader chart-widen mb-2 flex touch-pan-y gap-0.5 rounded-sm">
            {items.map((item, i) => <div key={item.id} {...mark(i)} className="chart-fade flex-1 py-2">
              <i className={cn("block h-2 rounded-xs", ["bg-brand", "bg-ink-tertiary", "bg-destructive"][item.rank])} />
            </div>)}
          </div>
          <div className={cn(mapped && "grid items-center gap-4 @2xl:grid-cols-2")}>
            {mapped && props.kind === "region" && (
              <DottedMap outline={mapped} points={[...props.rows]} pitch={4} className="mx-auto w-full max-w-lg"
                callout={items[0].rank ? { pointId: items[0].id, title: items[0].label, detail: t.slow } : undefined} />
            )}
            <ul className={cn("grid gap-x-6", props.kind === "service" && "@lg:grid-cols-2 @3xl:grid-cols-3")}>
              {items.map(({ id, label, rank, detail, value, state, source }) => (
                <li key={id} className="border-t border-hairline py-2.5">
                  <div className="flex items-center gap-3">
                    {source?.logo}
                    <div className="min-w-0 flex-1 wrap-anywhere">
                      <p className="font-medium">{label}</p>
                      {detail && <p className="text-xs text-ink-secondary">{detail}</p>}
                    </div>
                    <div className={cn("text-right tabular-nums", rank === 2 ? "font-medium text-destructive" : rank === 1 && "text-ink-secondary")}>
                      {value}
                      <p className={cn("text-xs", !rank && "text-ink-secondary")}>{state}</p>
                    </div>
                  </div>
                  {source?.failure && props.kind === "source" && props.onReconnect && (
                    <div className="mt-4 space-y-3">
                      <p className="wrap-anywhere">{source.failure.message}</p>
                      <dl className="space-y-1 text-ink-secondary">
                        <div className="flex justify-between"><dt>{t.failed}</dt><dd>{minutes(elapsed(source.failure.since, props.now))}</dd></div>
                        <div className="flex justify-between"><dt>{t.missed}</dt><dd>{num(source.failure.missed)}</dd></div>
                        <div className="flex justify-between"><dt>{t.held}</dt><dd>{num(source.failure.held)}</dd></div>
                      </dl>
                      <ConfirmButton act={t.reconnect} title={t.ask(label)} onConfirm={() => commit(() => props.onReconnect!(id))} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </ChartCard>
  );
}
