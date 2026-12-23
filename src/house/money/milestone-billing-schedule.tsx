import { useState } from "react";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Item, type Action, parseUnits, unitText, allocate } from "./ledger";
import { Sheet, Group, Row, Field, Commit } from "./parts";

export interface MilestoneBillingScheduleProps extends Account {
  fee: number;
  milestones: readonly (Item & { basisPoints: number })[];
  onSave: Action<{ id: string; amount: number; basisPoints: number }[]>;
}
export function MilestoneBillingSchedule({ fee, milestones, onSave, currency, ...sheet }: MilestoneBillingScheduleProps) {
  const { schedule: s, common: c } = words.work.money,
    { format } = minorCurrency(currency);
  const [draft, set] = useState(new Map<string, string>());
  const texts = milestones.map((m) => draft.get(m.id) ?? unitText(m.basisPoints, 2));
  const shares = texts.map((raw) => parseUnits(raw, 2) ?? -1);
  const split = allocate(fee, shares);
  return (
    <Sheet {...sheet}>
      <Row label={c.total} large>
        {format(fee)}
      </Row>
      <Group>
        {milestones.map((m, i) => (
          <div key={m.id} className="grid items-end gap-x-5 gap-y-1 py-2 @md:grid-cols-2">
            <Field
              label={`${m.label} (%)`}
              raw={texts[i]}
              set={(raw) => set(new Map(draft).set(m.id, raw))}
              digits={2}
              error={shares[i] > 10000 ? c.over : undefined}
            />
            <div className="py-2 text-end">{split ? format(split.amounts[i]) : "—"}</div>
          </div>
        ))}
      </Group>
      <div aria-live="polite">
        {split ? (
          <Row label={split.sum > 10000 ? s.over : s.left} alert={split.sum > 10000}>
            {num(Math.abs(10000 - split.sum) / 100, 2)}% · {format(Math.abs(split.left))}
          </Row>
        ) : (
          c.invalid
        )}
      </div>
      <Commit
        act={`${s.act} · ${format(fee)}`}
        context={milestones.map((m, i) => `${m.label}: ${split ? format(split.amounts[i]) : "—"}`).join(" · ")}
        disabled={!split?.ready}
        run={() => {
          if (split?.ready) return onSave(milestones.map((m, i) => ({ id: m.id, basisPoints: shares[i], amount: split.amounts[i] })));
        }}
      />
    </Sheet>
  );
}
