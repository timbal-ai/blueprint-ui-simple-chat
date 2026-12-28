import { describe, expect, test } from "bun:test";

import { gutter, lineChange, lineCurve, lineKey, lineScale, makePlot, toggleLine } from "@/house/controls/line-plot";

describe("Line chart", () => {
  test("legend toggles do not hide the last visible line", () => {
    const ids = ["a", "b"];
    expect(toggleLine(ids, [], "b")).toEqual(["b"]);
    expect(toggleLine(ids, ["b"], "a")).toEqual(["b"]);
    expect(toggleLine(ids, ["b"], "b")).toEqual([]);
  });

  test("point navigation clamps at each end and Escape dismisses the reading", () => {
    expect(lineKey("ArrowLeft", 4, 4)).toBe(3);
    expect(lineKey("ArrowRight", 4, 4)).toBe(4);
    expect(lineKey("ArrowLeft", 0, 4)).toBe(0);
    expect(lineKey("Home", 2, 4)).toBe(0);
    expect(lineKey("End", 2, 4)).toBe(4);
    expect(lineKey("Escape", 2, 4)).toBeNull();
    expect(lineKey("Tab", 2, 4)).toBeUndefined();
  });

  test("the scale only covers the lines and periods actually displayed", () => {
    const lines = [
      { id: "a", label: "A", values: [-5, 10], previous: [10, 100] },
      { id: "b", label: "B", values: [0, 1000] },
    ];
    const plot = makePlot(lines, ["b"], false, 600, 200, 1);
    expect(plot.ticks).toEqual([-5, 0, 5, 10]);
    expect(plot.traces).toHaveLength(1);
    expect(plot.traces[0].earlier).toBeUndefined();
    expect(plot.x(0)).toBe(gutter);
    expect(plot.x(1)).toBe(600);
    const comparison = makePlot(lines, ["b"], true, 600, 200, 1);
    expect(comparison.y(10)).toBeGreaterThan(plot.y(10));
    expect(comparison.traces[0].earlier).toBeTruthy();
  });

  test("the line is defined for single observations, plateaus and missing data", () => {
    expect(lineScale([[4, 4]], 200).y(4)).toBe(103);
    expect(lineScale([[NaN]], 200).ticks).toEqual([0, 1]);
    expect(lineCurve([], (i) => i)).toBe("");
    expect(lineCurve([1, 2, 2, 1], (i) => i)).not.toMatch(/NaN|Infinity/);
    expect(makePlot([], [], false, 600, 200, 0).x(0)).toBe(318);
  });

  test("a zero baseline does not imply a percent change", () => {
    expect(lineChange(5, 0)).toBeNull();
    expect(lineChange(1)).toBeNull();
    expect(lineChange(12, 16)).toEqual({ up: false, text: "−25%" });
    expect(lineChange(102, 100)?.text).toMatch(/^\+2[.,]0%$/);
  });

  test("what is counted has whole marks: an axis never says 1 twice", () => {
    for (const most of [1, 2, 3, 4, 7, 23]) expect(lineScale([[0, most]], 200).ticks.every(Number.isInteger), String(most)).toBe(true);
    expect(lineScale([[0, 0.4]], 200).ticks.some((tick) => !Number.isInteger(tick))).toBe(true);
  });
});
