import { useState } from "react";

import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { displayAmount, editAmount } from "@/house/controls/amount-model";
import { dayMonth, minorCurrency, today as todayOf } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";

import { checkSplit, oldestFirst, type OpenInvoice, type PaymentSplit } from "./payment-split";

export type { OpenInvoice, PaymentSplit } from "./payment-split";

export interface PaymentAllocationProps {
  /** Whose payment: "Payment from Hotel Miramar". */
  label: string;
  /** What came in, in minor units (cents). */
  payment: number;
  invoices: readonly OpenInvoice[];
  currency?: string;
  /** Applies it, in minor units by invoice. What is left stays on the customer's account. */
  onApply: (split: PaymentSplit) => void | Promise<void>;
  today?: string;
  className?: string;
}

/**
 * Share one payment among the invoices it pays. It starts on the longest due,
 * which is how it is nearly always done; any amount can be changed, and what is
 * left is said while it changes. It cannot give an invoice more than it owes,
 * nor share more than came in.
 */
export function PaymentAllocation({ label, payment, invoices, currency, onApply, today = todayOf(), className }: PaymentAllocationProps) {
  const say = words.blocks.payment;
  const { unit, format } = minorCurrency(currency);
  const digits = Math.round(Math.log10(unit));
  const text = (split: PaymentSplit) => Object.fromEntries(Object.entries(split).map(([id, minor]) => [id, displayAmount(minor / unit, digits)]));
  const [drafts, setDrafts] = useState<Record<string, string>>(() => text(oldestFirst(payment, invoices)));
  const split: PaymentSplit = Object.fromEntries(
    invoices.map((invoice) => [invoice.id, Math.round((editAmount(drafts[invoice.id] ?? "", digits).value ?? 0) * unit)]).filter(([, minor]) => Number(minor) > 0),
  );
  const { applied, left, over, count, valid } = checkSplit(payment, invoices, split);

  return (
    <section aria-label={label} className={cn("@container min-w-0 rounded-(--r-card) bg-card shadow-(--shadow-surface)", className)}>
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline px-4 py-3">
        <div>
          <p className="text-xs text-ink-secondary">{label}</p>
          <p className="text-2xl font-medium text-ink tabular-nums">{format(payment)}</p>
        </div>
        <div className="flex gap-2">
          <Button size="xs" variant="secondary" onClick={() => setDrafts(text(oldestFirst(payment, invoices)))}>{say.oldest}</Button>
          <Button size="xs" variant="secondary" disabled={!applied} onClick={() => setDrafts({})}>{say.clear}</Button>
        </div>
      </header>
      <ul className="divide-y divide-hairline">
        {invoices.map((invoice) => (
          <li key={invoice.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
            <div className="min-w-32 flex-1">
              <p className="text-body font-medium text-ink wrap-anywhere">{invoice.label}</p>
              <p className="text-xs text-ink-secondary">
                {invoice.due < today ? <span className="text-destructive">{say.overdue(dayMonth(invoice.due))}</span> : say.due(dayMonth(invoice.due))}
                {" · "}
                <span className="tabular-nums">{say.open(format(invoice.open))}</span>
              </p>
            </div>
            <div className="w-36 shrink-0">
              <Input
                size="sm"
                inputMode="decimal"
                autoComplete="off"
                aria-label={say.amountFor(invoice.label)}
                placeholder={displayAmount(0, digits)}
                value={drafts[invoice.id] ?? ""}
                onValueChange={(next) => setDrafts({ ...drafts, [invoice.id]: editAmount(next, digits).text })}
                onBlur={() => split[invoice.id] && setDrafts({ ...drafts, [invoice.id]: displayAmount(split[invoice.id] / unit, digits) })}
                error={over.includes(invoice.id) ? say.tooMuch : undefined}
                className="tabular-nums"
              />
            </div>
          </li>
        ))}
      </ul>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline px-4 py-3">
        <p aria-live="polite" className={cn("text-body tabular-nums", left < 0 ? "text-destructive" : "text-ink-secondary")}>
          {left < 0 ? say.exceeds(format(-left)) : left ? say.left(format(left)) : say.all}
        </p>
        <ConfirmButton
          act={say.act}
          label={say.apply(format(applied))}
          title={say.ask(format(applied), count)}
          description={left > 0 ? say.keeps(format(left)) : undefined}
          disabled={!valid}
          onConfirm={() => onApply(split)}
        />
      </footer>
    </section>
  );
}
