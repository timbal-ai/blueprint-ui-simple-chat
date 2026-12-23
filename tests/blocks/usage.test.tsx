import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { apportion, cohorts, distribute, forecast, histogram, ratio, regressed, trace } from "@/house/usage/analysis";
import { breakdown, orderRows, stackDays } from "@/house/usage/shares";
import { LinkedTrends } from "@/house/usage/linked-trends";
import { RetentionGrid } from "@/house/usage/retention-grid";
import { IntervalCounts } from "@/house/usage/interval-counts";

describe("sample allocation", () => {
  test("whole people and stable ties even for tiny samples", () => {
    expect(apportion(2, [1, 1, 1])).toEqual([1, 1, 0]);
    expect(apportion(101, [0, 0])).toEqual([51, 50]);
    expect(apportion(0, [1, 2])).toEqual([0, 0]);
    expect(apportion(10, [])).toEqual([]);
  });

  test("a lock survives extremes, including a fully allocated group", () => {
    expect(distribute([35, 30, 35], 0, 1, 130)).toEqual([35, 65, 0]);
    expect(distribute([0, 100, 0], -1, 1, -10)).toEqual([50, 0, 50]);
    expect(distribute([0, 100, 0], 1, 0, 50)).toEqual([0, 100, 0]);
    for (let n = 0; n <= 100; n++) {
      const result = distribute([21, 19, 34, 26], 1, 0, n);
      expect(result[1]).toBe(19);
      expect(result.reduce((a, b) => a + b, 0)).toBe(100);
    }
  });
});

test("branch changes discard unreachable answers and bad routes stop", () => {
  const steps = [
    { id: "score", label: "Score", options: [{ label: "Low", value: "low", next: "why" }, { label: "High", value: "high" }] },
    { id: "why", label: "Why", options: [{ label: "Late", value: "late" }, { label: "Retry", value: "retry", next: "score" }] },
  ];
  expect([...trace(steps, { score: "high", why: "late" }).active]).toEqual([["score", "high"]]);
  expect(trace(steps, { score: "low", why: "retry" }).invalid).toBe(true);
  expect(trace(steps.slice(0, 1), { score: "low" }).invalid).toBe(true);
  expect(trace(steps, { score: "unknown" }).active.size).toBe(0);
  expect(trace([], {}).path).toEqual([]);
});

test("histogram preserves duplicates, empty buckets and upper boundaries", () => {
  expect(histogram([0, 10, 10, 30, -1, NaN], 10)).toEqual([[0], [10, 10], [], [30]]);
  expect(histogram([1], 0)).toEqual([]);
  expect(histogram([1e12], 1)[99]).toEqual([1e12]);
  const html = renderToStaticMarkup(<IntervalCounts label="Time" widths={[10]} unit="s" values={[]} />);
  expect(html).not.toContain('role="slider"');
});

test("only completed weeks expose cohort names", () => {
  const members = [{ name: "Mara", plan: "A", joined: "2026-01-01", returned: [1] }];
  expect(cohorts(members, "B")).toEqual([]);
  const html = (through: string) => renderToStaticMarkup(<RetentionGrid label="Returns" members={members} weeks={2} through={through} />);
  expect(html("2026-01-13")).not.toContain("Mara");
  expect(html("2026-01-14")).toContain("Mara");
});

test("ratios retain overages but do not invent a rate at zero volume", () => {
  expect(ratio(14, 10)).toBe(1.4);
  expect(ratio(0, 0)).toBeNull();
  expect(forecast(123, 0, 31)).toBeNull();
  expect(forecast(123, 2, 31)).toBe(1907);
  expect(regressed(0.5, 0.5)).toBe(false);
  expect(regressed(0.7, 0.5, true)).toBe(true);
});

test("sorting keeps null rates last and breaks ties in source order", () => {
  const { rows } = breakdown([
    { label: "A", amount: 100, requests: 0, hits: 0 },
    { label: "B", amount: 100, requests: 2, hits: 1 },
    { label: "C", amount: 200, requests: 4, hits: 3 },
  ]);
  expect(rows[0].share).toBe(0.25);
  expect(orderRows(rows, "unit", true).map(row => row.label)).toEqual(["B", "C", "A"]);
  expect(orderRows(rows, "cache", false).map(row => row.label)).toEqual(["B", "C", "A"]);
  expect(orderRows(rows, "label", true)[0].label).toBe("C");
  expect(breakdown([]).total).toBe(0);
});

test("hiding a series recalculates each day and the common denominator", () => {
  const days = [{ date: "2026-01-01", amounts: { a: 100, b: 20 } }, { date: "2026-01-02", amounts: { a: 30, b: 0 } }];
  expect(stackDays(days, ["a", "b"]).sum).toBe(150);
  expect(stackDays(days, ["b"])).toMatchObject({ columns: [20, 0], high: 20, sum: 20 });
  expect(stackDays([], []).high).toBe(1);
});

test("a lone zero reading has a finite plot and a full spoken equivalent", () => {
  const html = renderToStaticMarkup(<LinkedTrends label="Latency" primary="p95" secondary="Start" unit="ms" target={500}
    readings={[{ at: "2026-01-01T10:00:00Z", current: 0, prior: 100, secondary: 0 }]} />);
  expect(html).toContain('aria-valuetext=');
  expect(html).toContain("Start: 0 ms");
  expect(html).not.toContain("NaN");
});
