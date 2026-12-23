import { useState } from "react";
import { currencies } from "@/house/controls/amount-model";
import { dayMonthYear, num } from "@/house/format";
import { SortArrows } from "@/house/icons";
import { words } from "@/house/locale";
import { IconButton } from "@/stacks/ui/icon-button";
import { convert } from "./calculations";
import type { Account, Write } from "./ledger";
import { MinorField } from "./minor-field";
import { Change, Group, Row, Sheet } from "./parts";

export interface CurrencyConverterProps extends Omit<Account, "currency"> {
  base: string; quote: string; amount: number;
  /** Quote units per one base unit and the ISO day the quote applies to. */
  rate: number; date: string; onRefresh?: Write;
}

export function CurrencyConverter({ base, quote, amount, rate, date, onRefresh, ...props }: CurrencyConverterProps) {
  const { fx: t, common } = words.parts.commerce;
  const [flipped, setFlipped] = useState(false);
  const [edit, setEdit] = useState<{ code: string; value: number | null }>({ code: base, value: amount });
  const options = [base, quote].map(code => currencies.find(c => c.code === code) ?? { code, name: code, symbol: "" });
  const [from, to] = flipped ? [quote, base] : [base, quote];
  const swap = () => setFlipped(!flipped);
  const target = edit.value === null ? null : convert(edit.value, base, quote, rate, edit.code === quote);
  const valid = base !== quote && rate > 0 && Number.isFinite(rate) && (edit.value === null || target !== null);
  function field(code: string, label: string) {
    return <MinorField key={code} label={label} currency={code} options={options} onCurrencyChange={swap}
      amount={code === edit.code ? edit.value : target} onChange={value => setEdit({ code, value })} />;
  }
  return <Sheet {...props}>
    <div>
      {field(from, t.from)}
      <div className="flex justify-center py-1"><IconButton variant="ghost" aria-label={t.swap} onClick={swap}><SortArrows /></IconButton></div>
      {field(to, t.to)}
    </div>
    <Group>
      {valid ? <div aria-live="polite">
        <Row label={`1 ${from}`}>{num(flipped ? 1 / rate : rate, 8)} {to}</Row>
        <Row label={`1 ${to}`}>{num(flipped ? rate : 1 / rate, 8)} {from}</Row>
      </div> : <p role="alert">{common.invalid}</p>}
      <Row label={t.updated}>{dayMonthYear(date)}</Row>
      {onRefresh && <Change label={t.refresh} run={onRefresh} />}
    </Group>
  </Sheet>;
}
