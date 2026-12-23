import { Layers, ArrowUp, ArrowRight, Check, TriangleAlert } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";

import { useId, useState } from "react";
import { minorCurrency, dayMonthYear, num, addDays } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Item, type Action, valid } from "./ledger";
import { Sheet, Row, Commit } from "./parts";
import { Cadence, Period, type BillingPeriod } from "./billing-parts";
export type Cycle = "monthly" | "annual";
export type Plan = Item &
  Record<Cycle, { price: number; today: number; credit?: number; effective?: string }> & {
    features: readonly string[];
    gains?: readonly number[];
    blocked?: readonly string[];
    detail?: string;
  };
export interface ChangePlanProps extends Account {
  plans: readonly Plan[];
  current: { id: string; cycle: Cycle };
  onChange: Action<{ id: string; cycle: Cycle; today: number }>;
  period?: BillingPeriod;
  seats?: number;
  renewal?: string;
  method?: string;
  comparison?: readonly { label: string; detail?: string }[];
}
export function ChangePlan({
  plans,
  current,
  onChange,
  period,
  seats = 1,
  renewal,
  method,
  comparison,
  currency,
  ...sheet
}: ChangePlanProps) {
  const { billing: b, plan: s, common: c, usage: u } = words.work.money,
    { format } = minorCurrency(currency);
  const group = useId();
  const [cycle, set] = useState(current.cycle),
    [id, pick] = useState("");
  const old = plans.find((x) => x.id === current.id),
    selected = plans.find((x) => x.id === id) ?? [...plans].reverse().find((x) => x.id !== current.id) ?? old;
  if (!selected) return <Sheet {...sheet}>{c.empty}</Sheet>;
  const { price, today, credit = 0 } = selected[cycle],
    active = old === selected && cycle === current.cycle;
  const savings = (selected.monthly.price * 12 - selected.annual.price) * seats;
  const effective = selected[cycle].effective ?? (today || credit ? period && addDays(period.start, period.elapsed) : renewal);
  const labels = comparison ?? Array.from({ length: Math.max(...plans.map((x) => x.features.length)) }, () => ({ label: "", detail: "" }));
  return (
    <Sheet
      {...sheet}
      header={
        <BlockHeader
          title={sheet.label}
          line={[old?.label, `${num(seats)} ${u.seats}`, renewal && `${u.renew} ${dayMonthYear(renewal)}`].filter(Boolean).join(" · ")}
          mark={<Layers />}
          aside={<div className="flex max-w-full flex-wrap items-center gap-3">{period && <Period period={period} />}</div>}
          className="[&>div]:max-w-full"
        />
      }
    >
      <div className="grid gap-4 @3xl:grid-cols-3">
        <div className="min-w-0 rounded-2xl border border-hairline p-1 @xl:p-3 @3xl:col-span-2">
          <div className="flex flex-wrap items-center gap-2 px-1 pb-3 pt-1">
            <Cadence value={cycle} onChange={set} />
            {savings > 0 && (
              <span className="text-xs text-success-text">
                {b.savings} · {format(savings)}
              </span>
            )}
            <span className="ml-auto text-xs text-ink-secondary">
              {b.perSeat} · {s.monthly}
            </span>
          </div>
          <div className="relative isolate">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 flex gap-1">
              <div className="hidden w-1/4 @xl:block" />
              {plans.map((x) => (
                <div key={x.id} className={x === selected ? "flex-1 rounded-xl bg-surface-sunken" : "flex-1"} />
              ))}
            </div>
            <div className="flex gap-1 border-b border-hairline">
              <div className="hidden w-1/4 @xl:block" />
              {plans.map((x) => (
                <label key={x.id} className="min-w-0 flex-1 cursor-pointer rounded-xl px-1 py-3 text-start hover:bg-fill @xl:px-2">
                  <span className="-mx-1 flex items-center justify-center gap-0.5 text-body font-medium tracking-tight @xl:mx-0 @xl:justify-start @xl:gap-1 @xl:text-sm @xl:tracking-normal">
                    <input
                      type="radio"
                      className="size-3.5 shrink-0 accent-brand @xl:size-4"
                      name={group}
                      aria-label={x.label}
                      checked={x === selected}
                      onChange={() => pick(x.id)}
                    />
                    {x.label}
                  </span>
                  <span className="mt-2 block text-heading font-medium @xl:text-figure">
                    {format(Math.round(x[cycle].price / (cycle === "annual" ? 12 : 1)))}
                  </span>
                  <span className="mb-2 block text-xs text-ink-secondary">
                    {x[cycle].price ? b.billed(format(x[cycle].price), cycle === "annual") : b.free}
                  </span>
                  <span className="text-xs text-ink-secondary">
                    {old === x ? <StatusBadge progress="complete">{s.current}</StatusBadge> : x.detail}
                  </span>
                </label>
              ))}
            </div>
            <div className="mt-2">
              {labels.map((x, i) => (
                <div key={i} className="flex flex-wrap gap-1 @xl:flex-nowrap">
                  <div className="w-full self-center px-1 pt-2 text-sm font-medium @xl:w-1/4 @xl:px-0 @xl:py-2">
                    {x.label}
                    <p className="text-xs font-normal text-ink-secondary">{x.detail}</p>
                  </div>
                  {plans.map((plan) => (
                    <div key={plan.id} className="min-w-0 flex-1 px-1 py-3 @xl:px-2">
                      {plan.features[i] ?? "—"}{" "}
                      {plan.gains?.includes(i) && <ArrowUp aria-label={b.gains} className="inline size-3.5 text-success-text" />}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div aria-live="polite" className="flex flex-col gap-3 rounded-2xl border border-hairline p-4 [&_footer]:mt-auto">
          <h3 className="text-heading font-medium">{b.summary}</h3>
          <div className="flex items-stretch gap-1.5">
            <div className="flex-1 rounded-xl bg-surface-sunken px-3 py-2 text-xs text-ink-secondary">
              {s.current}
              <p className="my-1 text-body font-medium text-ink">
                {old?.label} · {s[current.cycle]}
              </p>
              {old && format(old[current.cycle].price * seats)}
            </div>
            <ArrowRight className="size-4 self-center text-ink-secondary" />
            <div className="flex-1 rounded-xl border border-hairline px-3 py-2 text-xs text-ink-secondary">
              {b.selection}
              <p className="my-1 text-body font-medium text-ink">
                {selected.label} · {s[cycle]}
              </p>
              {format(price * seats)}
            </div>
          </div>
          {selected.blocked?.length ? (
            <p className="flex gap-2 rounded-xl bg-warning-chip p-3 text-warning-chip-on">
              <TriangleAlert className="size-4 shrink-0" />
              {b.incompatible}: {selected.blocked.join(", ")}
            </p>
          ) : (
            <p className="flex items-center gap-2 rounded-xl bg-success/10 p-3 text-success-text">
              <Check className="size-4" />
              {active ? b.unchanged : b.included}
            </p>
          )}
          {!active && <Row label={b.effective}>{effective ? dayMonthYear(effective) : b.today}</Row>}
          {!active && !!credit && (
            <>
              <Row label={selected.label}>{format(today + credit)}</Row>
              <Row label={b.credit} detail={period && `${b.remaining}: ${num(period.days - period.elapsed)}`}>
                {format(-credit)}
              </Row>
            </>
          )}
          <Row large label={s.today}>
            {format(active ? 0 : today)}
          </Row>
          <Row label={c.next} detail={renewal && dayMonthYear(renewal)}>
            {format(price * seats)}
          </Row>
          <p className="text-xs text-ink-secondary">{method}</p>
          <Commit
            act={active ? s.current : `${b.switchPlan} ${selected.label}`}
            context={`${selected.label} · ${s[cycle]}: ${format(price * seats)} · ${s.today}: ${format(today)}`}
            disabled={active || !!selected.blocked?.length || !valid(today) || !valid(price * seats)}
            run={() => onChange({ id: selected.id, cycle, today })}
          />
        </div>
      </div>
    </Sheet>
  );
}
