import { expect, test } from "bun:test";
import { flowLayout } from "@/house/charts/flow-chart-model";
import { funnel } from "@/house/charts/funnel-chart-model";
import { metricReading } from "@/house/charts/kpi-card-model";
import { packLabels } from "@/house/charts/labeled-lines-model";
import { visitHistory } from "@/house/charts/since-visit-model";
import { uptimeWindow } from "@/house/charts/uptime-strips-model";

test("step loss and overall conversion have different denominators", () => {
  const result = funnel([120, 40, 10].map(value => ({ label: String(value), value })));
  expect(result.conversion).toBeCloseTo(1 / 12);
  expect(result.rows[2]).toMatchObject({ loss: 30, change: -0.75 });
  expect(funnel([]).conversion).toBeNull();
  expect(funnel([{ label: "A", value: 0 }]).conversion).toBeNull();
});

test("ribbons conserve flow at each end, including tiny and zero channels", () => {
  const { sources, outcomes, links, total } = flowLayout([
    { source: "A", outcome: "C", value: 20 },
    { source: "A", outcome: "D", value: 1 },
    { source: "B", outcome: "C", value: 79 },
    { source: "B", outcome: "D", value: 0 },
  ], 68);
  expect(total).toBe(100);
  for (const nodes of [sources, outcomes]) {
    for (const node of nodes) {
      expect(node.indices.reduce((sum, i) => sum + links[i].size, 0)).toBeCloseTo(node.size);
      for (const i of node.indices) {
        const center = nodes === sources ? links[i].from : links[i].to;
        expect(Math.abs(center - node.y) + links[i].size / 2).toBeLessThanOrEqual(node.size / 2 + 1e-6);
      }
    }
  }
  expect(flowLayout([], 40).links).toEqual([]);
});

test("a metric keeps gaps and compares negative balances by absolute base", () => {
  const metric = { points: [-10, null, -5, null].map((value, i) => ({ label: String(i), value })), format: String };
  expect(metricReading(metric, null)).toMatchObject({ index: 2, figure: "-5", change: { text: "+50%" } });
  expect(metricReading(metric, 1).change).toBeNull();
  expect(metricReading({ ...metric, points: [] }, null).index).toBe(-1);
});

test("six endpoint labels fit even when all touch the same edge", () => {
  for (const y of [0, 120, 240]) {
    const centers = packLabels(Array.from({ length: 6 }, () => ({ y, height: 40 })), 240);
    expect(centers).toEqual([20, 60, 100, 140, 180, 220]);
  }
});

test("visit breakdown excludes the last day seen and reconciles to the change", () => {
  const entries = [30, 7, -12].map(amount => ({ label: "day", changes: [{ label: "net", amount }] }));
  expect(visitHistory(100, entries, 0)).toEqual({ values: [130, 137, 125], delta: -5, moves: [["net", -5]] });
  expect(visitHistory(100, entries, 4).delta).toBeNull();
});

test("missing days do not improve uptime, and slow minutes are not outages", () => {
  const end = "2026-12-23";
  const result = uptimeWindow([{ label: "A", days: [
    { date: end, down: 720, slow: 0 }, { date: "2026-12-22", down: 0, slow: 45 },
  ] }, { label: "B", days: [] }], end);
  expect(result.rows[0].readings).toHaveLength(90);
  expect(result.rows[0].readings[88].uptime).toBe(1);
  expect(result.rows[1].uptime).toBeNull();
  expect(result.uptime).toBe(0.75);
});
