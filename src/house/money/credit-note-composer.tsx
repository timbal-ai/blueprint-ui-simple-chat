import { Receipt } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";

import { useState } from "react";
import { Select } from "@/house/controls/select";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { QuantityStepper } from "@/stacks/ui/quantity-stepper";
import { minorCurrency, num, dayMonthYear } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type Item, credit } from "./ledger";
import { Sheet, Row, Commit } from "./parts";
export interface CreditNoteComposerProps extends Account {
  open: number;
  lines: readonly (Item & { billed: number; unitPrice: number })[];
  onIssue: Action<{ id: string; units: number; amount: number; reason?: string }>;
  invoice?: string;
  note?: string;
  due?: string;
  tax?: number;
  reasons?: readonly Item[];
}
export function CreditNoteComposer({
  open,
  lines,
  currency,
  onIssue,
  invoice,
  note,
  due,
  tax = 0,
  reasons = [],
  ...sheet
}: CreditNoteComposerProps) {
  const { credit: s, common: c, billing: b } = words.work.money,
    { format } = minorCurrency(currency);
  const [id, pick] = useState(""),
    [units, set] = useState(1),
    [choice, choose] = useState("");
  const line = lines.find((x) => x.id === id) ?? lines[0],
    reason = reasons.find((x) => x.id === choice) ?? reasons[0];
  const amount = line && credit(open, line.billed, line.unitPrice, units);
  return (
    <Sheet
      {...sheet}
      header={
        <BlockHeader
          mark={<Receipt />}
          title={b.creditTitle}
          line={[sheet.label, invoice].filter(Boolean).join(" · ")}
          state={
            <StatusBadge tone={open > 0 ? "warning" : "neutral"}>
              {s.open} · {format(open)}
            </StatusBadge>
          }
        />
      }
    >
      {line ? (
        <>
          <div className="grid gap-4 @xl:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-xl bg-surface-sunken p-4">
              <Row label={<span className="text-heading font-medium text-ink">{invoice ?? b.invoice}</span>}>
                {due && `${b.due} · ${dayMonthYear(due)}`}
              </Row>
              {lines.map((x) => (
                <Row
                  key={x.id}
                  label={<span className="text-sm font-medium text-ink">{x.label}</span>}
                  detail={`${num(x.billed)} × ${format(x.unitPrice)}`}
                >
                  {format(x.billed * x.unitPrice)}
                </Row>
              ))}
              <div className="border-y border-hairline py-1">
                <Row label={b.tax}>{format(tax)}</Row>
                <Row label={c.total}>{format(lines.reduce((a, x) => a + x.billed * x.unitPrice, tax))}</Row>
                <Row label={note ?? b.draft}>{format(-(amount ?? 0))}</Row>
              </div>
              <div className="mt-auto" aria-live="polite">
                <Row label={s.after}>
                  <span className="text-figure font-medium">{format(open - (amount ?? 0))}</span>
                </Row>
              </div>
            </div>
            <div className="flex flex-col gap-3 rounded-xl bg-surface-sunken p-4">
              <Row label={<span className="text-heading font-medium text-ink">{note ?? s.act}</span>}>
                <StatusBadge>{b.draft}</StatusBadge>
              </Row>
              <Select
                label={s.line}
                value={line.id}
                options={lines.map((x) => ({ value: x.id, label: x.label }))}
                onValueChange={(v) => {
                  pick(v);
                  set(1);
                }}
              />
              <Row label={s.quantity} detail={`${num(units)} × ${format(line.unitPrice)}`}>
                <QuantityStepper aria-label={s.quantity} value={units} min={1} max={Math.max(1, line.billed)} onValueChange={set} />
              </Row>
              {reason && (
                <RadioGroup
                  label={b.reason}
                  options={reasons.map((x) => ({ value: x.id, label: x.label }))}
                  value={reason.id}
                  onValueChange={choose}
                />
              )}
              <div className="mt-auto">
                <Row large label={c.amount}>
                  {amount ? format(amount) : s.limit}
                </Row>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3 [&_footer]:border-0 [&_footer]:pt-0">
            <span className="text-ink-secondary">
              {s.open} · {format(open)} → {format(open - (amount ?? 0))}
            </span>
            <Commit
              act={`${s.act} · ${format(amount ?? 0)}`}
              context={`${sheet.label} · ${line.label} × ${num(units)} · ${reason?.label ?? ""} · ${s.after}: ${format(open - (amount ?? 0))}`}
              disabled={!amount}
              run={async () => {
                if (amount) {
                  await onIssue({ id: line.id, units, amount, ...(reason ? { reason: reason.id } : {}) });
                  set(1);
                }
              }}
            />
          </div>
        </>
      ) : (
        c.empty
      )}
    </Sheet>
  );
}
