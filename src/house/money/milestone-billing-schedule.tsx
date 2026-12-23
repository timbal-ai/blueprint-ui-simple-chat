import { CalendarDays } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";

import { useState } from "react";
import { dayMonthYear, minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { Meter } from "@/house/figures/marks";
import { Input } from "@/stacks/ui/input";
import { type Account, type Action, type Item, allocate, parseUnits, unitText } from "./ledger";
import { Sheet, Row, Commit } from "./parts";
export interface MilestoneBillingScheduleProps extends Account {
  fee: number;
  milestones: readonly (Item & { basisPoints: number; date?: string; detail?: string })[];
  onSave: Action<{ id: string; amount: number; basisPoints: number }[]>;
  saved?: boolean;
}
export function MilestoneBillingSchedule({ fee, milestones, currency, onSave, saved, ...sheet }: MilestoneBillingScheduleProps) {
  const { schedule: s, common: c, billing: b } = words.work.money,
    { format } = minorCurrency(currency);
  const [draft, set] = useState(new Map<string, string>());
  const texts = milestones.map((m) => draft.get(m.id) ?? unitText(m.basisPoints, 2)),
    shares = texts.map((t) => parseUnits(t, 2) ?? -1),
    split = allocate(fee, shares);
  const changed = shares.some((v, i) => v !== milestones[i].basisPoints);
  return (
    <Sheet
      {...sheet}
      header={
        <BlockHeader
          title={b.scheduleTitle}
          mark={<CalendarDays />}
          line={sheet.label}
          state={
            <StatusBadge tone={split?.ready ? "neutral" : "warning"}>
              {!split ? c.invalid : split.ready ? b.allocated : split.sum > 10000 ? s.over : s.left}
            </StatusBadge>
          }
          aside={
            <div className="flex max-w-full flex-wrap items-center gap-3">
              <div className="text-end">
                <p className="text-xs text-ink-secondary">{c.total}</p>
                <p className="text-2xl font-medium">{format(fee)}</p>
              </div>
            </div>
          }
          className="[&>div]:max-w-full"
        />
      }
    >
      <div className="space-y-2 rounded-xl bg-surface-sunken p-3">
        <div aria-live="polite">
          {split ? (
            <Row
              label={split.ready ? b.allocated : `${split.sum > 10000 ? s.over : s.left} · ${format(Math.abs(split.left))}`}
              alert={split.sum > 10000}
            >
              {num(split.sum / 100, 2)}% / 100%
            </Row>
          ) : (
            c.invalid
          )}
        </div>
        <Meter className="w-full" value={Math.min(1, (split?.sum ?? 0) / 10000)} />
        <div className="hidden items-center gap-4 px-3 py-1 text-end text-xs text-ink-secondary @xl:flex">
          <span className="flex-1 text-start">{b.details}</span>
          <span className="w-32 text-start">{b.bill}</span>
          <span className="w-28">{s.share}</span>
          <span className="w-32">{c.amount}</span>
        </div>
        {milestones.map((m, i) => {
          const update = (raw: string) => set(new Map(draft).set(m.id, raw));
          return (
            <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-card p-3 @xl:gap-4">
              <div className="flex w-full items-center gap-3 @xl:flex-1">
                <span className="rounded-lg bg-fill px-2 py-1">{num(i + 1)}</span>
                <div>
                  <span className="text-sm font-medium text-ink">{m.label}</span>
                  <p className="text-xs text-ink-secondary">{m.detail}</p>
                </div>
              </div>
              <span className="w-full text-xs @xl:w-32">{m.date && dayMonthYear(m.date)}</span>
              <div className="grid w-28 grid-cols-5 items-center gap-1 [&_input]:text-end">
                <div className="col-span-4 min-w-0">
                  <Input
                    aria-label={`${m.label} · ${s.share}`}
                    inputMode="decimal"
                    value={texts[i]}
                    onValueChange={update}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        update(unitText(Math.min(10000, Math.max(0, Math.max(0, shares[i]) + (e.key === "ArrowUp" ? 500 : -500))), 2));
                      }
                    }}
                    error={shares[i] < 0 || shares[i] > 10000 ? c.invalid : undefined}
                  />
                </div>
                %
              </div>
              <span className="ml-auto text-end @xl:w-32">{split ? format(split.amounts[i]) : "—"}</span>
            </div>
          );
        })}
        <Row label={<span className="text-heading font-medium text-ink">{c.total}</span>}>{split ? format(fee - split.left) : "—"}</Row>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3 [&_footer]:border-0 [&_footer]:pt-0">
        <p className="text-xs text-ink-secondary">
          {!split?.ready && b.splitHint} {b.step}
        </p>
        <Commit
          act={s.act}
          disabled={!split?.ready || (!!saved && !changed)}
          context={milestones.map((m, i) => `${m.label}: ${split ? format(split.amounts[i]) : "—"}`).join(" · ")}
          run={async () => {
            if (split?.ready) {
              await onSave(milestones.map((m, i) => ({ id: m.id, basisPoints: shares[i], amount: split.amounts[i] })));
              set(new Map());
            }
          }}
        />
      </div>
    </Sheet>
  );
}
