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

  test("a negative keeps its sign, and a sign alone is not an amount yet", () => {
    expect(editAmount("-5", 2)).toEqual({ value: -5, text: "-5" });
    expect(editAmount("\u22121234", 2)).toEqual({ value: -1234, text: `-${num(1234)}` });
    expect(editAmount("-", 2)).toEqual({ value: null, text: "-" });
    expect(Object.is(editAmount("-0", 2).value, 0)).toBe(true);
    expect(editAmount("5-", 2).value).toBe(5);
    expect(amountCaret("-5", 1, "-5")).toBe(1);
  });

  test("a decimal typed with the keypad's dot is a decimal in every language", () => {
    const typed = [..."1234.50"].reduce((shown, key) => editAmount(shown + key, 2, shown).text, "");
    expect(editAmount(typed, 2).value).toBe(1234.5);
    expect(editAmount("20.50", 2, "")).toEqual({ value: 20.5, text: "20.50" });
    expect(editAmount("-20.5", 2, "").value).toBe(-20.5);
    // Written by the field as grouping, not typed.
    const grouped = num(1234);
    expect(editAmount(grouped, 2)).toEqual({ value: 1234, text: grouped });
    expect(editAmount(grouped.slice(0, -1), 2, grouped).value).toBe(123);
  });

  test("three decimals survive being read back from what the field shows", () => {
    for (const [keys, value] of [["0.129", 0.129], ["20.500", 20.5], ["1234.567", 1234.567], ["-0.129", -0.129]] as const) {
      const shown = [...keys].reduce((text, key) => editAmount(text + key, 3, text).text, "");
      expect(editAmount(shown, 3).value).toBe(value);
      expect(editAmount(shown + "9", 3, shown).value).toBe(value);
    }
    expect(editAmount(num(1234), 3).value).toBe(1234);
  });

  test("the caret stays by its digit around a typed dot", () => {
    const next = editAmount("12394.5", 2, "1234.5").text;
    expect(next).toBe(`${num(12394)}.5`);
    expect(amountCaret("12394.5", 4, next, "1234.5")).toBe(5);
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
