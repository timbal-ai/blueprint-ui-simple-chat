import { ChartCard } from "@/house/charts/chart-card";
import { useStateMarks } from "@/house/charts/use-mark-reader";
import { Meter } from "@/house/figures/marks";
import { dayMonth, daysBetween, num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { InfoTip } from "@/house/layout/info-tip";
import { Bullet } from "./frame";
import { projection, type Named } from "./model";

export interface UsageForecastProps {
  label: string;
  unit: string;
  /** Inclusive cycle dates and last fully counted day, YYYY-MM-DD. */
  from: string;
  through: string;
  to: string;
  alert: number;
  parts: readonly (Named & { amount: number })[];
  className?: string;
}

export function UsageForecast({ label, unit, from, through, to, alert, parts, className }: UsageForecastProps) {
  const say = words.work.delivery.usage;
  const { used, forecast, scale, reached, risk } = projection(parts.map(p => p.amount), daysBetween(from, through) + 1, daysBetween(from, to) + 1, alert);
  const rows = [...parts].sort((a, b) => b.amount - a.amount).map(part => {
    const amount = Math.max(0, part.amount);
    return { ...part, amount, share: used ? amount / used : 0 };
  });
  const { at, reader, mark } = useStateMarks(label, rows.length, i =>
    `${rows[i].label}: ${num(rows[i].amount)} ${unit}, ${pct(rows[i].share)}`);
  const selected = at === null ? null : rows[at];
  return (
    <ChartCard title={label} actions={<InfoTip label={label}>{say.hint}</InfoTip>} className={className}
      figure={`${num(selected?.amount ?? used)} ${unit}`}
      caption={selected ? `${selected.label} · ${pct(selected.share)}` : `${say.used} · ${dayMonth(from)} – ${dayMonth(through)}`}>
      <div className="pb-4">
        <p className="flex flex-wrap justify-between gap-2 text-ink-secondary">
          {say.forecast} · {dayMonth(to)}
          <span className="font-medium text-ink">{num(forecast)} {unit}</span>
        </p>
        <div className="chart-widen"><Bullet value={used / scale} forecast={(forecast ?? 0) / scale} marker={alert / scale} /></div>
        <div className="flex flex-wrap justify-between gap-1 text-xs text-ink-secondary">
          {say.alert} {num(alert)} {unit}
          {(reached || risk) && <span className="text-(--tone-warning-fg)">{reached ? say.reached : say.risk}</span>}
        </div>
      </div>
      {rows.length > 0 && <div {...reader} className="chart-reader touch-pan-y border-t border-hairline py-2">
        {rows.map((part, i) => (
          <div key={part.id} {...mark(i)} className="chart-fade flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
            <span className="min-w-0 flex-1 wrap-anywhere">{part.label}</span>
            <span>{num(part.amount)} {unit}</span>
            <Meter value={part.share} className="chart-widen order-last w-full @lg:order-none @lg:w-32" />
            <span className="w-12 text-right text-xs text-ink-secondary">{pct(part.share)}</span>
          </div>
        ))}
      </div>}
    </ChartCard>
  );
}
