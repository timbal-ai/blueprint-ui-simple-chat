import { ChartCard } from "@/house/charts/chart-card";
import { Sparkline } from "@/house/figures/marks";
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
    format: (value: number) => string;
  })[];
  extra?: { label: string; value: string };
  exceptions?: { label: string; items: readonly Outcome[] };
  className?: string;
}

export function PeriodScorecard({ label, comparison, metrics, extra, exceptions, className }: PeriodScorecardProps) {
  const say = words.work.delivery.score;
  return (
    <ChartCard title={label} note={comparison} className={className}>
      {!metrics.length ? <PanelEmpty>{say.empty}</PanelEmpty> : <>
        <dl className="-mx-4 grid @lg:grid-cols-2">
          {metrics.map(metric => (
            <div key={metric.id} className="border-t border-hairline px-4 py-3 @lg:odd:border-r">
              <dt>{metric.label}</dt>
              <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="chart-figure font-medium tabular-nums">{metric.format(metric.current)}</p>
                  <p className="text-xs text-ink-secondary">{say.previous} {metric.format(metric.previous)}</p>
                </div>
                <div className="chart-wipe w-28"><Sparkline tone="brand" values={[...metric.series]} height={36} /></div>
              </dd>
            </div>
          ))}
        </dl>
      </>}
      {extra && <p className="flex justify-between gap-2 border-t border-hairline py-3">{extra.label}<span className="font-medium">{extra.value}</span></p>}
      {!!exceptions?.items.length && <>
        <h3 className="border-t border-hairline pt-3 font-medium">{exceptions.label}</h3>
        <div className="-mx-4"><OutcomeRows items={exceptions.items} /></div>
      </>}
    </ChartCard>
  );
}
