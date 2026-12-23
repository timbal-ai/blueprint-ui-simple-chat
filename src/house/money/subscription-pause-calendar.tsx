import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { dayMonthYear, minorCurrency } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type Due, valid } from "./ledger";
import { Group, Row, Sheet, Commit } from "./parts";

export interface SubscriptionPauseCalendarProps extends Account {
  /** Upcoming charges, in billing order, including the first after the pause. */
  charges: readonly Due[];
  onPause: Action<{ skip: string[]; resume: Due }>;
}
export function SubscriptionPauseCalendar({ charges, currency, onPause, ...sheet }: SubscriptionPauseCalendarProps) {
  const { pause: s, common: c } = words.work.money,
    { format } = minorCurrency(currency);
  const [count, set] = useState(1);
  const n = charges.length > 2 ? count : 1,
    next = charges[n];
  return (
    <Sheet {...sheet}>
      {next ? (
        <>
          <SegmentedControl
            aria-label={s.count}
            value={String(n)}
            options={[
              { label: s.one, value: "1" },
              { label: s.two, value: "2", disabled: charges.length < 3 },
            ]}
            onValueChange={(v) => set(Number(v))}
          />
          <Group>
            {charges.map((charge, i) => (
              <div key={charge.id} className="relative border-l border-hairline pl-4 ml-1.5">
                <span
                  aria-hidden
                  className="absolute top-3 -left-1 size-2 rounded-full bg-ink-tertiary data-[next=true]:bg-brand"
                  data-next={i === n}
                />
                <Row label={dayMonthYear(charge.date)} detail={i < n ? s.skip : i === n ? c.next : s.pay}>
                  {i < n ? <del className="text-ink-secondary">{format(charge.amount)}</del> : format(charge.amount)}
                </Row>
              </div>
            ))}
          </Group>
          <Commit
            act={`${s.act} ${dayMonthYear(next.date)} · ${format(next.amount)}`}
            context={`${sheet.label} · ${s.skip}: ${charges
              .slice(0, n)
              .map((r) => dayMonthYear(r.date))
              .join(", ")} · ${c.next}: ${format(next.amount)}`}
            disabled={!valid(next.amount)}
            run={() => onPause({ skip: charges.slice(0, n).map((r) => r.id), resume: next })}
          />
        </>
      ) : (
        c.missing
      )}
    </Sheet>
  );
}
