import { useState } from "react";
import { Select } from "@/house/controls/select";
import { dayMonthYear, minorCurrency, num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { reservation } from "./commerce";
import { Count, Fact, Line, Sheet, Submit, type Commit, type StockProps } from "./fields";

export interface PreorderDepositProps extends StockProps {
  price: number;
  currency?: string;
  stock: number;
  release: string;
  percentages: readonly number[];
  onReserve: Commit<{ quantity: number; percent: number }>;
}

export function PreorderDeposit({ price, currency, stock, release, percentages, onReserve, ...props }: PreorderDepositProps) {
  const { deposit: t, common: c } = words.work.stock;
  const { format } = minorCurrency(currency);
  const [quantity, setQuantity] = useState(1);
  const [rate, setRate] = useState(percentages[0]);
  const percent = percentages.includes(rate) ? rate : percentages[0];
  const { now, later, total, valid } = reservation(price, quantity, stock, percent);
  return <Sheet {...props} empty={!percentages.length} detail={<span>{format(price)}</span>}>
    <Line>
      <div className="w-32"><Select label={t.rate} value={String(percent)} options={percentages.map(p => ({ value: String(p), label: pct(p / 100) }))}
        onValueChange={v => setRate(Number(v))} /></div>
      <Count name={c.units} label={c.units} value={quantity} invalid={!valid} onChange={setQuantity} />
      <span role="status" className={valid ? "text-ink-secondary" : "text-destructive"}>
        {!stock ? c.sold : `${t.limit}: ${num(stock)}`}{quantity > stock && stock > 0 ? ` · ${c.over}: ${num(quantity - stock)}` : !quantity ? ` · ${c.invalid}` : null}
      </span>
    </Line>
    <Line>
      <Fact name={t.now}><span className="text-2xl">{format(now)}</span></Fact>
      <Fact name={`${t.later} · ${dayMonthYear(release)}`}>{format(later)}</Fact>
    </Line>
    <Line>
      <span>{c.total} · {format(total)}</span>
      <Submit act={t.act} detail={`${num(quantity)} × ${props.label} · ${t.now}: ${format(now)} · ${t.later}: ${format(later)}`}
        disabled={!valid} onConfirm={() => onReserve({ quantity, percent })} />
    </Line>
  </Sheet>;
}
