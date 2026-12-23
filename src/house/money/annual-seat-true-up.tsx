import { Users } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";

import { useState } from "react";
import { Checkbox } from "@/stacks/ui/checkbox";
import { minorCurrency, num, dayMonthYear } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type Item, trueUp } from "./ledger";
import { Sheet, Row, Commit } from "./parts";
export interface AnnualSeatTrueUpProps extends Account {
  members: readonly (Item & { ending: boolean; endDate?: string; detail?: string })[];
  commitment: number;
  months: number;
  monthlyPrice: number;
  countDate?: string;
  review?: boolean;
  onCharge: Action<{ extra: number; months: number; amount: number; excluded?: string[] }>;
}
export function AnnualSeatTrueUp({
  members,
  commitment,
  months,
  monthlyPrice,
  countDate,
  review,
  onCharge,
  currency,
  ...sheet
}: AnnualSeatTrueUpProps) {
  const { seats: s, billing: b, common: c } = words.work.money,
    { format } = minorCurrency(currency);
  const [ids, set] = useState<string[]>([]);
  const ending = members.filter((x) => x.ending && (!countDate || !x.endDate || x.endDate < countDate));
  const excluded = ending.filter((x) => !review || ids.includes(x.id)).map((x) => x.id);
  const { active, extra, amount, ready } = trueUp(
    members.map((x) => ({ ending: excluded.includes(x.id) })),
    commitment,
    months,
    monthlyPrice,
  );
  return (
    <Sheet
      {...sheet}
      header={
        <BlockHeader
          title={b.seatTitle}
          mark={<Users />}
          line={sheet.label}
          state={
            <StatusBadge tone={extra ? "warning" : "neutral"}>
              {s.extra} · {num(extra)}
            </StatusBadge>
          }
        />
      }
    >
      <div className="space-y-3 rounded-xl bg-surface-sunken p-4">
        <Row label={<span className="text-heading font-medium text-ink">{b.count}</span>} detail={countDate && dayMonthYear(countDate)}>
          <span className="text-figure font-medium">{num(active)}</span>
          <span className="text-body text-ink-secondary"> / {num(commitment)}</span>
        </Row>
        {!!members.length && commitment <= members.length && (
          <div aria-hidden className="relative h-5 text-xs font-medium">
            <span
              className="absolute bottom-0 whitespace-nowrap"
              style={{
                left: `${(100 * commitment) / members.length}%`,
                transform: `translateX(-${(100 * commitment) / members.length}%)`,
              }}
            >
              {b.committed(num(commitment))}
            </span>
          </div>
        )}
        <div className="relative flex h-7 gap-1" aria-hidden>
          {members.length <= 100 ? (
            members.map((x, i) => (
              <span
                key={x.id}
                className={
                  i >= active
                    ? "flex-1 rounded border border-dashed border-ink-tertiary"
                    : i < commitment
                      ? "flex-1 rounded bg-ink/60"
                      : "flex-1 rounded bg-ink"
                }
              />
            ))
          ) : (
            <span className="bg-ink" style={{ width: `${(active / members.length) * 100}%` }} />
          )}
          {!!members.length && commitment <= members.length && (
            <span
              className="absolute -top-2 -bottom-1 -translate-x-1/2 border-l-2 border-brand"
              style={{ left: `${(100 * commitment) / members.length}%` }}
            />
          )}
        </div>
        <p className="flex flex-wrap gap-3 text-xs text-ink-secondary">
          <span>
            <span aria-hidden className="mr-1 inline-block size-2 rounded-sm bg-ink/60" />
            {s.commit} · {num(commitment)}
          </span>
          <span>
            <span aria-hidden className="mr-1 inline-block size-2 rounded-sm bg-ink" />
            {s.extra} · {num(extra)}
          </span>
          <span>
            <span aria-hidden className="mr-1 inline-block size-2 rounded-sm border border-dashed border-ink-tertiary" />
            {b.omitted} · {num(excluded.length)}
          </span>
        </p>
      </div>
      <div className="grid gap-4 @xl:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-xl bg-surface-sunken p-4">
          <h3 className="text-heading font-medium">{s.ending}</h3>
          <p className="text-xs text-ink-secondary">{ending.length ? b.exclude : c.empty}</p>
          {ending.map((x) => (
            <Checkbox
              key={x.id}
              label={x.label}
              description={[x.detail, x.endDate && dayMonthYear(x.endDate)].filter(Boolean).join(" · ")}
              disabled={!review}
              checked={excluded.includes(x.id)}
              onCheckedChange={(v) => set(v ? [...ids, x.id] : ids.filter((i) => i !== x.id))}
            />
          ))}
        </div>
        <div className="rounded-xl bg-surface-sunken p-4" aria-live="polite">
          <Row large label={b.preview}>
            {format(amount)}
          </Row>
          <div className="mt-3 border-t border-hairline pt-2">
            <Row label={b.members}>{num(members.length)}</Row>
            <Row label={b.omitted}>{num(-excluded.length)}</Row>
            <Row label={s.commit}>{num(-commitment)}</Row>
            <Row label={s.extra}>{num(extra)}</Row>
            <Row label={s.price} detail={s.months}>
              {format(monthlyPrice)} × {num(months)}
            </Row>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3 [&_footer]:border-0 [&_footer]:pt-0">
        <p className="text-ink-secondary">
          {b.invoice} {countDate && dayMonthYear(countDate)} · {num(extra)} × {format(monthlyPrice)} × {num(months)}
        </p>
        <Commit
          act={`${s.act} ${format(amount)}`}
          context={`${sheet.label} · ${num(extra)} × ${format(monthlyPrice)} × ${num(months)}`}
          disabled={!ready}
          run={() => onCharge({ extra, months, amount, ...(review ? { excluded } : {}) })}
        />
      </div>
    </Sheet>
  );
}
