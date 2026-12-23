import { useState } from "react";
import { Slider } from "@/house/controls/slider";
import { Sparkline } from "@/house/figures/marks";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { amortize } from "./calculations";
import type { Account } from "./ledger";
import { MoneyBar } from "./minor-field";
import { Group, Row, Sheet } from "./parts";

interface Range { value: number; min: number; max: number; step: number }
export interface LoanCalculatorProps extends Account {
  principal: Range; annualBps: Range; months: Range;
}

function Adjust({ label, range, value, set, format }: {
  label: string; range: Range; value: number; set: (n: number) => void; format: (v: number) => string;
}) {
  return <div><Row label={label}>{format(value)}</Row>
    <Slider aria-label={label} min={range.min} max={range.max} step={range.step}
      value={[value]} onValueChange={([n]) => set(n)} formatValue={format} /></div>;
}

export function LoanCalculator({ principal, annualBps, months, currency, ...props }: LoanCalculatorProps) {
  const { loan: t, common } = words.parts.commerce;
  const { format } = minorCurrency(currency);
  const [amount, setAmount] = useState(principal.value);
  const [rate, setRate] = useState(annualBps.value);
  const [term, setTerm] = useState(months.value);
  const plan = amortize(amount, rate, term);
  const balances = plan?.rows.filter(r => r.month % 12 === 0 || !r.balance).map(r => r.balance) ?? [];
  return <Sheet {...props}>
    <div className="grid gap-6 @xl:grid-cols-2">
      <div className="min-w-0 space-y-5">
        <Adjust label={t.principal} range={principal} value={amount} set={setAmount} format={format} />
        <Adjust label={t.rate} range={annualBps} value={rate} set={setRate} format={v => `${num(v / 100, 2)}%`} />
        <Adjust label={t.term} range={months} value={term} set={setTerm} format={num} />
      </div>
      {plan ? <div className="min-w-0 space-y-3 @xl:border-l @xl:border-hairline @xl:pl-5">
        <div aria-live="polite"><p className="text-ink-secondary">{t.payment}</p><p className="text-2xl font-medium">{format(plan.payment)}</p></div>
        <MoneyBar amounts={[amount, plan.interest]} />
        <div>
          <Row label={t.principal}>{format(amount)}</Row>
          <Row label={t.interest}>{format(plan.interest)}</Row>
          <Row label={common.total}>{format(plan.total)}</Row>
        </div>
        <Group label={t.chart}><Sparkline values={[amount, ...balances]} height={56} /></Group>
      </div> : <p role="alert">{common.invalid}</p>}
    </div>
    {plan && !!plan.rows.length && <Group>
      <details>
        <summary className="cursor-pointer py-3 font-medium">{t.schedule} · {num(plan.rows.length)}</summary>
        <div className="max-h-80 overflow-y-auto" tabIndex={0} role="region" aria-label={t.schedule}>
          <table className="w-full text-right tabular-nums">
            <thead className="sticky top-0 bg-card text-xs text-ink-secondary">
              <tr>{[t.month, t.payment, t.paid, t.cost, t.balance].map((label, i) =>
                <th key={label} scope="col" className={cn("py-2 font-normal", !i && "text-left", (i === 2 || i === 3) && "@max-xl:hidden")}>{label}</th>)}</tr>
            </thead>
            <tbody>{plan.rows.map(r => <tr key={r.month} className="border-t border-hairline">
              <th scope="row" className="py-2 text-left font-normal text-ink-secondary">{num(r.month)}</th>
              {[r.payment, r.paid, r.interest, r.balance].map((value, i) =>
                <td key={i} className={cn("py-2", (i === 1 || i === 2) && "@max-xl:hidden")}>{format(value)}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </details>
    </Group>}
  </Sheet>;
}
