import { StatusBadge } from "@/house/state/status-badge";
import { Stopwatch } from "@/house/icons";
import { ChartCard } from "@/house/charts/chart-card";
import { useStateMarks } from "@/house/charts/use-mark-reader";
import { useState } from "react";
import { Button } from "@/stacks/ui/button";
import { addDays, dayMonth, daysBetween, num, pct } from "@/house/format";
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
  allowance?: number;
  billing?: { label: string; detail: string };
  parts: readonly (Named & { amount: number })[];
  className?: string;
}

export function UsageForecast({
  label,
  unit,
  from,
  through,
  to,
  alert,
  allowance,
  billing,
  parts,
  className,
}: UsageForecastProps) {
  const say = words.work.delivery.usage;
  const {
    used,
    forecast,
    scale: base,
    reached,
    risk,
  } = projection(
    parts.map((p) => p.amount),
    daysBetween(from, through) + 1,
    daysBetween(from, to) + 1,
    alert,
  );
  const [open, setOpen] = useState(false);
  const scale = Math.max(base, allowance ?? 0);
  const ratio = (amount: number) => (allowance && allowance > 0 ? pct(amount / allowance) : `${num(amount)} ${unit}`);
  const crossing =
    used > 0 && risk && !reached ? addDays(from, Math.ceil((alert * (daysBetween(from, through) + 1)) / used) - 1) : null;
  const rows = [...parts]
    .sort((a, b) => b.amount - a.amount)
    .map((part) => {
      const amount = Math.max(0, part.amount);
      return { ...part, amount, share: used ? amount / used : 0 };
    });
  const { at, reader, mark } = useStateMarks(
    label,
    rows.length,
    (i) => `${rows[i].label}: ${num(rows[i].amount)} ${unit}, ${pct(rows[i].share)}`,
  );
  const selected = at === null ? null : rows[at];
  return (
    <ChartCard
      title={label}
      titleMark={
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-hairline text-ink-secondary"
        >
          <Stopwatch className="size-5" />
        </span>
      }
      note={
        <span className="whitespace-normal">{`${dayMonth(from)} – ${dayMonth(to)} · ↻ ${dayMonth(addDays(to, 1))}`}</span>
      }
      actions={
        <>
          {billing && (
            <Button
              size="sm"
              className="max-sm:min-h-11!"
              variant="outline"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {billing.label}
            </Button>
          )}
          <InfoTip label={label}>{say.hint}</InfoTip>
        </>
      }
      className={`[&_h2]:whitespace-normal ${className ?? ""}`}
      figure={
        <>
          <span className="text-display">{num(selected?.amount ?? used)}</span>{" "}
          <span className="text-body font-normal text-ink-secondary">{unit}</span>
        </>
      }
      caption={
        selected
          ? `${selected.label} · ${pct(selected.share)}`
          : `${say.used} · ${ratio(used)}${allowance ? ` / ${num(allowance)} ${unit}` : ""}`
      }
    >
      {billing && open && <p className="mb-3 rounded-xl bg-surface-sunken p-3">{billing.detail}</p>}
      <div className="pb-4">
        <p className="flex flex-wrap justify-between gap-2 text-ink-secondary">
          {say.forecast} · {dayMonth(to)}
          <span className="font-medium text-ink">
            {num(forecast)} {unit}
          </span>
        </p>
        <div>
          <Bullet
            value={used / scale}
            forecast={(forecast ?? 0) / scale}
            marker={alert / scale}
            markerLabel={`${say.alert} ${ratio(alert)}${crossing ? ` · ≈ ${dayMonth(crossing)}` : ""}`}
          />
        </div>
        <div className="flex flex-wrap justify-between gap-1 text-xs text-ink-secondary">
          <span>
            {say.forecast} {forecast !== null && ratio(forecast)}
          </span>
          {(reached || risk) && (
            <StatusBadge tone={reached ? "warning" : "neutral"}>{reached ? say.reached : say.risk}</StatusBadge>
          )}
        </div>
      </div>
      {rows.length > 0 && (
        <div {...reader} className="chart-reader touch-pan-y border-t border-hairline py-2">
          {rows.map((part, i) => (
            <div
              key={part.id}
              {...mark(i)}
              className="chart-fade flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 py-1 @lg:min-h-9"
            >
              <span className="min-w-0 flex-1 text-sm font-medium wrap-anywhere">{part.label}</span>
              <span>
                {num(part.amount)} {unit}
              </span>
              <div className="hidden w-32 @lg:block">
                <Bullet value={part.share} />
              </div>
              <span className="w-12 text-right text-xs text-ink-secondary">{pct(part.share)}</span>
            </div>
          ))}
        </div>
      )}
    </ChartCard>
  );
}
