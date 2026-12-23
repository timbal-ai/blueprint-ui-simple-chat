import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { HealthStrip } from "@/house/reliability/health-strip";
import { DayStrips } from "@/house/reliability/day-strips";
import { LimitBars } from "@/house/reliability/limit-bars";
import { RulePreview } from "@/house/reliability/rule-preview";
import { dateProblem, deliveryTracks, planJobs, previewEvents, type InventoryDay } from "@/house/reliability/repair";
import { RunTrace } from "@/house/reliability/run-trace";
import { uptimeWindow } from "@/house/charts/uptime-strips-model";

test("a retry is not a collision between two different business IDs", () => {
  const events = ["A", "B", "A"].map((key, i) => ({ key, id: String(i), at: "2026-12-01T12:30Z" }));
  expect(previewEvents(events, "off").every((event) => event.keep)).toBe(true);
  expect(previewEvents(events, "first").map((e) => e.keep)).toEqual([true, true, false]);
  expect(previewEvents(events, "last").map((e) => e.keep)).toEqual([false, true, true]);
  expect(deliveryTracks([...events, { ...events[0], id: "3", at: "2026-12-01T12:30:01Z" }], 4000)).toEqual([1, 1, 2, 1]);
  expect(renderToStaticMarkup(<RulePreview label="Test" kind="events" events={events} onEnable={() => {}} />)).not.toContain("NaN");
});

test("calendar planning replaces only known completed partitions, never busy ones", () => {
  const range = { from: "2026-12-01", to: "2026-12-05" };
  const inventory: InventoryDay[] = (["ready", "gaps", "queued", "loading"] as const).map((state, i) => ({
    state,
    date: `2026-12-0${i + 1}`,
    rows: 8,
  }));
  expect(planJobs(inventory, range, false, []).jobs).toEqual([range.from, "2026-12-02"]);
  expect(planJobs(inventory, range, true, []).jobs).toEqual(["2026-12-02"]);
  expect(planJobs(inventory, range, true, ["2026-12-02"]).jobs).toEqual([]);
  expect(planJobs([...inventory, inventory[0]], range, false, []).rows).toBe(8);
  expect(planJobs([], range, false, []).jobs).toEqual([]);
});

test("date failure identifies the impossible month or last legal day", () => {
  expect(dateProblem("29/02/2026", "dmy", "date")).toContain("28");
  expect(dateProblem("30/02/2024", "dmy", "date")).toContain("29");
  expect(dateProblem("23/02/2026", "mdy", "date")).toContain("23");
});

test("never hide failures below an inventory limit", () => {
  const rows = ["ok", "late", "failed"].map((label, i) => ({ id: label, label, target: 20, ms: [20, 21, null][i] }));
  const html = renderToStaticMarkup(<HealthStrip kind="service" label="Endpoints" rows={rows} limit={1} />);
  expect(html).toContain("late");
  expect(html).toContain("failed");
  expect(html).toContain("reliability-slow");
  expect(html).toContain("reliability-down");
});

test("uptime excludes absent measurements and counts an outage only once", () => {
  const date = "2026-12-01";
  const day = { date, down: 60, slow: 20 };
  const services = [{ label: "A", days: [day, day] }];
  expect(uptimeWindow(services, date).uptime).toBeCloseTo(23 / 24);
  const html = renderToStaticMarkup(<DayStrips kind="uptime" end={date} label="A" note="History" services={services} />);
  expect(html).toContain("linearGradient");
  for (const tone of ["green", "amber", "red"]) expect(html).toContain(`var(--status-${tone})`);
  expect(html).not.toContain("NaN");
});

test("empty and zero-cost reports stay finite", () => {
  for (const piece of [
    <RunTrace key="a" label="Run" started="2026-12-01T10:00Z" steps={[]} medianSeconds={0} />,
    <LimitBars key="b" kind="spend" label="Budget" budget={0} spent={0} forecast={0} credits={0} workloads={[]} />,
    <DayStrips key="c" kind="volume" label="Volume" days={[{ date: "2026-12-01", rows: 0, previous: null }]} />,
  ])
    expect(renderToStaticMarkup(piece)).not.toMatch(/NaN|Infinity/);
});
