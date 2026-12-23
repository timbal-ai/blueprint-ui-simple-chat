import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Slider } from "@/house/controls/slider";
import { minorCurrency, num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { Change, Row } from "@/house/money/parts";
import { QuantityStepper } from "@/stacks/ui/quantity-stepper";
import { pricePlan, type Tier } from "./commerce";
import { Sheet, type Commit, type StockProps } from "./fields";

export type { Tier };
export interface PricingCalculatorProps extends StockProps {
  currency?: string; seatPrice: number; tiers: readonly Tier[]; seats: number; usage: number;
  annualDiscount: number; currentMonthly: number; usageLabel: string;
  onEstimate?: Commit<{ seats: number; usage: number; annual: boolean; total: number }>;
}

export function PricingCalculator({ currency, seatPrice, tiers, seats: initial, usage: start, annualDiscount, currentMonthly, usageLabel, onEstimate, ...props }: PricingCalculatorProps) {
  const { pricing: t, common } = words.parts.commerce;
  const [seats, setSeats] = useState(initial);
  const [usage, setUsage] = useState(start);
  const [annual, setAnnual] = useState(false);
  const { format } = minorCurrency(currency);
  const plan = pricePlan(tiers, usage, seats, seatPrice, annualDiscount);
  const factor = annual ? 12 : 1;
  const total = plan ? annual ? plan.yearly : plan.monthly : 0;
  return <Sheet {...props} empty={!tiers.length} detail={<SegmentedControl aria-label={t.frequency} value={annual ? "year" : "month"}
    options={[{ value: "month", label: t.month }, { value: "year", label: t.year }]} onValueChange={v => setAnnual(v === "year")} />}>
    <div className="grid gap-5 p-4 @xl:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <Row label={t.seats} detail={format(seatPrice)}>
          <QuantityStepper aria-label={t.seats} className="max-sm:h-12! max-sm:[&_button]:size-11!" min={1} max={9999} value={seats} onValueChange={setSeats} />
        </Row>
        <div><Row label={usageLabel}>{num(usage)}</Row>
          <Slider aria-label={usageLabel} max={tiers.at(-1)?.through} value={[usage]} onValueChange={([v]) => setUsage(v)} />
        </div>
        <p className="text-xs text-ink-secondary">{t.save} · {pct(annualDiscount / 100)}{!annual && plan && ` · ${format(plan.savings)}`}</p>
      </div>
      {plan ? <div className="min-w-0 @xl:border-l @xl:border-hairline @xl:pl-5" aria-live="polite">
        <Row label={`${num(seats)} × ${format(seatPrice)}${annual ? ` × ${num(factor)}` : ""}`}>{format(seats * seatPrice * factor)}</Row>
        {plan.lines.map((line, i) => <Row key={i} label={`${num(line.quantity)} × ${format(line.price)}${annual ? ` × ${num(factor)}` : ""}`}>{format(line.amount * factor)}</Row>)}
        {annual && <Row label={t.save}>{format(-plan.savings)}</Row>}
        <div className="mt-2 border-t border-hairline pt-2">
          <Row large label={annual ? t.year : t.month}>{format(total)}</Row>
          <Row label={t.change}>{format(total - currentMonthly * factor)}</Row>
        </div>
        {onEstimate && <Change label={t.estimate} run={() => onEstimate({ seats, usage, annual, total })} />}
      </div> : <p role="alert">{common.invalid}</p>}
    </div>
  </Sheet>;
}
