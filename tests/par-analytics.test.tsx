import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { num } from "@/house/format";
import { apportion, cohorts, distribute, forecast, histogram, ratio, trace } from "../src/house/usage/analysis";
import { groupAllowances, usageCharges } from "../src/house/usage/usage-model";
import { breakdown, orderRows, stackDays } from "../src/house/usage/shares";
import { RateComparison } from "../src/house/usage/rate-comparison";
import { RevenueOverview } from "../src/house/usage/revenue-overview";
import { GrowthAnalytics } from "../src/house/usage/growth-analytics";
import { FailureLog } from "../src/house/usage/failure-log";
import { IntervalCounts } from "../src/house/usage/interval-counts";

describe("analytics windows", () => {
  test("unavailable periods and zero bases stay distinct from zero", () => {
    expect(ratio(0, 5)).toBe(0);
    expect(ratio(0, 0)).toBeNull();
    expect(forecast(300, 0, 30)).toBeNull();
    expect(forecast(300, 31, 30)).toBeNull();
    expect(forecast(300, 5, 30)).toBe(1800);
    for (const block of [
      <RevenueOverview label="Sales" subtitle="" groupLabel="Location" periods={[]} />,
      <GrowthAnalytics label="Acquisition" subtitle="" periods={[]} />,
      <FailureLog label="Runs" entries={[]} subject="Agent" />,
      <IntervalCounts label="Times" values={[]} widths={[]} unit="s" />,
    ])
      expect(renderToStaticMarkup(block)).not.toMatch(/NaN|Infinity|undefined/);
  });
  test("named observations keep duplicates and exact edges", () => {
    expect(histogram([0, 5.99, 6, 6, -1, Infinity], 6)).toEqual([
      [0, 5.99],
      [6, 6],
    ]);
    expect(histogram([1e8], 2)).toHaveLength(100);
    expect(histogram([3], 0)).toEqual([]);
    const markup = renderToStaticMarkup(
      <IntervalCounts label="Wait" names={["Acorn", "Birch"]} values={[6, 6]} widths={[6]} unit="s" />,
    );
    expect(markup).toContain("Acorn");
    expect(markup).toContain("Birch");
  });
  test("only matching members enter a filtered cohort", () => {
    const a = { name: "Jo", joined: "2026-04-01", plan: "Plus", returned: [1, 4] };
    expect(cohorts([a, { ...a, plan: "Lite" }], "Plus")).toEqual([[a.joined, [a]]]);
    const b = { ...a, joined: "2026-04-28" };
    expect(cohorts([a, b], "")).toHaveLength(2);
    expect(cohorts([a, b], "", true)).toEqual([[a.joined, [a, b]]]);
  });
  test("only the reached free response enters the preview", () => {
    const steps = [
      {
        id: "q",
        label: "Score",
        options: [
          { label: "A", value: "a", next: "x" },
          { label: "B", value: "b", next: "y" },
        ],
      },
      ...["x", "y"].map((id) => ({ id, label: id, options: [], freeText: true })),
    ];
    const answers = { q: "b", x: "Other path", y: "Later delivery" };
    expect([...trace(steps, answers).active]).toEqual([
      ["q", "b"],
      ["y", "Later delivery"],
    ]);
    expect(trace(steps, { ...answers, y: "  " }).active.size).toBe(1);
    expect(trace([{ id: "q", label: "?", options: [{ value: "b", label: "B", next: "q" }] }], answers).invalid).toBe(true);
  });
  test("locked allocation is stable at zero and at the upper bound", () => {
    expect(apportion(2, [1, 1, 1])).toEqual([1, 1, 0]);
    for (const n of [-5, 0, 1, 33, 99, 125]) {
      const shares = distribute([45, 35, 20], 0, 1, n);
      expect(shares[0]).toBe(45);
      expect(shares.reduce((a, b) => a + b, 0)).toBe(100);
      expect(apportion(103, shares).reduce((a, b) => a + b, 0)).toBe(103);
    }
  });
  test("independent grouping preserves spend and token totals", () => {
    const rows = [
      { label: "A", team: "T", tokens: 100, limit: 125, charges: { a: 41, b: 26 } },
      { label: "B", team: "T", tokens: 40, limit: 60, charges: { a: 13, b: 0 } },
    ];
    const models = ["a", "b", "c"].map((id) => ({ id, label: id, description: "", used: 0, allowance: 0 }));
    expect(groupAllowances(rows, true)).toEqual([{ label: "T", used: 140, limit: 185 }]);
    expect(groupAllowances(rows, false)).toHaveLength(2);
    const charges = usageCharges(rows, models);
    expect(charges.total).toBe(80);
    expect(charges.totals).toEqual([54, 26, 0]);
    expect(charges.byModel[1].values).toEqual([26, 0]);
    expect(
      stackDays(
        rows.map((r) => ({ date: r.label, amounts: r.charges })),
        ["a", "b", "c"],
      ).sum,
    ).toBe(charges.total);
  });
  test("undefined unit prices sort after known ones in both directions", () => {
    const { rows } = breakdown([
      { label: "A", amount: 0, requests: 0, hits: 0 },
      { label: "B", amount: 4, requests: 12, hits: 8 },
    ]);
    for (const direction of [true, false]) expect(orderRows(rows, "unit", direction)[1].label).toBe("A");
  });
  test("evaluation count and score use different units", () => {
    const html = renderToStaticMarkup(
      <RateComparison
        label="Quality"
        columns={["A", "B"]}
        direction="higher"
        rows={[
          { label: "Cases", first: 8, second: 5, outOf: 10, format: "count", failures: ["Case A"] },
          { label: "Score", first: 0.89, second: 0.91, format: "score" },
        ]}
      />,
    );
    expect(html).toContain("5 / 10");
    expect(html).toContain(num(0.91, 2));
    expect(html).not.toContain("91%");
  });
});
