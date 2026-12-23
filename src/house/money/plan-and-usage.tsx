import { Users, Database, Gauge, CreditCard, Layers } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";

import { useState } from "react";
import { NumberInput } from "@/stacks/ui/number-input";
import { Button } from "@/stacks/ui/button";
import { LOCALE, dayMonthYear, num, pct, minorCurrency } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Item, type Action, type Write, valid } from "./ledger";
import { Sheet, Row, Commit, Change } from "./parts";
import { Breakdown, Cadence, Period, type BillingPeriod } from "./billing-parts";
import type { Cycle } from "./change-plan";
export interface PlanAndUsageProps extends Account {
  renewal: string;
  seats: { used: number; limit: number; invited?: number };
  usage: readonly (Item & {
    used: number;
    limit: number;
    unit: string;
    parts?: readonly (Item & { amount: number })[];
    depleted?: string;
  })[];
  storage: readonly (Item & { gb: number })[];
  capacity?: number;
  onManage?: Write;
  billing?: {
    period: BillingPeriod;
    cycle: Cycle;
    monthly: number;
    annual: number;
    method: string;
    email: string;
    onSave: Action<{ cycle: Cycle; seats: number }>;
  };
}
export function PlanAndUsage({ renewal, seats, usage, storage, capacity, onManage, billing, currency, ...sheet }: PlanAndUsageProps) {
  const { billing: b, plan: p, common: c, usage: s } = words.work.money,
    { format } = minorCurrency(currency);
  const [draft, set] = useState<{ cycle: Cycle; seats: number }>();
  const v = draft ?? { cycle: billing?.cycle ?? "monthly", seats: seats.limit };
  const invite = seats.invited ?? 0,
    rate = billing?.[v.cycle] ?? 0,
    sum = storage.reduce((a, r) => a + r.gb, 0),
    dirty = v.seats !== seats.limit || v.cycle !== billing?.cycle;
  return (
    <Sheet
      {...sheet}
      header={
        <BlockHeader
          title={b.overview}
          mark={<Layers />}
          aside={
            <div className="flex max-w-full flex-wrap items-center gap-3">
              {" "}
              {billing && (
                <>
                  <Period period={billing.period} />
                  <Cadence value={v.cycle} onChange={(cycle) => set({ ...v, cycle })} />
                </>
              )}
            </div>
          }
          className="[&>div]:max-w-full"
        />
      }
    >
      <div className="flex flex-wrap items-center gap-x-10 gap-y-3 rounded-2xl border border-hairline p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-title font-semibold">
            {sheet.label}
            <StatusBadge progress="complete">{b.current}</StatusBadge>
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            {num(seats.limit)} {s.seats} · {s.renew} {dayMonthYear(renewal)}
          </p>
        </div>
        {billing && (
          <div>
            <span className="text-2xl font-medium">{format(v.cycle === "annual" ? Math.round(rate / 12) : rate)}</span>
            <span className="text-xs text-ink-secondary">
              {" "}
              · {b.perSeat} / {p.monthly}
            </span>
            {v.cycle === "annual" && (
              <p className="text-xs text-ink-secondary">
                {p.annual} · {format(rate)}
                {billing.monthly * 12 > rate && ` · ${b.savings} ${pct(1 - rate / (billing.monthly * 12))}`}
              </p>
            )}
          </div>
        )}
      </div>
      <div className="grid gap-3 @3xl:grid-cols-3">
        <div className="flex flex-col gap-2 rounded-2xl border border-hairline p-4">
          <Row
            label={
              <span className="text-heading font-medium text-ink">
                <Users className="mr-2 inline size-4" />
                {s.seats}
              </span>
            }
          >
            <StatusBadge>
              {num(seats.used)} / {num(v.seats)} {b.used}
            </StatusBadge>
          </Row>
          <Breakdown values={[seats.used - invite, invite]} max={v.seats} />
          <p className="text-xs text-ink-secondary">
            {b.members} {num(seats.used - invite)} · {b.invites} {num(invite)} · {b.free} {num(v.seats - seats.used)}
          </p>
          {billing && (
            <>
              <NumberInput
                locale={LOCALE}
                label={s.seats}
                min={seats.used}
                max={100000}
                hint={`${b.minimum} · ${num(seats.used)}`}
                value={v.seats}
                onValueChange={(seats) => set({ ...v, seats })}
              />
              <Row label={`${num(v.seats)} × ${format(rate)}`}>{format(rate * v.seats)}</Row>
              {v.cycle === "annual" && rate < billing.monthly * 12 && (
                <Row label={b.savings} detail={`${p.monthly} · ${format(Math.round((rate * v.seats) / 12))}`}>
                  {format((billing.monthly * 12 - rate) * v.seats)}
                </Row>
              )}
              <div className="border-t border-hairline">
                <Row label={c.next} detail={dayMonthYear(renewal)}>
                  {format(rate * v.seats)}
                </Row>
              </div>
              <div className="rounded-xl bg-surface-sunken p-3">
                <CreditCard className="mr-2 inline size-4" />
                {billing.method}
                <p className="text-xs text-ink-secondary">{billing.email}</p>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-end gap-2 pt-2 [&_footer]:border-0 [&_footer]:pt-0">
                <Button variant="ghost" disabled={!dirty} onClick={() => set(undefined)}>
                  {b.reset}
                </Button>
                <Commit
                  act={c.save}
                  context={`${num(v.seats)} ${s.seats} · ${p[v.cycle]} · ${format(rate * v.seats)}`}
                  disabled={!dirty || v.seats < seats.used || !valid(rate * v.seats)}
                  run={async () => {
                    await billing.onSave(v);
                    set(undefined);
                  }}
                />
              </div>
            </>
          )}
        </div>
        <div className="flex flex-col gap-3">
          {usage.map((x, i) => (
            <div key={x.id} className="flex flex-1 flex-col rounded-2xl border border-hairline p-4">
              <Row
                label={
                  <span className="flex items-center gap-2 text-heading font-medium text-ink">
                    {i ? <Layers className="size-4" /> : <Gauge className="size-4" />}
                    <span className="text-sm font-medium text-ink">{x.label}</span>
                  </span>
                }
                detail={b.shared}
              >
                <StatusBadge tone={x.limit > 0 && x.used / x.limit >= 0.8 ? "warning" : "neutral"}>
                  {x.limit ? pct(x.used / x.limit) : "—"} {b.used}
                </StatusBadge>
              </Row>
              <p className="mt-2">
                <span className="text-figure font-medium">{num(x.used, 2)}</span>
                <span className="text-body text-ink-secondary">
                  {" "}
                  / {num(x.limit, 2)} {x.unit}
                </span>
              </p>
              <Breakdown values={x.parts?.map((y) => y.amount) ?? [x.used]} max={x.limit} />
              <p className="mb-4 text-xs text-ink-secondary">{x.parts?.map((y) => `${y.label} ${num(y.amount)}`).join(" · ")}</p>
              {x.depleted && (
                <p>
                  {b.projected} {dayMonthYear(x.depleted)}
                </p>
              )}
              <p className="mt-auto pt-2 text-xs text-ink-secondary">
                {b.resets} · {dayMonthYear(renewal)}
              </p>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-hairline p-4">
          <Row
            label={
              <span className="text-heading font-medium text-ink">
                <Database className="mr-2 inline size-4" />
                {s.storage}
              </span>
            }
          >
            {onManage && <Change label={b.manage} run={onManage} />}
          </Row>
          <p className="mt-3">
            <span className="text-figure font-medium">{num(sum, 2)}</span>
            <span className="text-body text-ink-secondary">
              {" "}
              GB
              {capacity ? ` / ${num(capacity)} GB` : ""}
            </span>
          </p>
          <Breakdown values={storage.map((x) => x.gb)} max={capacity ?? sum} />
          {capacity && <Row label={`${num(capacity - sum, 2)} GB ${b.free}`}>{pct(sum / capacity)}</Row>}
          <div className="mt-3 space-y-1">
            {storage.map((x, i) => (
              <Row
                key={x.id}
                label={
                  <>
                    <span className="mr-2 inline-block size-2 rounded-full bg-ink" style={{ opacity: 1 - i / (storage.length + 1) }} />
                    <span className="text-sm font-medium text-ink">{x.label}</span>
                  </>
                }
              >
                {num(x.gb, 2)} GB <span className="inline-block w-12 text-end text-xs text-ink-secondary">{pct(x.gb / (sum || 1))}</span>
              </Row>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
