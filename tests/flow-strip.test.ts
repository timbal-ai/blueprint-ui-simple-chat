import { describe, expect, test } from "bun:test";

import { flowColumns, STEP_GAP, STEP_MIN } from "@/house/list/flow-strip-fit";

const row = (columns: number) => columns * STEP_MIN + (columns - 1) * STEP_GAP;

describe("a row of steps", () => {
  test("nine steps: in a row, five over four, three by three, then a list", () => {
    expect(flowColumns(9, row(9))).toBe(9);
    expect(flowColumns(9, row(9) - 1)).toBe(5);
    expect(flowColumns(9, row(5))).toBe(5);
    expect(flowColumns(9, row(5) - 1)).toBe(3);
    expect(flowColumns(9, row(3))).toBe(3);
    expect(flowColumns(9, row(3) - 1)).toBeNull();
  });

  test("never more columns than fit, at any width", () => {
    for (let count = 1; count <= 12; count += 1) {
      for (let width = 0; width <= 1600; width += 7) {
        const columns = flowColumns(count, width);
        if (columns === null) continue;
        expect(row(columns)).toBeLessThanOrEqual(width);
        expect(columns).toBeGreaterThanOrEqual(2);
        expect(Math.ceil(count / columns)).toBeLessThanOrEqual(3);
      }
    }
  });

  test("a single column is the list", () => {
    expect(flowColumns(1, 1600)).toBeNull();
    expect(flowColumns(2, row(2))).toBe(2);
    expect(flowColumns(2, row(2) - 1)).toBeNull();
  });
});
