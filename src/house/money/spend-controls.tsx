import { Gauge } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";

import { useId, useState } from "react";
import { ChartWash } from "@/house/charts/chart-fill";
import { Button } from "@/stacks/ui/button";
import { NumberInput } from "@/stacks/ui/number-input";
import { Switch } from "@/stacks/ui/switch";
import { Select } from "@/house/controls/select";
import { SettingsRow } from "@/house/controls/settings-row";
import { dayMonth, addDays, minorCurrency, pct, num, LOCALE } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type Item, valid } from "./ledger";
import { Sheet, Row, Change } from "./parts";
import { Period, Breakdown, type BillingPeriod } from "./billing-parts";
export interface SpendingRule {
  limit: number;
  alertPercent: number | null;
  alerts?: readonly number[];
  pause?: boolean;
}
export interface SpendControlsProps extends Account {
  rule: SpendingRule;
  spent: number;
  forecast: number;
  onSave: Action<SpendingRule>;
  period?: BillingPeriod;
  history?: readonly number[];
  presets?: readonly number[];
  email?: string;
  meters?: readonly (Item & { icon?: React.ReactNode; detail: string; spent: number; forecast: number })[];
}
export function SpendControls({
  rule,
  spent,
  forecast,
  onSave,
  currency,
  period,
  history = [],
  presets = [],
  meters = [],
  email,
  ...sheet
}: SpendControlsProps) {
  const { billing: b, spend: s, common: c } = words.work.money,
    { unit, format } = minorCurrency(currency),
    gradient = useId();
  const [draft, set] = useState<SpendingRule>(),
    [cursor, move] = useState<number>();
  const v = draft ?? rule,
    { limit, alerts, alertPercent } = v,
    options = [...new Set([50, 75, 90, ...(alerts ?? (alertPercent ? [alertPercent] : []))])].sort((a, b) => a - b);
  const days = Math.max(1, period?.days ?? 30),
    elapsed = Math.min(days, Math.max(1, period?.elapsed ?? history.length)),
    scale = Math.max(forecast, limit, spent, 1) * 1.1;
  const values = Array.from({ length: days + 1 }, (_, i) =>
    i === 0
      ? 0
      : i < elapsed
        ? (history[i - 1] ?? Math.round((spent * i) / elapsed))
        : i === elapsed
          ? spent
          : Math.round(spent + ((forecast - spent) * (i - elapsed)) / (days - elapsed)),
  );
  const point = (i: number) => `${(i / days) * 600},${180 - (180 * values[i]) / scale}`,
    past = values
      .slice(0, elapsed + 1)
      .map((_, i) => point(i))
      .join(" ");
  const date = (i: number) => (period ? dayMonth(addDays(period.start, Math.max(0, i - 1))) : num(i));
  const when = (n: number) => values.findIndex((x) => x >= n);
  const changed = JSON.stringify(v) !== JSON.stringify(rule);
  return (
    <Sheet
      {...sheet}
      header={
        <BlockHeader
          title={b.spendTitle}
          line={sheet.label}
          mark={<Gauge />}
          aside={<div className="flex max-w-full flex-wrap items-center gap-3"> {period && <Period period={period} />}</div>}
          className="[&>div]:max-w-full"
        />
      }
      className={`${sheet.className ?? ""} max-sm:[&_button[role=switch]]:relative max-sm:[&_button[role=switch]]:after:absolute max-sm:[&_button[role=switch]]:after:-inset-3`}
    >
      <div className="grid gap-4 @3xl:grid-cols-3">
        <div className="space-y-5 rounded-2xl border border-hairline p-4 @3xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-heading font-medium">
                {s.forecast} · {date(days)}
              </h3>
              <span className="text-xs text-ink-secondary">
                {forecast > limit
                  ? `${b.forecast}: ${format(forecast - limit)} · ${date(when(limit))}`
                  : `${c.balance}: ${format(limit - forecast)}`}
              </span>
            </div>
            <StatusBadge tone={forecast > limit ? "warning" : "neutral"}>{forecast > limit ? b.forecast : b.onTrack}</StatusBadge>
          </div>
          <div className="grid grid-cols-2 gap-3 @lg:grid-cols-4">
            {[
              [s.used, format(spent), `${b.daily} · ${format(Math.round(spent / elapsed))}`],
              [s.forecast, format(forecast), `${b.remaining} · ${num(days - elapsed)}`],
              [s.limit, format(limit), `${b.period} · ${format(rule.limit)}`],
              [b.max, format(v.pause ? Math.min(forecast, limit) : forecast), b.apart],
            ].map(([label, value, detail]) => (
              <div key={label} className="text-xs text-ink-secondary">
                <p>{label}</p>
                <p className="my-1 text-figure font-medium text-ink data-[limit=true]:text-2xl" data-limit={label === s.limit}>
                  {value}
                </p>
                {detail}
              </div>
            ))}
          </div>
          <div>
            <p className="text-xs">
              {(cursor ?? elapsed) === elapsed && `${b.today} · `}
              {date(cursor ?? elapsed)} · {format(values[cursor ?? elapsed])}
            </p>
            <div className="mt-5 flex items-stretch gap-2 pb-2">
              <div className="grid grid-rows-4 text-end text-xs text-ink-secondary">
                {[3, 2, 1, 0].map((tick) => (
                  <span key={tick} className="translate-y-1/2 self-end">
                    {format(Math.round((tick * scale) / 4))}
                  </span>
                ))}
              </div>
              <div className="relative h-44 min-w-0 flex-1">
                <svg
                  viewBox="0 0 600 180"
                  preserveAspectRatio="none"
                  className="size-full overflow-visible text-ink"
                  role="slider"
                  tabIndex={0}
                  aria-label={s.forecast}
                  aria-valuenow={cursor ?? elapsed}
                  aria-valuemin={1}
                  aria-valuemax={days}
                  aria-valuetext={`${date(cursor ?? elapsed)} ${format(values[cursor ?? elapsed])}`}
                  onKeyDown={(e) => {
                    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                      e.preventDefault();
                      move(Math.max(1, Math.min(days, (cursor ?? elapsed) + (e.key === "ArrowLeft" ? -1 : 1))));
                    }
                  }}
                  onPointerMove={(e) => {
                    const box = e.currentTarget.getBoundingClientRect();
                    move(Math.max(1, Math.min(days, Math.round(((e.clientX - box.left) / box.width) * days))));
                  }}
                  onPointerLeave={() => move(undefined)}
                >
                  <defs>
                    <ChartWash id={gradient} />
                  </defs>
                  {[45, 90, 135, 180].map((y) => (
                    <line key={y} x2="600" y1={y} y2={y} stroke="currentColor" opacity=".1" />
                  ))}
                  <line x1={(elapsed * 600) / days} x2={(elapsed * 600) / days} y2="180" stroke="currentColor" opacity=".22" />
                  <polygon points={`0,180 ${past} ${(elapsed / days) * 600},180`} fill={`url(#${gradient})`} />
                  <polyline points={past} fill="none" stroke="currentColor" strokeWidth="2" />
                  <line
                    x1={(elapsed / days) * 600}
                    y1={180 - (180 * spent) / scale}
                    x2="600"
                    y2={180 - (180 * forecast) / scale}
                    stroke="currentColor"
                    strokeDasharray="5 5"
                  />
                  <line
                    x2="600"
                    y1={180 - (180 * limit) / scale}
                    y2={180 - (180 * limit) / scale}
                    stroke="currentColor"
                    strokeDasharray="8 4"
                  />
                  <line
                    x1={((cursor ?? elapsed) * 600) / days}
                    x2={((cursor ?? elapsed) * 600) / days}
                    y2="180"
                    stroke="currentColor"
                    opacity=".3"
                  />
                </svg>
                <span className="pointer-events-none absolute left-0 bg-card px-1 text-xs" style={{ bottom: `${(100 * limit) / scale}%` }}>
                  {format(limit)}
                </span>
                <span
                  className="pointer-events-none absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-ink"
                  style={{ left: `${(100 * elapsed) / days}%`, bottom: `${(100 * spent) / scale}%` }}
                />
                {(alerts ?? (alertPercent ? [alertPercent] : [])).map((a) => {
                  const i = when((a * limit) / 100);
                  if (i < 0 || !limit) return null;
                  return (
                    <span
                      key={a}
                      className="pointer-events-none absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-ink"
                      style={{ left: `${(100 * i) / days}%`, bottom: `${(100 * values[i]) / scale}%` }}
                    >
                      <span
                        className={`absolute whitespace-nowrap text-xs ${i > days * 0.9 ? "right-0" : "left-1/2 -translate-x-1/2"} ${a === 75 ? "top-full" : "bottom-full"}`}
                      >
                        {pct(a / 100)}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-between text-xs text-ink-secondary">
              {[1, elapsed, days].map((i, j) => (
                <span key={j}>{date(i)}</span>
              ))}
            </div>
          </div>
          {meters.length > 0 && (
            <div className="border-t border-hairline pt-4">
              <h3 className="flex flex-wrap justify-between gap-2 pb-3 text-heading font-medium">
                {b.meters}
                <span className="text-xs font-normal text-ink-secondary">
                  ● {s.used} · ○ {s.forecast}
                </span>
              </h3>
              {meters.map((x) => (
                <div key={x.id} className="grid grid-cols-2 items-center gap-x-2 py-1 @md:grid-cols-3">
                  <div className="flex items-center gap-2">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-sunken [&_svg]:size-4">
                      {x.icon ?? <Gauge />}
                    </span>
                    <div>
                      <span className="text-sm font-medium text-ink">{x.label}</span>
                      <p className="text-xs text-ink-secondary">{x.detail}</p>
                    </div>
                  </div>
                  <div className="order-last col-span-2 @md:order-none @md:col-span-1">
                    <Breakdown values={[x.spent, x.forecast - x.spent]} max={limit} />
                  </div>
                  <div className="text-end">
                    {format(x.forecast)}
                    <p className="text-xs text-ink-secondary">
                      {s.used} · {format(x.spent)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <div className="space-y-3 rounded-2xl border border-hairline p-4">
            <NumberInput
              locale={LOCALE}
              label={s.limit}
              value={limit / unit}
              min={0}
              step={1 / unit}
              formatOptions={{ maximumFractionDigits: Math.log10(unit) }}
              onValueChange={(value) => set({ ...v, limit: Math.round(value * unit) })}
              error={limit < spent ? c.over : undefined}
            />
            <div className="flex flex-wrap gap-1">
              {presets.map((n) => (
                <Button key={n} variant={n === limit ? "outline" : "ghost"} size="sm" onClick={() => set({ ...v, limit: n })}>
                  {num(n / unit)}
                </Button>
              ))}
            </div>
            {v.pause !== undefined && (
              <div className="[&_.settings-choice]:px-0">
                <SettingsRow
                  variant="switch"
                  label={b.pause}
                  description={b.limitHint}
                  checked={v.pause}
                  onCheckedChange={(pause) => set({ ...v, pause })}
                />
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-hairline p-4">
            <Row label={<span className="text-heading font-medium text-ink">{b.alerts}</span>}>{email}</Row>
            {alerts ? (
              options.concat(100).map((a) => {
                const amount = Math.round((limit * a) / 100),
                  i = when(amount);
                return (
                  <Row
                    key={a}
                    label={`${pct(a / 100)} · ${format(amount)}`}
                    detail={i < 0 ? "—" : `${i <= elapsed ? b.sent : b.expected} ${date(i)}`}
                  >
                    {a === 100 ? (
                      b.always
                    ) : (
                      <Switch
                        aria-label={`${s.alert} ${pct(a / 100)}`}
                        checked={alerts.includes(a)}
                        onCheckedChange={(on) => {
                          const list = options.filter((x) => (x === a ? on : alerts.includes(x)));
                          set({ ...v, alerts: list, alertPercent: list[0] ?? null });
                        }}
                      />
                    )}
                  </Row>
                );
              })
            ) : (
              <>
                <Select
                  label={s.alert}
                  value={String(alertPercent ?? 0)}
                  options={[{ label: s.off, value: "0" }, ...options.map((n) => ({ label: pct(n / 100), value: String(n) }))]}
                  onValueChange={(n) => set({ ...v, alertPercent: Number(n) || null })}
                />
                {alertPercent && <Row label={s.threshold}>{format(Math.round((limit * alertPercent) / 100))}</Row>}
              </>
            )}
          </div>
          <div className="mt-auto flex justify-end gap-2">
            <Button variant="ghost" disabled={!changed} onClick={() => set(undefined)}>
              {b.reset}
            </Button>
            <Change
              primary
              label={c.save}
              disabled={!changed || !valid(limit) || limit < spent}
              run={async () => {
                await onSave(v);
                set(undefined);
              }}
              undo={() => onSave(rule)}
            />
          </div>
        </div>
      </div>
    </Sheet>
  );
}
