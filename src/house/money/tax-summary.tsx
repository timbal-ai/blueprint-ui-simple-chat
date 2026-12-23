import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { taxDue, type Bracket } from "./calculations";
import type { Account } from "./ledger";
import { MoneyBar } from "./minor-field";
import { Group, Row, Sheet } from "./parts";

export type { Bracket };
export interface TaxSummaryProps extends Account {
  income: number; withheld: number; standard: number; itemized: number;
  /** Increasing taxable-income ceilings in minor units. End with an uncapped bracket. */
  brackets: readonly Bracket[];
}

export function TaxSummary({ income, withheld, standard, itemized, brackets, currency, ...props }: TaxSummaryProps) {
  const { tax: t, common } = words.parts.commerce;
  const [method, setMethod] = useState("standard");
  const { format } = minorCurrency(currency);
  const tax = taxDue(income, withheld, method === "standard" ? standard : itemized, brackets);
  return <Sheet {...props}>
    <SegmentedControl aria-label={t.deduction} layout="stretch" value={method} onValueChange={setMethod}
      options={[{ value: "standard", label: t.standard }, { value: "itemized", label: t.itemized }]} />
    {tax ? <>
      <div aria-live="polite">
        <Row large label={tax.due < 0 ? t.refund : t.due}>{format(Math.abs(tax.due))}</Row>
        <Row label={t.withheld}>{format(withheld)}</Row>
      </div>
      <MoneyBar amounts={[income - tax.taxable, ...tax.rows.map(r => r.amount)]} />
      <div>
        <Row label={t.income}>{format(income)}</Row>
        <Row label={t.deduction}>{format(tax.taxable - income)}</Row>
        <Row label={t.taxable}>{format(tax.taxable)}</Row>
      </div>
      <Group>
        {tax.rows.map(r => <Row key={r.floor} label={`${num(r.bps / 100, 2)}% × ${format(r.amount)}`}>{format(r.tax)}</Row>)}
        <Row label={common.tax}><span className="font-medium">{format(tax.total)}</span></Row>
      </Group>
      <Group>
        <Row label={t.effective}>{num(tax.effective * 100, 2)}%</Row>
        <Row label={t.marginal}>{num(tax.marginal * 100, 2)}%</Row>
      </Group>
    </> : <p role="alert">{common.invalid}</p>}
  </Sheet>;
}
