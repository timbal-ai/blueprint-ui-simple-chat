import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { AmountInput, type AmountCurrency } from "@/house/controls/amount-input";
import { amountCaret, displayAmount, editAmount } from "@/house/controls/amount-model";
import { num } from "@/house/format";

const decimal = num(1.1, 1)[1];

describe("amount input", () => {
  test("blank, zero, a pending decimal and leading zeros are distinct edits", () => {
    expect(editAmount("", 2)).toEqual({ value: null, text: "" });
    expect(editAmount("0", 2)).toEqual({ value: 0, text: "0" });
    expect(editAmount(decimal, 2)).toEqual({ value: 0, text: `0${decimal}` });
    expect(editAmount(`0007${decimal}0`, 2)).toEqual({ value: 7, text: `7${decimal}0` });
    expect(displayAmount(7, 2)).toBe(`7${decimal}00`);
  });

  test("money is in major units and typing extra decimals does not round up", () => {
    const input = `€${num(1987)}${decimal}469`;
    expect(editAmount(input, 2)).toEqual({ value: 1987.46, text: num(1987.46, 2) });
    expect(editAmount("1234567890123456", 2).value).toBe(123456789012);
    expect(displayAmount(100.9, 0)).toBe("101");
    expect(displayAmount(null, 2)).toBe("");
  });

  test("adding a separator preserves a caret before the last two digits", () => {
    expect(amountCaret("12345", 3, "12,345")).toBe(4);
    expect(amountCaret("12345", 5, "12,345")).toBe(6);
  });

  test("the invoice field uses a single non-interactive currency and reports the excess", () => {
    const currencies: AmountCurrency[] = [{ code: "EUR", name: "Euro", symbol: "€" }];
    const html = renderToStaticMarkup(
      <AmountInput label="Amount received" currencies={currencies} currency="EUR" layout="field" value={31.2}
        max={30} maxLabel="In full" helper="Outstanding" overMessage={(excess) => `Over: ${excess}`} />,
    );
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain(`Over: €1${decimal}20`);
    expect(html).toContain("In full");
    expect(html).not.toContain('role="combobox"');
  });
});
