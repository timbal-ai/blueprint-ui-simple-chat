import { ChartCard } from "@/house/charts/chart-card";
import { useStateMarks } from "@/house/charts/use-mark-reader";
import { minorCurrency, pct } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { bullet, busiest, type HostLoad } from "./meters";

export type { HostLoad } from "./meters";
export type LimitBarsProps = { label: string; className?: string } & (
  | { kind: "load"; hosts: readonly HostLoad[]; /** Fractions, like cpu and memory. */ alert: number }
  | { kind: "spend"; /** All amounts in minor units. */ spent: number; budget: number; forecast: number; currency?: string; workloads: readonly { label: string; amount: number }[] }
);

function Bar({ meter, thick }: { meter: ReturnType<typeof bullet>; thick?: boolean }) {
  return (
    <div aria-hidden className={cn("relative rounded-sm bg-fill", thick ? "my-5 h-4" : "h-2")}>
      <i className="chart-widen absolute inset-y-0 left-0 rounded-sm bg-ink-tertiary" style={{ width: meter.end }} />
      {meter.excess > 0 && <i className="absolute inset-y-0 rounded-r-sm bg-ink-secondary" style={{ left: meter.tick, right: `calc(100% - ${meter.end})` }} />}
      <i className="chart-widen absolute inset-y-0 left-0 rounded-sm bg-brand" style={{ width: meter.spent }} />
      {meter.excess > 0 && parseFloat(meter.spent) > parseFloat(meter.tick) && <i className="absolute inset-y-0 rounded-r-sm bg-danger-fill" style={{ left: meter.tick, right: `calc(100% - ${meter.spent})` }} />}
      <i className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-ink" style={{ left: meter.tick }} />
    </div>
  );
}

export function LimitBars(props: LimitBarsProps) {
  const t = words.work.reliability.limits;
  const sorted = props.kind === "load" ? busiest(props.hosts) : [];
  const { at, reader, mark } = useStateMarks(props.label, sorted.length * 2, i => {
    const item = sorted[Math.floor(i / 2)];
    const key = i % 2 ? "memory" : "cpu";
    return `${item.label}, ${t[key]}: ${pct(item[key])}`;
  });
  if (props.kind === "load") {
    const { hosts, alert } = props;
    const first = sorted[Math.floor((at ?? 0) / 2)];
    const metric = (at === null ? first && first.cpu >= first.memory : at % 2 === 0) ? "cpu" : "memory";
    return (
      <ChartCard title={props.label} note={`${t.alert} · ${pct(alert)}`} className={props.className}
        figure={first && pct(first[metric])}
        caption={first && `${first.label} · ${t[metric]}`}>
        {!hosts.length ? <PanelEmpty>{words.work.reliability.empty}</PanelEmpty> : (
          <div {...reader} className="chart-reader touch-pan-y rounded-lg">
          <table className="w-full table-fixed text-left tabular-nums">
            <thead className="hidden text-xs text-ink-secondary @lg:table-header-group">
              <tr>{[t.host, t.cpu, t.memory].map(label => <th key={label} className="pb-2 font-normal">{label}</th>)}</tr>
            </thead>
            <tbody>
              {sorted.map((host, i) => (
                <tr key={host.id} className="grid gap-1 border-t border-hairline py-3 @lg:table-row">
                  <th scope="row" className="pr-4 font-medium wrap-anywhere">{host.label}</th>
                  {(["cpu", "memory"] as const).map((key, j) => (
                    <td key={key} {...mark(2 * i + j)} className="chart-fade py-1 @lg:py-3 @lg:pr-4">
                      <div className="flex items-center gap-3">
                        <span className="w-16 text-xs text-ink-secondary @lg:hidden">{t[key]}</span>
                        <div className="flex-1"><Bar meter={bullet(host[key], alert, host[key], 1)} /></div>
                        <span className={cn("w-12 text-right", host[key] > alert && "text-danger")}>{pct(host[key])}</span>
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </ChartCard>
    );
  }
  const { spent, budget, forecast, workloads, currency } = props;
  const meter = bullet(spent, budget, forecast);
  const { format } = minorCurrency(currency);
  return (
    <ChartCard title={props.label} className={props.className} figure={format(spent)} caption={t.spent}>
      <Bar meter={meter} thick />
      <dl className="space-y-1.5">
        <div className="flex justify-between"><dt>{t.forecast}</dt><dd>{format(meter.forecast)}</dd></div>
        <div className="flex justify-between"><dt>{t.budget}</dt><dd>{format(budget)}</dd></div>
        {meter.excess > 0 && <div className="flex justify-between text-danger"><dt>{t.excess}</dt><dd>{format(meter.excess)}</dd></div>}
      </dl>
      {!!workloads.length && <h3 className="mt-4 border-t border-hairline pt-3 text-xs text-ink-secondary">{t.workloads}</h3>}
      <ul>{[...workloads].sort((a,b) => b.amount - a.amount).map(item => (
        <li className="mt-2 flex justify-between gap-3" key={item.label}><span className="wrap-anywhere">{item.label}</span>{format(item.amount)}</li>
      ))}</ul>
    </ChartCard>
  );
}
