import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { estimate } from "@/gallery/screens/quote-data";
import { AmountBreakdown } from "@/house/figures/amount-breakdown";
import { minorCurrency } from "@/house/format";
import { fieldPlace } from "@/house/menu/field-place";

const flat = (text: string) => text.replace(/\s/g, " ");

describe("field placement", () => {
  test("the field replaces its anchor, clamping to the visible area above the keyboard", () => {
    const rect = { top: 72, bottom: 104, left: 16, width: 280 };
    const viewport = { offsetTop: 0, offsetLeft: 0, width: 375, height: 700 };
    expect(fieldPlace(rect, viewport, 700, 8)).toEqual({ top: 72, left: 16, width: 280, maxHeight: 620, side: "bottom" });
    const keyboard = { ...viewport, offsetTop: 20, height: 310 };
    expect(fieldPlace({ ...rect, top: 300, bottom: 332, width: 480 }, keyboard, 700, 8))
      .toEqual({ bottom: 378, left: 8, width: 359, maxHeight: 294, side: "top" });
  });
});

describe("draft amounts", () => {
  test("a service unlocks the tax estimate; the discount applies before the extra hour", () => {
    const { unit } = minorCurrency();
    expect(estimate("", "6", false, false).tax).toBeNull();
    const { subtotal, discount, extra, tax } = estimate("audit", "6", true, true);
    expect([subtotal, discount, extra, tax]).toEqual([450 * unit, -45 * unit, 75 * unit, Math.round(100.8 * unit)]);
  });

  test("minor units and currency placement follow the document and locale", () => {
    expect(flat(minorCurrency("EUR", "es-ES").format(1275, true))).toBe("12,75 € EUR");
    expect(flat(minorCurrency("USD", "en-US").format(-50, true))).toBe("-$0.50 USD");
    expect(minorCurrency("JPY", "en-US").unit).toBe(1);
    expect(minorCurrency("KWD", "en-US").unit).toBe(1000);
    expect(minorCurrency("KWD", "en-US").format(1015, true).match(/KWD/g)).toHaveLength(1);
  });

  test("sum signed integers once, skipping pending lines; an invalid value is not zero", () => {
    const render = (refund: number) => renderToStaticMarkup(createElement(AmountBreakdown, {
      title: "Estimate", totalLabel: "Total", currency: "USD",
      lines: [
        { id: "hours", label: "Analysis", amountMinor: 1295 },
        { id: "discount", label: "Discount", amountMinor: refund },
        { id: "fee", label: "Fees", amountMinor: null, detail: "Pending" },
      ],
    }));
    const html = render(-100);
    expect(html).toContain(minorCurrency("USD").format(1195, true));
    expect(html).toContain("Pending");
    expect(render(0.5)).toContain("—");
  });
});
