import { Gauge } from "@/house/icons";
import { ChartCard } from "@/house/charts/chart-card";
import { useState } from "react";
import { ExpandRows } from "./frame";
import { Columns } from "./frame";
import { newest } from "./model";
import { num } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import type { Named } from "./model";
import { OutcomeRows, type Outcome } from "./outcome-log";

export interface PeriodScorecardProps {
  label: string;
  comparison: string;
  metrics: readonly (Named & {
    current: number;
    previous: number;
    series: readonly number[];
    formatDelta?: (value: number) => string;
    format: (value: number) => string;
  })[];
  total?: string;
  extra?: { label: string; value: string };
  exceptions?: { label: string; items: readonly Outcome[] };
  className?: string;
}

export function PeriodScorecard({ label, comparison, metrics, total, extra, exceptions, className }: PeriodScorecardProps) {
  const [all, setAll] = useState(false);
  const direction = (value: number) => (value > 0 ? "+" : value < 0 ? "−" : "");
  const say = words.work.delivery.score;
  return (
    <ChartCard
      title={label}
      titleMark={
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-hairline text-ink-secondary"
        >
          <Gauge className="size-5" />
        </span>
      }
      note={<span className="whitespace-normal">{comparison}</span>}
      actions={
        exceptions &&
        exceptions.items.length > 3 && (
          <ExpandRows
            expanded={all}
            toggle={() => setAll(!all)}
            label={
              all
                ? words.work.delivery.report.less
                : `${words.work.delivery.report.failed} · ${num(exceptions.items.length)}`
            }
          />
        )
      }
      className={`[&_h2]:whitespace-normal ${className ?? ""}`}
    >
      {!metrics.length ? (
        <PanelEmpty>{say.empty}</PanelEmpty>
      ) : (
        <>
          <dl className="-mx-4 grid @lg:grid-cols-2">
            {metrics.map((metric) => (
              <div key={metric.id} className="px-4 pb-4">
                <dt className="text-body text-ink-secondary">{metric.label}</dt>
                <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-figure font-medium tabular-nums">{metric.format(metric.current)}</p>
                    <p className="text-xs text-ink-secondary">
                      {direction(metric.current - metric.previous)}
                      {(metric.formatDelta ?? metric.format)(Math.abs(metric.current - metric.previous))} · {say.previous}{" "}
                      {metric.format(metric.previous)}
                    </p>
                  </div>
                  <div className="w-16 @lg:w-24">
                    <Columns values={metric.series} />
                  </div>
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {total && <p className="pb-2 text-ink-secondary">{total}</p>}
      {extra && (
        <p className="flex justify-between gap-2 border-t border-hairline py-3">
          {extra.label}
          <span className="font-medium">{extra.value}</span>
        </p>
      )}
      {!!exceptions?.items.length && (
        <>
          <h3 className="border-t border-hairline pt-3 text-heading font-medium">{exceptions.label}</h3>
          <div className="-mx-4">
            <OutcomeRows compact={!all} items={all ? exceptions.items : newest(exceptions.items).slice(0, 3)} />
          </div>
        </>
      )}
    </ChartCard>
  );
}
