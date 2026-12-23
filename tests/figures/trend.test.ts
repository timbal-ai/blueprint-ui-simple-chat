import { describe, expect, test } from "bun:test";

import { changeOf, hasValue, monotonePath, nearestIndex, niceScale, runsOf, sparkPath, sparkPoints, tickIndices } from "@/house/figures/trend-math";

describe("a series with days not posted yet", () => {
  test("a null is a gap: the line runs per stretch of values", () => {
    expect(runsOf([1, 2, null, 4, 5, null, null])).toEqual([
      [0, 1],
      [3, 4],
    ]);
    expect(runsOf([null, null])).toEqual([]);
    expect(hasValue(0)).toBe(true);
    expect(hasValue(null)).toBe(false);
    expect(hasValue(Number.NaN)).toBe(false);
  });

  test("the sparkline breaks at a gap and never falls to zero", () => {
    const points = sparkPoints([10, 20, null, 30, null], 100, 22);
    expect(points[2]).toBeNull();
    expect(points[4]).toBeNull();
    const path = sparkPath(points);
    expect(path.match(/M/g)?.length).toBe(2);
    // The floor (value 0) would sit at y = 20; no drawn point is there.
    for (const point of points) if (point) expect(point.y).toBeLessThan(20);
    expect(sparkPath(sparkPoints([null, null], 100, 22))).toBe("");
  });

  test("a change needs both values and a base above zero", () => {
    expect(changeOf(15, 10)).toBeCloseTo(0.5);
    expect(changeOf(null, 10)).toBeNull();
    expect(changeOf(15, null)).toBeNull();
    expect(changeOf(15, 0)).toBeNull();
  });
});

describe("the chart's numbers", () => {
  test("a round scale from zero", () => {
    expect(niceScale(831)).toEqual({ top: 900, ticks: [0, 300, 600, 900] });
    expect(niceScale(0).top).toBeGreaterThan(0);
  });

  test("the curve never overshoots its points", () => {
    const points = [0, 40, 40, 10, 80, 80, 0].map((y, x) => ({ x: x * 10, y }));
    const numbers = monotonePath(points).match(/-?\d+(\.\d+)?/g)!.map(Number);
    const ys = numbers.filter((_, index) => index % 2 === 1);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(80);
  });

  test("dates under the plot and the point under the pointer", () => {
    expect(tickIndices(30, 580)).toEqual([0, 3, 6, 9, 12, 15, 18, 21, 24, 27]);
    expect(nearestIndex(0, 50, 500, 30)).toBe(0);
    expect(nearestIndex(9999, 50, 500, 30)).toBe(29);
    expect(nearestIndex(300, 50, 500, 30)).toBe(15);
  });
});
