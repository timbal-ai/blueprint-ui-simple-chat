import { useState } from "react";
import { dayMonthYear, minorCurrency } from "@/house/format";
import { words } from "@/house/locale";
import { trade, parseUnits, type Action, type Account, type Due } from "./ledger";
import { Sheet, Row, History, Group, Field, Commit, type Point } from "./parts";

/** Source and target are currency codes; fee and balance in source minor units.
 * Quote gives an exact ratio of minor units. Server rechecks the quote ID. */
export interface CryptoSwapProps extends Account {
  source: string;
  target: string;
  balance: number;
  quote: { id: string; from: number; to: number; fee: number };
  history: readonly Point[];
  recent: readonly Due[];
  onSwap: Action<{ quoteId: string; amount: number; received: number }>;
}
export function CryptoSwap({ source, target, balance, quote, history, recent, onSwap, ...sheet }: CryptoSwapProps) {
  const { swap: s, common: c } = words.work.money;
  const [raw, set] = useState("");
  const from = minorCurrency(source),
    to = minorCurrency(target);
  const digits = Math.log10(from.unit),
    amount = parseUnits(raw, digits) ?? 0;
  const received = trade(amount, quote.fee, quote.from, quote.to);
  const rate = `${from.format(quote.from, true)} = ${to.format(quote.to, true)}`;
  return (
    <Sheet {...sheet}>
      <div className="grid items-center gap-5 @2xl:grid-cols-2">
        <div>
          <Row label={s.rate}>{rate}</Row>
          <History points={history} currency={target} />
        </div>
        <div>
          <Field
            label={`${s.pay} · ${source}`}
            raw={raw}
            set={set}
            digits={digits}
            error={amount > balance ? c.over : amount && !received ? s.small : undefined}
          />
          <Row label={c.balance}>{from.format(balance, true)}</Row>
          <Row label={s.fee}>{from.format(quote.fee, true)}</Row>
          <Row label={s.receive} large>
            {to.format(received, true)}
          </Row>
        </div>
      </div>
      {!!recent.length && (
        <Group label={s.recent}>
          {recent.map((r) => (
            <Row key={r.id} label={r.label} detail={dayMonthYear(r.date)}>
              {from.format(r.amount, true)}
            </Row>
          ))}
        </Group>
      )}
      <Commit
        key={quote.id}
        act={`${s.act} ${from.format(amount, true)}`}
        context={`${s.receive}: ${to.format(received, true)} · ${s.fee}: ${from.format(quote.fee, true)} · ${rate}`}
        disabled={!received || amount > balance || source === target}
        run={async () => {
          await onSwap({ amount, received, quoteId: quote.id });
          set("");
        }}
      />
    </Sheet>
  );
}
