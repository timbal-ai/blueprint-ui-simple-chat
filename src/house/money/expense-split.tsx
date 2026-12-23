import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { minorCurrency } from "@/house/format";
import { words } from "@/house/locale";
import { QuantityStepper } from "@/stacks/ui/quantity-stepper";
import { splitExpense } from "./calculations";
import type { Account, Action, Entry, Item } from "./ledger";
import { MinorField, MoneyBar } from "./minor-field";
import { Commit, Group, Row, Sheet } from "./parts";

export interface ExpenseSplitProps extends Account {
  amount: number; people: readonly Item[]; onRequest: Action<Entry[]>;
}

export function ExpenseSplit({ amount, people, onRequest, currency, ...props }: ExpenseSplitProps) {
  const { split: t, common } = words.parts.commerce;
  const { format } = minorCurrency(currency);
  const [method, setMethod] = useState("equal");
  const [shares, setShares] = useState(new Map<string, number>());
  const [exact, setExact] = useState(new Map<string, number>());
  const weights = people.map(p => method === "equal" ? 1 : method === "shares" ? shares.get(p.id) ?? 1 : exact.get(p.id) ?? 0);
  const split = splitExpense(amount, weights, method === "exact");
  const entries = people.map((p, i) => ({ ...p, amount: split?.amounts[i] ?? 0 }));
  return <Sheet {...props}>
    <Row label={common.total} large>{format(amount)}</Row>
    <SegmentedControl aria-label={t.method} layout="stretch" value={method} onValueChange={setMethod}
      options={[{ value: "equal", label: t.equal }, { value: "shares", label: t.shares }, { value: "exact", label: t.exact }]} />
    <MoneyBar amounts={entries.map(p => p.amount)} />
    <div className="divide-y divide-hairline">
      {entries.map((p, i) => method === "exact" ?
        <div className="py-2" key={p.id}><MinorField label={p.label} currency={currency} amount={exact.get(p.id) ?? null}
          onChange={v => {
            const next = new Map(exact);
            if (v === null) next.delete(p.id); else next.set(p.id, v);
            setExact(next);
          }} /></div> :
        <div className="flex items-center justify-between gap-2 py-2" key={p.id}>
          <span className="min-w-0 text-ink-secondary">{p.label}</span>
          <div className="flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2">
            {method === "shares" && <QuantityStepper aria-label={p.label} size="sm" min={0} max={999} value={weights[i]}
              className="max-sm:h-12! max-sm:[&_button]:size-11!" onValueChange={v => setShares(new Map(shares).set(p.id, v))} />}
            <span className="min-w-16 text-right">{format(p.amount)}</span>
          </div>
        </div>)}
    </div>
    <Group><div aria-live="polite">{split ? <Row label={split.ready ? t.ready : split.left < 0 ? t.over : t.left} alert={split.left < 0}>
      {split.ready ? format(amount) : format(Math.abs(split.left))}
    </Row> : common.invalid}</div></Group>
    <Commit act={t.request} context={entries.filter(p => p.amount).map(p => `${p.label} · ${format(p.amount)}`).join(", ")}
      disabled={!split?.ready} run={() => onRequest(entries.filter(p => p.amount > 0))} />
  </Sheet>;
}
