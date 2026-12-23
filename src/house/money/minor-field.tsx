import { config } from "@/app/config";
import { AmountInput, type AmountCurrency } from "@/house/controls/amount-input";
import { currencies } from "@/house/controls/amount-model";
import { minorCurrency } from "@/house/format";
import "@/styles/minor-field.css";

/** AmountInput edits major units. Keep those values strictly inside this adapter. */
export function MinorField({ label, amount, currency = config.currency, onChange, options, onCurrencyChange }: {
  label: string; amount: number | null; currency?: string; onChange: (amount: number | null) => void;
  options?: readonly AmountCurrency[]; onCurrencyChange?: (code: string) => void;
}) {
  const { unit } = minorCurrency(currency);
  const available = options ?? [currencies.find(c => c.code === currency) ?? { code: currency, name: currency, symbol: "" }];
  return <AmountInput className="minor-field" layout="field" label={label} currencies={available} currency={currency} onCurrencyChange={onCurrencyChange}
    value={amount === null ? null : amount / unit} onValueChange={v => onChange(v === null ? null : Math.round(v * unit))} />;
}

export function MoneyBar({ amounts }: { amounts: readonly number[] }) {
  return <div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-fill">
    {amounts.map((amount, i) => amount > 0 && <span key={i} className="bg-ink" style={{ flex: amount, opacity: 1 - i * 0.72 / Math.max(1, amounts.length - 1) }} />)}
  </div>;
}
