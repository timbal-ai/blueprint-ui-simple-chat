import { useState } from "react";
import { Select } from "@/house/controls/select";
import { minorCurrency } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { type Account, type Action, type Item, type Entry, parseUnits } from "./ledger";
import { Field, Row, Commit, Sheet } from "./parts";

export interface SendMoneyProps extends Account {
  recipients: readonly Item[];
  /** Available balance by funding source. */
  sources: readonly Entry[];
  onSend: Action<{ recipient: string; source: string; amount: number }>;
}
export function SendMoney({ recipients, sources, currency, onSend, ...sheet }: SendMoneyProps) {
  const { send: s, common: c } = words.work.money;
  const [id, pick] = useState(""),
    [source, choose] = useState(""),
    [raw, set] = useState(""),
    [next, advance] = useState(false);
  const person = recipients.find((r) => r.id === id),
    account = sources.find((r) => r.id === source);
  const { unit, format } = minorCurrency(currency),
    digits = Math.log10(unit),
    amount = parseUnits(raw, digits) ?? 0;
  const options = (items: readonly Item[]) => items.map((r) => ({ value: r.id, label: r.label }));
  return (
    <Sheet {...sheet}>
      {!recipients.length || !sources.length ? (
        c.missing
      ) : !next || !person ? (
        <>
          <Select label={s.to} value={id} options={options(recipients)} onValueChange={pick} />
          <Button variant="primary" disabled={!person} onClick={() => advance(true)}>
            {s.continue}
          </Button>
        </>
      ) : (
        <>
          <Row label={person.label}>
            <Button variant="secondary" onClick={() => advance(false)}>
              {s.back}
            </Button>
          </Row>
          <Field label={c.amount} digits={digits} raw={raw} set={set} error={account && amount > account.amount ? c.over : undefined} />
          <Select label={s.from} value={source} options={options(sources)} onValueChange={choose} />
          {account && <Row label={c.balance}>{format(account.amount)}</Row>}
          <Commit
            act={`${s.act} ${format(amount)}`}
            context={`${s.to}: ${person.label} · ${s.from}: ${account?.label ?? "—"}`}
            disabled={!account || !amount || amount > account.amount}
            run={async () => {
              await onSend({ recipient: id, source, amount });
              set("");
              pick("");
              choose("");
              advance(false);
            }}
          />
        </>
      )}
    </Sheet>
  );
}
