import { Tag } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { QuantityStepper } from "@/stacks/ui/quantity-stepper";
import { today, dayMonthYear, minorCurrency, num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { reservation } from "./commerce";
import { Fact, Line, Sheet, Submit, type Commit, type StockProps } from "./fields";

export interface PreorderDepositProps extends StockProps {
  price: number;
  image?: import("react").ReactNode;
  terms?: string;
  edition?: number;
  currency?: string;
  stock: number;
  release: string;
  percentages: readonly number[];
  onReserve: Commit<{ quantity: number; percent: number }>;
}

export function PreorderDeposit({
  price,
  image,
  edition,
  terms,
  currency,
  stock,
  release,
  percentages,
  onReserve,
  ...props
}: PreorderDepositProps) {
  const { deposit: t, common: c } = words.work.stock;
  const { format } = minorCurrency(currency);
  const [quantity, setQuantity] = useState(1);
  const [rate, setRate] = useState(percentages[0]);
  const percent = percentages.includes(rate) ? rate : percentages[0];
  const { now, later, total, valid } = reservation(price, quantity, stock, percent);
  return (
    <Sheet block mark={<Tag aria-hidden />} {...props} empty={!percentages.length}
      state={<StatusBadge tone={stock <= 2 ? "warning" : "neutral"}>{!stock ? c.sold : `${t.limit}: ${num(stock)}`}</StatusBadge>}
      detail={<span className="text-xs text-ink-secondary">{dayMonthYear(release)}</span>}>
      <Line>
        {image && <div className="size-18 overflow-hidden rounded-xl">{image}</div>}
        <div className="min-w-28 flex-1">
          <p className="text-sm font-medium">
            {num(quantity)} × {format(price)}
          </p>
          {edition && (
            <p className="text-xs text-ink-secondary">
              {words.work.stock.tools.edition} · {num(edition)}
            </p>
          )}
        </div>
        <QuantityStepper
          aria-label={c.units}
          value={quantity}
          min={1}
          max={stock}
          disabled={!stock}
          onValueChange={setQuantity}
        />
        {!valid && stock > 0 && <span role="status" className="text-destructive">
          {quantity > stock ? `${c.over}: ${num(quantity - stock)}` : c.invalid}
        </span>}
      </Line>
      <div className="space-y-2 p-4">
        <p className="text-heading font-medium">{t.rate}</p>
        <SegmentedControl
          aria-label={t.rate}
          layout="stretch"
          value={String(percent)}
          options={percentages.map((p) => ({ value: String(p), label: pct(p / 100) }))}
          onValueChange={(v) => setRate(Number(v))}
        />
      </div>
      <div className="m-4 rounded-xl bg-surface-sunken">
        <Line>
          <Fact name={`${t.now} · ${dayMonthYear(today())}`}>
            <span className="text-2xl">{format(now)}</span>
          </Fact>
          <Fact name={`${t.later} · ${dayMonthYear(release)}`}>
            <span className="text-figure">{format(later)}</span>
          </Fact>
        </Line>
        <Line className="border-t border-hairline">
          <span>{c.total}</span>
          <span>{format(total)}</span>
        </Line>
      </div>
      <Line>
        <span className="text-xs text-ink-secondary">{terms}</span>
        <Submit
          act={`${t.act} · ${format(now)}`}
          detail={`${num(quantity)} × ${props.label} · ${t.now}: ${format(now)} · ${t.later}: ${format(later)}`}
          disabled={!valid}
          onConfirm={() => onReserve({ quantity, percent })}
        />
      </Line>
    </Sheet>
  );
}
