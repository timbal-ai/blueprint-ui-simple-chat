import { useState } from "react";
import { Keypad } from "@/house/controls/keypad";
import { AmountInput } from "@/house/controls/amount-input";
import { decimalValue, separator } from "@/house/controls/field-values";
import { currencies } from "@/house/controls/amount-model";

export default function KeypadSample() {
  const [value, setValue] = useState("");
  return (
    <div data-field-demo="keypad" className="mx-auto w-full max-w-xs space-y-3 text-body text-ink">
      <p className="font-medium">Cash received</p>
      <AmountInput layout="field" currencies={currencies.filter(unit => unit.code !== "JPY")} value={decimalValue(value)}
        onValueChange={amount => setValue(amount === null ? "" : String(amount).replace(".", separator))} />
      <Keypad value={value} onChange={setValue} />
    </div>
  );
}
