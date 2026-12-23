import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { goalProgress } from "@/house/charts/goal-rings-model";
import { shares } from "@/house/charts/share-model";
import { stackLayers } from "@/house/charts/stack-chart-model";
import { squarify, treeRows } from "@/house/charts/treemap-chart-model";
import { WaffleChart } from "@/house/charts/waffle-chart";
import { pct } from "@/house/format";

const items = [1, 1, 1, -10, NaN].map((value, i) => ({ label: String(i), value }));

test("angles are exact while whole cells distribute ties in key order", () => {
  const { rows, total } = shares(items, String);
  expect(total).toBe(3);
  expect(rows[2]!.start).toBeCloseTo(2 / 3);
  expect(rows.map(row => row.cells)).toEqual([34, 33, 33, 0, 0]);
  expect(shares([], String).rows).toEqual([]);
  expect(shares(items.slice(3), String).total).toBe(0);
  const svg = renderToStaticMarkup(<WaffleChart title="Orders" items={items} format={String} />);
  expect(svg.match(/<rect /g)).toHaveLength(100);
});

test("an exceeded goal fills just its ring and a missing target is not a zero score", () => {
  const { rows, average } = goalProgress([
    { label: "a", value: 150, target: 100 },
    { label: "b", value: 1, target: 2 },
    { label: "c", value: 0, target: 0 },
  ]);
  expect(rows[0]!.percent).toBe(pct(1.5));
  expect(rows.map(row => row.progress)).toEqual([1, 0.5, 0]);
  expect(average).toBe(pct(0.75));
});

test("stack totals, floors and key colours survive hiding, gaps and new data", () => {
  const series = [{ id: "a", label: "A", values: [1, 2] }, { id: "b", label: "B", values: [3, -1, 5] }];
  const all = stackLayers(series, 3, []);
  expect(all.totals).toEqual([4, 2, 5]);
  expect(all.layers[0]![0]).toEqual({ from: 3, to: 4 });
  const hidden = stackLayers(series, 3, ["a"]);
  expect(hidden.visible[0]!.color).toBe(all.visible[1]!.color);
  expect(hidden.sum).toBe(8);
  expect(stackLayers(series, 1, ["a", "b"]).totals).toEqual([4]);
});

test("nested totals are counted once and each leaf reads its global share", () => {
  const { rows, total } = treeRows([{ label: "Root", children: items }, { label: "Other", value: 1 }], String);
  expect(total).toBe(4);
  expect(rows[1]!.percent).toBe(pct(0.25));
  expect(squarify([], 30, 50)).toEqual([]);
  expect(squarify([{ index: 1, value: 0 }], 30, 50)).toEqual([]);
});

test("squarified strips preserve area without overlap across wide and narrow bounds", () => {
  const weights = Array.from({ length: 60 }, (_, index) => ({ index, value: index + 1 }));
  for (const [width, height] of [[700, 280], [240, 344]] as const) {
    const tiles = squarify(weights, width, height);
    expect(tiles).toHaveLength(60);
    tiles.forEach((tile, i) => {
      expect(tile.width * tile.height).toBeCloseTo(width * height * (tile.index + 1) / 1830);
      expect(tile.x + tile.width).toBeLessThanOrEqual(width + 1e-8);
      expect(tile.y + tile.height).toBeLessThanOrEqual(height + 1e-8);
      for (const other of tiles.slice(i + 1)) {
        expect(Math.min(tile.x + tile.width - other.x, other.x + other.width - tile.x,
          tile.y + tile.height - other.y, other.y + other.height - tile.y)).toBeLessThan(1e-8);
      }
    });
  }
});
