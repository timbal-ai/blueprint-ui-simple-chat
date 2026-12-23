import { expect, test } from "bun:test";

import { barGeometry, lastColumn } from "@/house/charts/bar-chart-model";
import { byGap } from "@/house/charts/gap-chart-model";
import { radarProfile } from "@/house/charts/radar-chart-model";
import { rankedRows } from "@/house/charts/rank-chart-model";
import { slopeLayout, spreadLabels } from "@/house/charts/slope-chart-model";
import { targetRows } from "@/house/charts/target-bars-model";

test("grouped columns stay apart in a dense series and do not skip zero", () => {
  const a = barGeometry(240 / 60, 3, 0);
  const b = barGeometry(240 / 60, 3, 1);
  expect(a.offset + a.width).toBeLessThan(b.offset);
  expect(b.offset).toBe(0);
  expect(lastColumn(["a", "b", "c"], [{ label: "change", values: [-1, 0, null] }])).toBe(1);
  expect(lastColumn([], [])).toBe(-1);
});

test("thresholds stay ordered even for negative results", () => {
  expect(targetRows([{ label: "margin", actual: -4, target: 2, bands: [1, -2] }]))
    .toEqual([{ label: "margin", actual: -4, target: 2, low: -2, high: 1 }]);
});

test("distance sorts both directions and preserves ties", () => {
  const rows = [{ label: "a", before: 1, after: 3 }, { label: "b", before: 3, after: -2 }, { label: "c", before: 3, after: 1 }];
  expect(byGap(rows).map((row) => row.label)).toEqual(["b", "a", "c"]);
  expect(rows[0]!.label).toBe("a");
});

test("slope labels fit sixty tied endpoints without moving the data", () => {
  const { lines, nearest, height } = slopeLayout(Array.from({ length: 60 }, (_, i) => ({ label: String(i), before: 2, after: 2 })));
  expect(lines[59]!.right).toBeLessThan(height);
  lines.forEach((line, i) => {
    expect(line.end).toBe(lines[0]!.end);
    if (i) expect(line.left - lines[i - 1]!.left).toBeGreaterThanOrEqual(22);
    expect(nearest(0, line.left, 320)).toBe(i);
  });
  expect(spreadLabels([130, 0, 129], 130)).toEqual([130, 0, 108]);
});

test("ranking includes negative values and ignores invalid numbers", () => {
  expect(rankedRows([-5, 3, NaN, 0].map((value) => ({ value, label: "a" }))).map((item) => item.value)).toEqual([3, 0, -5]);
});

test("radar reads all axes clockwise from the top, never fills missing comparisons with zero", () => {
  expect(radarProfile([], 0)).toBeNull();
  for (const count of [3, 4, 5, 6, 7, 8]) {
    const axes = Array.from({ length: count }, (_, i) => ({ label: String(i), value: 0, comparison: i ? 4 : undefined }));
    const model = radarProfile(axes, 0)!;
    expect(model.average).toBe(0);
    expect(model.comparison).toBe(false);
    expect(model.max).toBeGreaterThan(0);
    axes.forEach((_, i) => {
      const { x, y } = model.point(i, 70);
      expect(model.nearest(150 + x, 130 + y, 300, 260)).toBe(i);
    });
  }
});
