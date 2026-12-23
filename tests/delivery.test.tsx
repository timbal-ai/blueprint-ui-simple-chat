import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { AttemptHistory } from "@/house/delivery/attempt-history";
import { ConditionGate } from "@/house/delivery/condition-gate";
import { byImpact, evaluate, markdown, newest, passes, position, projection, rankedCosts, waiting } from "@/house/delivery/model";
import { PeriodScorecard } from "@/house/delivery/period-scorecard";
import { WaitingQueue } from "@/house/delivery/waiting-queue";
import { words } from "@/house/locale";

const item = { id: "a", label: "First", at: "2026-01-02T08:00:00Z" };
const later = { id: "b", label: "Second", at: "2026-01-02T10:00:00+01:00" };

test("a gate accepts equality, rejects missing observations and closes with no checks", () => {
  const check = { ...item, value: 0, limit: 0, format: String };
  expect(passes({ ...check, direction: "minimum" })).toBe(true);
  expect(passes({ ...check, direction: "maximum", value: 1 })).toBe(false);
  expect(passes({ ...check, direction: "minimum", value: NaN })).toBe(false);
  expect(position(110, [98, 100])).toBe(1);
  expect(position(1, [0, 0])).toBe(0);
  const action = { act: "Proceed", question: "Proceed?", onConfirm: () => {} };
  const html = renderToStaticMarkup(<ConditionGate label="Gate" checks={[]} proceed={action} withdraw={{ ...action, act: "Stop" }} />);
  expect(html).toMatch(/<button[^>]*disabled[^>]*>[^]*Proceed/);
});

test("projection separates current and projected breaches and never divides by zero", () => {
  expect(projection([], 0, 30, 200)).toMatchObject({ used: 0, forecast: null, risk: false });
  expect(projection([100, 50], 10, 30, 200)).toMatchObject({ forecast: 450, reached: false, risk: true });
  expect(projection([250], 31, 30, 200)).toMatchObject({ forecast: 250, reached: true });
  expect(projection([200], 30, 30, 200).reached).toBe(true);
});

test("ordering uses instants, preserves ties, and doesn't change input", () => {
  const items = [item, later, { ...item, id: "c" }];
  expect(newest(items).map(row => row.id)).toEqual(["b", "a", "c"]);
  expect(items[0]).toBe(item);
  expect(waiting(items, "2026-01-02T10:00:00Z", 60).map(row => row.late)).toEqual([true, true, false]);
  expect(waiting([later], item.at, 0)[0].age).toBe(0);
  expect(waiting([], item.at, 0)).toEqual([]);
});

test("queue drops unsafe links", () => {
  const html = renderToStaticMarkup(<WaitingQueue label="Requests" items={[{ ...item, detail: "", href: "javascript:alert(1)" }]} now={later.at} targetMinutes={0} />);
  expect(html).not.toContain("javascript:");
});

test("impact uses affected people rather than raw counts", () => {
  const issue = { ...item, detail: "", hourly: [60], affected: 1 };
  expect(byImpact([issue, { ...issue, id: "b", hourly: [3], affected: 3 }])[0].id).toBe("b");
});

test("retry rate ties prefer higher time lost; reject impossible or empty runs", () => {
  const row = { ...item, runs: 10, recovered: 1, retries: 1, minutes: 3, paused: false };
  expect(rankedCosts([row, { ...row, runs: 0 }, { ...row, recovered: 11 }, { ...row, recovered: 0 }, { ...row, id: "b", minutes: 5 }])
    .map(r => [r.id, r.rate])).toEqual([["b", 0.1], ["a", 0.1]]);
});

test("no measurements or exceptions never create an empty exceptions heading", () => {
  const html = renderToStaticMarkup(<PeriodScorecard label="Metrics" comparison="Prior" metrics={[]} exceptions={{ label: "Incidents", items: [] }} />);
  expect(html).not.toContain("Incidents");
});

test("a same-instant retry replaces the latest response and removes retry on success", () => {
  const html = renderToStaticMarkup(<AttemptHistory label="Event" eventId="abc" onRetry={() => {}} attempts={[
    { ...item, response: "Disconnected", ok: false },
    { ...item, id: "b", response: "<accepted>", ok: true },
  ]} />);
  expect(html).toContain("&lt;accepted&gt;");
  expect(html).not.toContain("Disconnected");
  expect(html).not.toContain("<button");
});

test("all active criteria must match; an unknown attribute fails and no rules admit everyone", () => {
  const account = { ...item, values: { plan: "Plus" } };
  expect(evaluate(account, [{ ...item, id: "plan", allowed: ["Plus", "Pro"] }, { ...item, id: "region", allowed: ["EU"] }])
    .map(row => row.match)).toEqual([true, false]);
  expect(evaluate(account, []).every(row => row.match)).toBe(true);
});

test("digest preserves section order and excludes empty headings, multiline injections and omitted rows", () => {
  const titles = words.work.delivery.digest;
  expect(markdown([], titles)).toBe("");
  expect(markdown([{ ...item, section: "omit" }], titles)).toBe("");
  expect(markdown([{ ...item, section: "fix" }, { ...later, section: "add", label: "One\n## Two" }], titles))
    .toBe(`## ${titles.add}\n\n- One ## Two\n\n## ${titles.fix}\n\n- First`);
});
