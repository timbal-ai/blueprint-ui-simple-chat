import { expect, test } from "bun:test";
import { activityWeeks } from "@/house/charts/activity-heatmap-model";
import { candleScale } from "@/house/charts/candle-chart-model";
import { place } from "@/house/charts/chart-math";
import { gridMove, gridSpace, heatLevel } from "@/house/charts/heat-grid-model";
import { intervals } from "@/house/charts/histogram-chart-model";
import { hourlyTotals } from "@/house/charts/hour-heatmap-model";
import { closestPoint, leastSquares } from "@/house/charts/scatter-chart-model";
import { boxSummary } from "@/house/charts/spread-chart-model";

test("least squares handles negative slopes and constant coordinates", () => {
  expect(leastSquares([1, 2, 3].map((x) => ({ x, y: 7 - 2 * x })))).toEqual({ slope: -2, intercept: 7, r: -1 });
  expect(
    leastSquares([
      { x: 1, y: 2 },
      { x: 1, y: 4 },
    ]),
  ).toBeNull();
  expect(
    leastSquares([
      { x: 1, y: 2 },
      { x: 2, y: 2 },
    ])?.r,
  ).toBeNull();
  expect(
    closestPoint(
      [
        { x: 1, y: 2 },
        { x: 1, y: 4 },
      ],
      1,
      3.8,
    ),
  ).toBe(1);
});

test("whiskers exclude extremes without dropping duplicate values", () => {
  expect(boxSummary([])).toBeNull();
  expect(boxSummary([0])?.median).toBe(0);
  expect(boxSummary([-22, 1, 2, 2, 3, 4, 5, 30])).toMatchObject({
    q1: 1.75,
    median: 2.5,
    q3: 4.25,
    low: 1,
    high: 5,
    outliers: [-22, 30],
  });
});

test("bins include their lower edge and retain empty intervals and both tails", () => {
  expect(intervals([-0.2, 0, 0.3, 0.3], 0.1).map((b) => b.values)).toEqual([[-0.2], [], [0], [], [], [0.3, 0.3]]);
  expect(intervals([1], 0)).toEqual([]);
  expect(intervals([], 10)).toEqual([]);
  const bins = intervals([-1e12, 1e12], 1);
  expect(bins).toHaveLength(200);
  expect(bins.flatMap((b) => b.values)).toEqual([-1e12, 1e12]);
});

test("Sunday and Monday fall in adjacent calendar weeks, missing days are not zero", () => {
  const weeks = activityWeeks("2026-11-01", [2, 0, null, 3]);
  expect(weeks.cells.slice(6, 10)).toEqual([2, 0, null, 3]);
  expect(weeks.date(7)).toBe("2026-11-02");
  expect(weeks.total).toBe(5);
  expect([0, 1, 2, 3, 4].map((v) => heatLevel(v, 4))).toEqual([0, 1, 2, 3, 4]);
  expect(heatLevel(0, 0)).toBe(0);
});

test("hour and weekday totals intersect at the named cell, reachable on mobile", () => {
  const { days, hours, peak, cells } = hourlyTotals([
    [1, 2],
    [3, 7],
  ]);
  expect(days[1]).toBe(10);
  expect(hours[1]).toBe(9);
  expect(cells[peak]).toBe(7);
  expect(hourlyTotals([[0]]).peak).toBe(-1);
  const grid = gridSpace(240, 24, true);
  expect(grid.pick(grid.x(1) + 1, grid.y(1) + 1)).toBe(peak);
  expect(gridMove("ArrowRight", 1, 168)).toBe(peak);
  expect(gridMove("ArrowDown", 7, 168)).toBe(peak);
  expect(gridMove("ArrowUp", 0, 168)).toBe(0);
});

test("volume never obscures the lowest price", () => {
  const { scale, volumeHeight } = candleScale([{ label: "A", low: -5, open: 0, high: 9, close: 3, volume: 10 }]);
  expect(place(-5, scale, 200)).toBeLessThan(200 - volumeHeight(10, 200));
  expect(candleScale([]).volumeHeight(0, 200)).toBe(0);
});
