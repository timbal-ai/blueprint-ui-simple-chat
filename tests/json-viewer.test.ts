import { describe, expect, test } from "bun:test";

import { jsonEntries, jsonMove, jsonView } from "../src/house/controls/json-tree";

describe("JSON artifact tree", () => {
  const entries = jsonEntries({ invoice: { lines: [{ sku: "AX" }] }, "invoice.lines": false, note: null });

  test("copy paths distinguish literal keys, nested keys and array positions", () => {
    expect(entries.map((row) => row.path)).toEqual([
      "invoice", "invoice.lines", "invoice.lines[0]", "invoice.lines[0].sku", '["invoice.lines"]', "note",
    ]);
    expect(jsonEntries({ 'a"b': { "0": true } })[1].path).toBe('["a\\"b"]["0"]');
  });

  test("search opens only the matching path and leaves disclosure choices intact", () => {
    const closed = new Set<string>();
    const view = jsonView(entries, closed, " SkU ");
    expect(view.matches).toBe(1);
    expect(view.rows.map((row) => row.faint)).toEqual([false, false, false, false, true, true]);
    expect(jsonView(entries, closed, "AX").matches).toBe(0);
    expect(jsonView(entries, closed, "").rows.map((row) => row.key)).toEqual(["invoice", "invoice.lines", "note"]);
  });

  test("tree keys move to children, parents and visible edges only", () => {
    const { rows } = jsonView(entries, new Set(["invoice"]), "");
    expect(jsonMove(rows, 0, "ArrowRight")).toBe(1);
    expect(jsonMove(rows, 1, "ArrowRight")).toBe("toggle");
    expect(jsonMove(rows, 1, "ArrowLeft")).toBe(0);
    expect(jsonMove(rows, 0, "ArrowLeft")).toBe("toggle");
    expect(jsonMove(rows, 0, "End")).toBe(3);
    expect(jsonMove(rows, 3, "ArrowDown")).toBe(3);
    expect(jsonMove(rows, 3, "Home")).toBe(0);
    expect(jsonMove(rows, 0, " ")).toBe("toggle");
    expect(jsonMove(rows, 0, "Tab")).toBeUndefined();
  });

  test("empty branches and null values do not create phantom children", () => {
    const { rows } = jsonView(jsonEntries([{ }, [], null]), new Set(["[0]", "[1]"]), "");
    expect(rows.map((row) => row.size)).toEqual([0, 0, undefined]);
    expect(jsonMove(rows, 1, "ArrowRight")).toBe(1);
    expect(jsonMove([], 0, "End")).toBeUndefined();
  });
});
