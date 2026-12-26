import { useState } from "react";

import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { displayAmount, editAmount } from "@/house/controls/amount-model";
import { dayMonth, minorCurrency, today as todayOf } from "@/house/format";
import { words } from "@/house/locale";
import { editedFrom } from "@/lib/typed-decimal";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { CopyButton } from "@/stacks/ui/copy-button";
import { Desk, Head, Surface, Fact, Flag } from "@/house/money/finance-ui";
import { Meter } from "@/house/figures/marks";
import { toast } from "@/house/controls/toast";
import { ArrowDownRight } from "@/house/icons";

import { checkSplit, oldestFirst, type OpenInvoice, type PaymentSplit } from "./payment-split";

export type { OpenInvoice, PaymentSplit } from "./payment-split";

export interface PaymentAllocationProps {
  /** Whose payment: "Payment from Hotel Miramar". */
  label: string;
  /** What came in, in minor units (cents). */
  payment: number;
  invoices: readonly (OpenInvoice & { issued?: string })[];
  transfer?: { method: string; date: string; reference: string; account: string; memo: string; sender: string };
  posted?: boolean;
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
export function PaymentAllocation({
  label,
  payment,
  invoices,
  currency,
  onApply,
  today = todayOf(),
  className,
  transfer,
  posted,
}: PaymentAllocationProps) {
  const s = words.work.money.desk;
  const total = invoices.reduce((sum, r) => sum + r.open, 0);
  const say = words.blocks.payment;
  const { unit, format } = minorCurrency(currency);
  const digits = Math.round(Math.log10(unit));
  const text = (split: PaymentSplit) =>
    Object.fromEntries(Object.entries(split).map(([id, minor]) => [id, displayAmount(minor / unit, digits)]));
  const [drafts, setDrafts] = useState<Record<string, string>>(() => text(oldestFirst(payment, invoices)));
  const split: PaymentSplit = Object.fromEntries(
    invoices
      .map((invoice) => [invoice.id, Math.round((editAmount(drafts[invoice.id] ?? "", digits).value ?? 0) * unit)])
      .filter(([, minor]) => Number(minor) > 0),
  );
  const { applied, left, over, count, valid } = checkSplit(payment, invoices, split);

  return (
    <Desk label={label} className={className}>
      <Head title={label} icon={ArrowDownRight} note={transfer && `${words.work.money.finance.paidBy} · ${transfer.sender}`}>
        <Flag>{posted ? s.posted : s.draft}</Flag>
      </Head>
      <div className="grid items-start gap-4 @3xl:grid-cols-3">
        {transfer && (
          <Surface>
            <Fact size="display" label={s.received} value={format(payment)} note={`${transfer.method} · ${dayMonth(transfer.date)}`} />
            {[
              [s.reference, transfer.reference],
              [s.deposit, transfer.account],
              [s.memo, transfer.memo],
            ].map(([name, value]) => (
              <div key={name} className="mt-4 border-t border-hairline pt-4">
                <div className="text-xs text-ink-secondary">{name}</div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  {value}
                  {name === s.reference && <CopyButton value={value} aria-label={name} />}
                </div>
              </div>
            ))}
          </Surface>
        )}
        <Surface className={cn("p-0 @md:p-0", transfer ? "@3xl:col-span-2" : "@3xl:col-span-3")}>
          <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-5 @md:px-5">
            <div aria-live="polite">
              <Fact
                size="large"
                label={words.work.money.finance.left}
                value={format(left)}
                note={`${s.applied} · ${format(applied)} / ${format(payment)}`}
              />
            </div>
            {!posted && (
              <div className="flex gap-2">
                <Button size="xs" variant="secondary" onClick={() => setDrafts(text(oldestFirst(payment, invoices)))}>
                  {say.oldest}
                </Button>
                <Button size="xs" variant="secondary" disabled={!applied} onClick={() => setDrafts({})}>
                  {say.clear}
                </Button>
              </div>
            )}
            <Meter value={payment ? applied / payment : 0} className="w-full" />
          </header>
          <ul className="divide-y divide-hairline">
            {invoices.map((invoice) => (
              <li key={invoice.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 @md:px-5">
                <div className="min-w-32 flex-1">
                  <p className="text-sm font-medium text-ink wrap-anywhere">{invoice.label}</p>
                  <p className="text-xs text-ink-secondary">
                    {invoice.due < today ? (
                      <span className="text-destructive">{say.overdue(dayMonth(invoice.due))}</span>
                    ) : (
                      say.due(dayMonth(invoice.due))
                    )}
                    {" · "}
                    <span className="tabular-nums">{say.open(format(invoice.open))}</span>
                    {invoice.issued && (
                      <span className="block">
                        {s.issued} · {dayMonth(invoice.issued)}
                      </span>
                    )}
                  </p>
                </div>
                <div className="w-full @lg:w-40 [&_input]:text-right [&_input]:text-figure! [&_.form-field]:h-12!">
                  <Input
                    disabled={posted}
                    inputMode="decimal"
                    autoComplete="off"
                    aria-label={say.amountFor(invoice.label)}
                    placeholder={displayAmount(0, digits)}
                    value={drafts[invoice.id] ?? ""}
                    onChange={(event) => {
                      const before = editedFrom(event.nativeEvent, drafts[invoice.id] ?? "");
                      setDrafts({ ...drafts, [invoice.id]: editAmount(event.target.value, digits, before).text });
                    }}
                    onBlur={() =>
                      setDrafts({ ...drafts, [invoice.id]: split[invoice.id] ? displayAmount(split[invoice.id] / unit, digits) : "" })
                    }
                    error={over.includes(invoice.id) ? say.tooMuch : undefined}
                    className="tabular-nums"
                  />
                </div>
                <div className="min-w-20 text-right font-medium">
                  <div className="text-xs text-ink-secondary">{s.remaining}</div>
                  {format(invoice.open - (split[invoice.id] ?? 0))}
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap justify-between gap-2 border-t border-hairline px-4 py-4 font-medium @md:px-5">
            <span>
              {s.open} · {format(total)}
            </span>
            <span>
              {s.remaining} · {format(total - applied)}
            </span>
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline px-4 py-3 @md:px-5">
            <p aria-live="polite" className={cn("text-body tabular-nums", left < 0 ? "text-destructive" : "text-ink-secondary")}>
              {left < 0 ? say.exceeds(format(-left)) : left ? say.left(format(left)) : say.all}
            </p>
            {!posted && (
              <ConfirmButton
                act={say.act}
                label={say.apply(format(applied))}
                title={say.ask(format(applied), count)}
                description={left > 0 ? say.keeps(format(left)) : undefined}
                disabled={!valid}
                onConfirm={async () => {
                  try {
                    await onApply(split);
                  } catch (e) {
                    toast.error(words.confirm.failed);
                    throw e;
                  }
                }}
              />
            )}
          </footer>
        </Surface>
      </div>
    </Desk>
  );
}
