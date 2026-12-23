import { ChartCard } from "@/house/charts/chart-card";
import { Meter, Sparkline } from "@/house/figures/marks";
import { minutes } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { waiting, type Timed } from "./model";

export interface WaitingQueueProps {
  label: string;
  items: readonly (Timed & { detail: string; href?: string })[];
  now: string;
  targetMinutes: number;
  pace?: { label: string; value: string; history: readonly number[] };
  className?: string;
}

export function WaitingQueue({ label, items, now, targetMinutes, pace, className }: WaitingQueueProps) {
  const say = words.work.delivery.queue;
  const rows = waiting(items, now, targetMinutes);
  return (
    <ChartCard title={label} className={className} note={`${say.target} · ${minutes(targetMinutes)}`}
      figure={rows[0] && minutes(rows[0].age)} caption={rows[0]?.item.label}>
      {!items.length && <PanelEmpty>{say.empty}</PanelEmpty>}
      <ol className="divide-y divide-hairline">
        {rows.map(({ item, age, late }) => {
          const safeLink = safeHref(item.href);
          return (
            <li key={item.id} className="flex flex-col gap-x-4 gap-y-1.5 py-3 @md:flex-row @md:items-center">
              <div className="min-w-0 flex-1">
                {safeLink ? <a href={safeLink} className="inline-flex min-h-11 items-center rounded-md font-medium hover:underline focus-visible:shadow-(--shadow-focus)">{item.label}</a> : <p className="font-medium">{item.label}</p>}
                <p className="text-xs text-ink-secondary">{item.detail}</p>
              </div>
              <div className="flex items-center gap-3 @md:w-64">
                <Meter className="chart-widen flex-1" tone={late ? "warning" : "info"} value={targetMinutes > 0 ? age / targetMinutes : Number(late)} />
                <span className={`w-40 text-right tabular-nums ${late ? "text-warning" : "text-ink-secondary"}`}>{late && `${say.late} · `}{minutes(age)}</span>
              </div>
            </li>
          );
        })}
      </ol>
      {pace && <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline py-3">
        <div><p className="text-xs text-ink-secondary">{pace.label}</p>{pace.value}</div>
        <div className="chart-wipe w-24"><Sparkline tone="brand" values={[...pace.history]} /></div>
      </footer>}
    </ChartCard>
  );
}
