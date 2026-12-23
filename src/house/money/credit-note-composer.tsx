import { useState } from "react";
import { Select } from "@/house/controls/select";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type Item, credit, parseUnits } from "./ledger";
import { Sheet, Row, Group, Field, Commit } from "./parts";

export interface CreditNoteComposerProps extends Account {
  open: number;
  /** Remaining creditable quantity, net of earlier credits. */
  lines: readonly (Item & { billed: number; unitPrice: number })[];
  onIssue: Action<{ id: string; units: number; amount: number }>;
}
export function CreditNoteComposer({ open, lines, currency, onIssue, ...sheet }: CreditNoteComposerProps) {
  const { credit: s, common: c } = words.work.money,
    { format } = minorCurrency(currency);
  const [id, pick] = useState(""),
    [raw, set] = useState("1");
  const line = lines.find((r) => r.id === id) ?? lines[0];
  const units = parseUnits(raw) ?? 0;
  const amount = line && credit(open, line.billed, line.unitPrice, units);
  return (
    <Sheet {...sheet}>
      <Row large label={s.open}>
        {format(open)}
      </Row>
      {line ? (
        <>
          <Select
            label={s.line}
            value={line.id}
            options={lines.map((r) => ({ value: r.id, label: r.label }))}
            onValueChange={(v) => {
              pick(v);
              set("1");
            }}
          />
          <Row label={s.billed}>
            {num(line.billed)} × {format(line.unitPrice)}
          </Row>
          <Field label={s.quantity} raw={raw} set={set} error={raw && !amount ? s.limit : undefined} />
          <Group>
            <Row label={s.after}>{format(open - (amount ?? 0))}</Row>
          </Group>
          <Commit
            act={`${s.act} · ${format(amount ?? 0)}`}
            context={`${sheet.label} · ${num(units)} × ${line.label} · ${s.after}: ${format(open - (amount ?? 0))}`}
            disabled={!amount}
            run={async () => {
              if (amount) {
                await onIssue({ id: line.id, units, amount });
                set("");
              }
            }}
          />
        </>
      ) : (
        c.empty
      )}
    </Sheet>
  );
}
