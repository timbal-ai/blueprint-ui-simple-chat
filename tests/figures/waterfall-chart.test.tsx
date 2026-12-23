import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { WaterfallChart, type WaterfallStep } from "@/house/figures/waterfall-chart";
import { waterfallBalances, waterfallKey, waterfallLayout, waterfallTip } from "@/house/figures/waterfall-model";

const steps: WaterfallStep[] = [
  { label: "Today", value: 100 },
  { label: "Invoices", value: 40 },
  { label: "Bills", value: -165 },
  { label: "Balance", type: "total" },
];

test("a total shows the balance since the opening amount and does not count twice", () => {
  const balances = waterfallBalances([...steps, { label: "Repayment", value: 5 }]);
  expect(balances.map(({ start, end }) => [start, end])).toEqual([[0, 100], [100, 140], [140, -25], [0, -25], [-25, -20]]);
  const result = waterfallLayout(steps, 600, String);
  expect(result.net).toBe("−125");
  expect(result.closing).toBe("-25");
  expect(result.bars[2].upper).toBeLessThan(result.zero);
  expect(result.bars[2].lower).toBeGreaterThan(result.zero);
});

test("zero, empty and narrow plots are finite, and readings stay in bounds", () => {
  const zeros = waterfallLayout([{ label: "Cash", value: 0 }, { label: "Final", type: "total" }], 225, String);
  expect(zeros.bars.every(({ upper }) => Number.isFinite(upper))).toBe(true);
  expect(waterfallLayout([], 320, String).bars).toEqual([]);
  const layout = waterfallLayout(steps, 220, String);
  expect(layout.sparse).toBe(true);
  layout.bars.forEach((_, index) => {
    const { style } = waterfallTip(layout, index);
    expect(style.left).toBeGreaterThanOrEqual(0);
    expect(style.left + style.width).toBeLessThanOrEqual(layout.width);
  });
});

test("navigation stays on the visible steps; the chart has one tab stop and accessible values", () => {
  expect(waterfallKey("ArrowLeft", 0, 4)).toBe(0);
  expect(waterfallKey("ArrowDown", 1, 4)).toBe(2);
  expect(waterfallKey("End", 1, 4)).toBe(3);
  expect(waterfallKey("ArrowRight", 3, 4)).toBe(3);
  expect(waterfallKey("Home", 3, 4)).toBe(0);
  expect(waterfallKey("Tab", 3, 4)).toBeUndefined();
  const html = renderToStaticMarkup(<WaterfallChart steps={steps} format={String} title="Cash" />);
  expect(html.match(/tabindex="0"/gi)).toHaveLength(1);
  expect(html).toContain("Bills: −165");
  expect(html).toContain("Balance: -25");
});
