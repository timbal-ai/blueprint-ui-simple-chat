import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { NodeFlow } from "@/house/charts/node-flow";
import { flowBalance } from "@/house/charts/node-flow-model";
import { lineSummary } from "@/house/charts/line-status-model";
import { LineStatus } from "@/house/charts/line-status";
import { tileScale } from "@/house/charts/tile-map-model";
import { TileMap } from "@/house/charts/tile-map";

test("flows keep opposite directions separate and count idle nodes neither way", () => {
  expect(flowBalance([4, -7, -3, 0].map(amount => ({ label: String(amount), amount })))).toEqual({ incoming: 4, outgoing: 10, peak: 7 });
  expect(flowBalance([]).peak).toBe(0);
});

test("the lowest throughput limits the line, but output belongs to the last station", () => {
  const stations = [35, 0, 21].map(rate => ({ rate, target: 40, label: String(rate) }));
  expect(lineSummary(stations)).toEqual({ bottleneck: 1, ceiling: 40, output: 21 });
  expect(lineSummary([stations[0], stations[0]]).bottleneck).toBeNull();
  expect(lineSummary([]).output).toBeUndefined();
});

test("tiles keep geographic gaps and handle equal values and negative ranges", () => {
  const tiles = [-8, 0, 8].map((value, i) => ({ code: String(i), label: String(i), value, row: 1, column: 2 * i + 1 }));
  const scale = tileScale(tiles);
  expect(scale.columns).toBe(5);
  expect(scale.peak).toBe(2);
  expect(scale.strength(0)).toBe(0.5);
  expect(tileScale(tiles.slice(0, 1)).strength(-8)).toBe(0.5);
});

test("zero and empty charts produce finite output", () => {
  const html = renderToStaticMarkup(<>
    <NodeFlow title="In transit" hub="Store" format={String} nodes={[{ label: "Dock", amount: 0 }]} />
    <TileMap title="Orders" tiles={[]} />
    <LineStatus title="Dispatch" stations={[]} format={String} />
  </>);
  expect(html).not.toMatch(/NaN|Infinity/);
  expect(html).toContain("Dock");
});
