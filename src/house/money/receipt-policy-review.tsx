import { useState } from "react";
import { Select } from "@/house/controls/select";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type Category, type Entry, classify, total } from "./ledger";
import { Sheet, Row, Commit, Group } from "./parts";

export interface ReceiptPolicyReviewProps extends Account {
  rows: readonly Entry[];
  onApprove: Action<{ categories: Record<string, Category>; business: number; personal: number }>;
}
export function ReceiptPolicyReview({ rows, currency, onApprove, ...sheet }: ReceiptPolicyReviewProps) {
  const { receipt: s, common: c } = words.work.money,
    { format } = minorCurrency(currency);
  const [choices, set] = useState(new Map<string, Category>());
  const { work, own, pending, ready } = classify(rows, choices);
  return (
    <Sheet {...sheet}>
      <Row label={c.total} large>
        {format(total(rows))}
      </Row>
      <Group>
        {!rows.length && c.empty}
        {rows.map((r, i) => (
          <div key={r.id} className="grid items-center gap-x-6 gap-y-1 py-2 @md:grid-cols-2">
            <Row label={`${num(i + 1)}. ${r.label}`}>{format(r.amount)}</Row>
            <Select
              aria-label={`${num(i + 1)}. ${r.label}`}
              value={choices.get(r.id) ?? ""}
              placeholder={s.pending}
              options={[
                { value: "work", label: s.work },
                { value: "own", label: s.own },
              ]}
              onValueChange={(v) => set(new Map(choices).set(r.id, v === "work" ? "work" : "own"))}
            />
          </div>
        ))}
      </Group>
      <Group>
        <Row label={s.work}>{format(work)}</Row>
        <Row label={s.own}>{format(own)}</Row>
        {!ready && <Row label={s.pending}>{format(pending)}</Row>}
      </Group>
      <Commit
        act={`${s.act} ${format(work)}`}
        context={`${sheet.label} · ${s.own}: ${format(own)}`}
        disabled={!ready}
        run={() => onApprove({ categories: Object.fromEntries(rows.map((r) => [r.id, choices.get(r.id)!])), business: work, personal: own })}
      />
    </Sheet>
  );
}
