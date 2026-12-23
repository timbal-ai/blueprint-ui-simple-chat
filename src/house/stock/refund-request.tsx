import { useState, type ReactNode } from "react";
import { Select } from "@/house/controls/select";
import { dayMonthYear, minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { Row } from "@/house/money/parts";
import { Checkbox } from "@/stacks/ui/checkbox";
import { QuantityStepper } from "@/stacks/ui/quantity-stepper";
import { refundTotal, type ReturnItem } from "./commerce";
import { Sheet, Submit, type Commit, type StockProps } from "./fields";

export type { ReturnItem };
export interface RefundRequestProps extends StockProps {
  items: readonly (ReturnItem & { image?: ReactNode })[];
  reasons: readonly { value: string; label: string }[];
  destination: string; expected: string; currency?: string;
  onRequest: Commit<{ lines: { id: string; units: number; amount: number; tax: number }[]; reason: string; total: number }>;
}

export function RefundRequest({ items, reasons, destination, expected, currency, onRequest, ...props }: RefundRequestProps) {
  const { refund: t, common } = words.parts.commerce;
  const [selected, setSelected] = useState(new Map<string, number>());
  const [reason, setReason] = useState("");
  const [sent, setSent] = useState<number>();
  const { format } = minorCurrency(currency);
  const { lines, subtotal, tax, total, valid } = refundTotal(items, selected);
  const choice = reasons.find(r => r.value === reason);
  function update(id: string, n: number) {
    const next = new Map(selected);
    if (n) next.set(id, n); else next.delete(id);
    setSelected(next);
  }
  return <Sheet {...props} empty={sent === undefined && (!items.length || !reasons.length)}>
    {sent === undefined ? <>
      <ul className="divide-y divide-hairline px-4">
        {items.map(i => {
          const n = selected.get(i.id);
          return <li key={i.id} className="space-y-2 py-3">
            <div className="flex items-center gap-3">
              <Checkbox className="max-sm:-mx-3 max-sm:size-11 max-sm:items-center! max-sm:justify-center" aria-label={i.label} checked={!!n} disabled={!!i.blocked || !i.quantity}
                onCheckedChange={checked => update(i.id, checked ? 1 : 0)} />
              {i.image && <div className="size-10 shrink-0 overflow-hidden rounded-lg">{i.image}</div>}
              <div className="min-w-0 flex-1">{i.label}<p className="text-xs text-ink-secondary">{i.blocked || `${num(n ?? i.quantity)} × ${format(i.price)}`}</p></div>
              <span>{format((n ?? i.quantity) * i.price)}</span>
            </div>
            {n && i.quantity > 1 && <QuantityStepper aria-label={i.label} min={1} max={i.quantity} size="sm"
              className="ml-8 max-sm:h-12! max-sm:[&_button]:size-11!" value={n} onValueChange={v => update(i.id, v)} />}
          </li>;
        })}
      </ul>
      <div className="p-4"><Select label={t.reason} options={[...reasons]} value={reason} onValueChange={setReason} /></div>
    </> : null}
    <div className="p-4" aria-live="polite">
      {sent === undefined && <><Row label={common.subtotal}>{format(subtotal)}</Row><Row label={common.tax}>{format(tax)}</Row></>}
      <Row label={sent === undefined ? common.total : t.sent} large>{format(sent ?? total)}</Row>
      <Row label={t.destination}>{destination}</Row>
      <Row label={t.expected}>{dayMonthYear(expected)}</Row>
      {sent === undefined && <div className="flex justify-end pt-3"><Submit act={t.act} disabled={!valid || !choice}
        detail={`${format(total)} · ${destination} · ${choice?.label ?? ""}`} onConfirm={async () => {
          await onRequest({ lines: lines.map(({ id, units, amount, tax }) => ({ id, units, amount, tax })), reason, total });
          setSent(total);
        }} /></div>}
    </div>
  </Sheet>;
}
