import { Disclosure, ReliabilityBlock, Tile, ReadingBadge } from "./marks";
import { Gauge, Globe, Database, Link, Refresh, FileText } from "@/house/icons";
import { useState } from "react";

import { Check, TriangleAlert } from "@/house/icons";
import { dateTime, time, pctMoved } from "@/house/format";
import { Wash } from "./wash";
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
import { elapsed, readings, type Connector, type HealthData } from "./health";

export type { HealthData, Service, Region, Connector, TableReading } from "./health";

export type HealthStripProps = HealthData & {
  label: string;
  note?: string;
  limit?: number;
  className?: string;
  outline?: DottedMapOutline;
  /** Show the impact and recovery action for failed sources. */
  onReconnect?: (id: string) => void | Promise<void>;
};

export function HealthStrip(props: HealthStripProps) {
  const t = words.work.reliability.health;
  const items = readings(props);
  const healthy = items.filter((item) => !item.rank).length;
  const [expanded, show] = useState(false);
  const m = words.work.reliability.monitor;
  const { kind, label, note, className } = props;
  const limit = Math.max(items.length - healthy, props.limit ?? items.length);
  const visible = expanded ? items : items.slice(0, limit);
  const toggle = (text: string) => <Disclosure label={text} open={expanded} onChange={show} />;
  const { at, mark, reader } = useStateMarks(label, items.length, (i) =>
    [items[i].label, items[i].value, items[i].state, items[i].detail].filter(Boolean).join(", "),
  );
  const selected = at === null ? null : items[at];
  const styles = cn("reliability-actions @container", className);
  const failure = (source: Connector) => {
    const problem = source.failure;
    if (!problem || props.kind !== "source" || !props.onReconnect) return null;
    const reconnect = props.onReconnect;
    return (
      <div className="grid items-center gap-4 rounded-xl border border-hairline bg-surface-sunken p-4 @xl:grid-cols-2">
        <div>
          <p className="mb-3 flex flex-wrap items-baseline gap-2 text-ink-secondary">
            <span>{t.failed}</span>
            {minutes(elapsed(problem.since, props.now))
              .split(" ")
              .map((part, index) => (
                <span key={index} className={index % 2 ? "text-body" : "text-display font-medium tabular-nums text-ink"}>
                  {part}
                </span>
              ))}
            <ReadingBadge rank={2}>{t.broken}</ReadingBadge>
          </p>
          <ConfirmButton act={t.reconnect} title={t.ask(source.label)} onConfirm={() => commit(() => reconnect(source.id))} />
        </div>
        <dl className="space-y-1">
          {[
            [m.error, problem.message],
            [t.last, source.lastSync ? dateTime(source.lastSync) : t.never],
            [t.missed, [num(problem.missed), source.interval && minutes(source.interval)].filter(Boolean).join(" · ")],
            [t.held, num(problem.held)],
          ].map(([title, value]) => (
            <div key={title} className="grid grid-cols-2 gap-3 @xl:flex">
              <dt className="shrink-0 text-ink-secondary @xl:w-32">{title}</dt>
              <dd className="font-medium wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  };
  const one = items.length === 1 && items[0].source;
  if (one && one.failure && props.onReconnect)
    return (
      <ReliabilityBlock
        title={label}
        mark={<Refresh />}
        className={styles}
        line={<>{one.label} · {m.since} <time className="inline-block" dateTime={one.failure.since}>{dateTime(one.failure.since)}</time></>}
        aside={<Disclosure label={m.logs} icon={FileText} open={expanded} onChange={show} />}
      >
        {failure(one)}
        {expanded && (
          <ol className="mt-4 border-t border-hairline pt-3 text-ink-secondary">
            {one.failure.log?.length ? (
              one.failure.log.map((entry) => (
                <li key={entry.at}>
                  {dateTime(entry.at)} · {entry.message}
                </li>
              ))
            ) : (
              <li>{one.failure.message}</li>
            )}
          </ol>
        )}
      </ReliabilityBlock>
    );
  const source = kind === "source";
  const region = kind === "region";
  const table = kind === "table";
  const tones = ["reliability-up", "reliability-slow", "reliability-down"];
  return (
    <ChartCard
      title={label}
      titleMark={<Tile icon={region ? Globe : table ? Database : source ? Link : Gauge} />}
      className={styles}
      note={note}
      actions={limit < items.length ? toggle(m.all) : region || kind === "service" ? toggle(region ? m.results : m.status) : undefined}
    >
      {!items.length ? (
        <PanelEmpty>{words.work.reliability.empty}</PanelEmpty>
      ) : (
        <>
          <div className="mb-2 flex flex-wrap items-baseline gap-x-2">
            <span className="text-display font-medium tabular-nums">{num(table ? items.length - healthy : healthy)}</span>
            <span className="text-body text-ink-secondary">{t.summary[kind](num(items.length))}</span>
            {region && healthy < items.length && (
              <ReadingBadge rank={1}>
                {num(items.length - healthy)} {t.slow}
              </ReadingBadge>
            )}
            {selected && (
              <span className="ml-auto text-xs">
                {selected.label} · {selected.value} {selected.state}
              </span>
            )}
          </div>
          {region && props.outline && (
            <DottedMap
              outline={props.outline}
              points={props.rows.map((r) => ({ ...r, live: r.median <= r.target }))}
              pitch={3.6}
              pointSize={9}
              dot={1.85}
              className="reliability-map mx-auto mb-3 w-full max-w-2xl"
              label={label}
            />
          )}
          {!table && !region && (
            <div
              {...reader}
              className="chart-reader chart-widen mb-1 flex min-h-11 touch-pan-y items-center gap-1 rounded-sm sm:min-h-8"
            >
              {items.map((item, i) => (
                <div key={item.id} {...mark(i)} style={{ opacity: 1 }} className="chart-fade flex h-11 flex-1 items-center">
                  <i
                    className={cn(
                      "relative block w-full rounded-sm",
                      source ? "h-5" : item.rank ? "h-3" : "h-2",
                      at === i && "outline-2 outline-offset-2 outline-brand",
                      tones[item.rank],
                    )}
                  >
                    <Wash />
                  </i>
                </div>
              ))}
            </div>
          )}
          {!table && (
            <div className="mb-3 flex flex-wrap gap-4 text-xs text-ink-secondary">
              {(source ? [t.current, t.late, t.broken] : region ? [t.up, t.slow] : [t.up, t.slow, t.down]).map((state, i) => (
                <span className="flex items-center gap-1.5" key={state}>
                  <i className={cn("size-2 rounded-sm", "bg-current", tones[i])} />
                  {state} {num(items.filter((item) => item.rank === i).length)}
                </span>
              ))}
            </div>
          )}
          {table && (
            <div className="hidden items-center gap-3 px-2 py-2 text-right text-xs text-ink-secondary @lg:flex">
              <span className="flex-1 text-left">{m.name}</span>
              <span className="w-28">{m.age}</span>
              <span className="w-20">{t.sla}</span>
              <span className="w-20">{m.state}</span>
            </div>
          )}
          <ul className={cn("grid gap-x-4 gap-y-1", !table && "@lg:grid-cols-2", !table && !source && "@3xl:grid-cols-3")}>
            {visible.map(({ id, label, rank, value, state, source: connector, context }) => {
              const row = props.rows.find((r) => r.id === id)!;
              const Mark = rank ? TriangleAlert : Check;
              return (
                <li
                  key={id}
                  className={cn(
                    "min-w-0 rounded-lg px-2 hover:bg-fill",
                    rank > 0 && "bg-surface-sunken",
                    kind === "service" ? "py-1" : "py-2",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums @lg:gap-x-3">
                    {connector ? (
                      (connector.logo ?? <Tile icon={Link} />)
                    ) : table ? (
                      <Database className="hidden size-4 text-ink-secondary @lg:block" />
                    ) : (
                      <Mark aria-hidden className={cn("size-4 shrink-0", tones[rank])} />
                    )}
                    <div className={cn("min-w-0 flex-1 wrap-anywhere", table && "basis-full @lg:basis-0")}>
                      <p className="text-sm font-medium text-ink">{label}</p>
                      {context && (
                        <p className="text-xs text-ink-secondary">
                          {context}
                          {connector?.interval && ` · ${minutes(connector.interval)}`}
                        </p>
                      )}
                      {region && "usual" in row && (
                        <p className="text-xs text-ink-secondary">
                          {t.usual} · {num(row.usual)} ms
                        </p>
                      )}
                    </div>
                    {table && "updated" in row && (
                      <>
                        <span className="mr-auto text-right @lg:mr-0 @lg:w-28">
                          {row.updated ? minutes(elapsed(row.updated, props.now)) : t.never}
                        </span>
                        <span className="text-right text-ink-secondary @lg:w-20">
                          <span className="@lg:hidden">{t.sla} </span>
                          {minutes(row.slaMinutes)}
                        </span>
                      </>
                    )}
                    {connector && (
                      <div className="text-right">
                        {connector.lastSync ? time(connector.lastSync) : t.never}
                        <p className="mt-0.5 text-xs">
                          <ReadingBadge rank={rank}>
                            {rank === 1 && value} {state}
                          </ReadingBadge>
                        </p>
                      </div>
                    )}
                    {region && "median" in row && (
                      <div className="text-right">
                        {num(row.median)} ms
                        <p className="text-xs text-ink-secondary">
                          {rank ? (
                            <ReadingBadge rank={rank}>
                              {state}
                              {row.usual > 0 && ` · ${pctMoved(row.median / row.usual - 1)}`}
                            </ReadingBadge>
                          ) : (
                            row.usual > 0 && pctMoved(row.median / row.usual - 1)
                          )}
                        </p>
                      </div>
                    )}
                    {(table || (kind === "service" && rank > 0)) && (
                      <span
                        className={cn(
                          "text-right text-xs",
                          table && "@lg:w-20",
                          rank ? "font-medium text-danger" : "text-ink-secondary",
                        )}
                      >
                        <ReadingBadge rank={rank}>{state}</ReadingBadge>
                      </span>
                    )}
                    {kind === "service" && <span className="text-xs text-ink-secondary">{value}</span>}
                  </div>
                  {connector?.failure && props.onReconnect && failure(connector)}
                  {expanded && "target" in row && (
                    <p className="pl-7 text-xs text-ink-secondary">
                      {m.target} · {num(row.target)} ms
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          {visible.length < items.length && (
            <p className="mt-1 text-xs text-ink-secondary">
              {num(items.length - visible.length)} {m.more} · {t[kind]}
            </p>
          )}
        </>
      )}
    </ChartCard>
  );
}
