import { Calendar, CreditCard } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";

import { useState } from "react";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { Button } from "@/stacks/ui/button";
import { dayMonth, dayMonthYear, minorCurrency } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type Due, valid } from "./ledger";
import { Row, Sheet, Commit } from "./parts";
export interface SubscriptionPauseCalendarProps extends Account {
  charges: readonly Due[];
  savedSkip?: number;
  method?: string;
  onPause: Action<{ skip: string[]; resume: Due }>;
}
export function SubscriptionPauseCalendar({ charges, savedSkip = 0, method, currency, onPause, ...sheet }: SubscriptionPauseCalendarProps) {
  const { pause: s, common: c, billing: b } = words.work.money,
    { format } = minorCurrency(currency);
  const [draft, set] = useState<number>(),
    n = draft ?? savedSkip,
    next = charges[n],
    changed = n !== savedSkip;
  return (
    <Sheet
      {...sheet}
      header={
        <BlockHeader
          title={b.skipTitle}
          mark={<Calendar />}
          line={charges[0] ? `${sheet.label} · ${charges[0].label} · ${format(charges[0].amount)}` : sheet.label}
          state={<StatusBadge progress={savedSkip ? "partial" : "complete"}>{savedSkip ? b.paused : b.active}</StatusBadge>}
        />
      }
    >
      {!next ? (
        c.missing
      ) : (
        <>
          <div className="grid items-start gap-4 @xl:grid-cols-2">
            <div className="space-y-4">
              <RadioGroup
                label={s.count}
                description={b.skipHint}
                layout="cards"
                value={String(n)}
                options={charges
                  .slice(0, 3)
                  .map((x, i) => ({ value: String(i), label: [b.keep, s.one, s.two][i], meta: dayMonth(x.date) }))}
                onValueChange={(v) => set(Number(v))}
              />
              <div className="rounded-xl bg-surface-sunken p-4" aria-live="polite">
                <p className="text-xs text-ink-secondary">{c.next}</p>
                <p className="my-1 text-2xl font-medium">{format(next.amount)}</p>
                <p className="text-body text-ink-secondary">
                  {dayMonthYear(next.date)} · {method ?? next.label}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-surface-sunken p-4">
              <Row label={<span className="text-heading font-medium text-ink">{s.pay}</span>}>{changed ? b.preview : b.saved}</Row>
              {charges.map((charge, i) => (
                <div key={charge.id} className="relative ml-2 border-l border-hairline py-2 pl-5">
                  <span
                    aria-hidden
                    className="absolute top-5 -left-3 grid size-6 place-items-center rounded-full border border-hairline bg-card text-ink-secondary data-[next=true]:text-brand"
                    data-next={i === n}
                  >
                    {i === n ? <CreditCard className="size-4" /> : <Calendar className="size-3" />}
                  </span>
                  <Row
                    label={<span className="text-sm font-medium text-ink">{dayMonthYear(charge.date)}</span>}
                    detail={i < n ? s.skip : i === n ? c.next : s.pay}
                  >
                    {i < n ? <del>{format(charge.amount)}</del> : format(charge.amount)}
                  </Row>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
            <span>
              {charges
                .slice(0, n)
                .map((r) => dayMonth(r.date))
                .join(" · ")}{" "}
              {n ? s.skip : b.keep}
            </span>
            <div className="flex flex-wrap items-center gap-2 [&_footer]:border-0 [&_footer]:pt-0">
              {changed && (
                <Button variant="ghost" onClick={() => set(undefined)}>
                  {b.cancel}
                </Button>
              )}
              <Commit
                act={n ? `${s.act} ${dayMonth(next.date)}` : b.resume}
                context={`${sheet.label} · ${c.next}: ${dayMonthYear(next.date)} · ${format(next.amount)}`}
                disabled={!changed || !valid(next.amount)}
                run={async () => {
                  await onPause({ skip: charges.slice(0, n).map((x) => x.id), resume: next });
                  set(undefined);
                }}
              />
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
}
