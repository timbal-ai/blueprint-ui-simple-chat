import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

import { BlockedWork } from "@/house/list/blocked-work";
import { byReason, stoppedRows, type StoppedWork } from "@/house/list/blocked-work-model";

const now = "2027-01-10T12:00:00Z";
const reasons = [{ id: "part", label: "Part", limit: 1440 }, { id: "ok", label: "Approval" }, { id: "none", label: "Unused" }];
const items: StoppedWork[] = [
  { id: "new", title: "New", since: "2027-01-10T10:00:00Z", reason: "part", why: "w", next: "Order" },
  { id: "old", title: "Old", since: "2027-01-04T12:00:00Z", reason: "part", why: "w", next: "Call" },
  { id: "ask", title: "Ask", since: "2027-01-08T12:00:00Z", reason: "ok", why: "w" },
  { id: "done", title: "Chased", since: "2026-12-01T12:00:00Z", reason: "part", why: "w", next: "Again", chased: { label: "Asked", at: now } },
];

test("the longest stopped leads and what was chased does not count as waiting for someone", () => {
  const { open, chased } = stoppedRows(items, reasons, now);
  expect(open.map((row) => row.item.id)).toEqual(["old", "ask", "new"]);
  expect(chased.map((row) => row.item.id)).toEqual(["done"]);
  // Only a reason with a limit can be past it, and an unreadable or future date is never negative.
  expect(open.map((row) => row.late)).toEqual([true, false, false]);
  expect(stoppedRows([{ ...items[0], since: "soon" }, { ...items[1], since: "2027-02-01T00:00:00Z" }], reasons, now).open.map((row) => row.minutes)).toEqual([0, 0]);
  expect(byReason(open, reasons).map(({ id, count, longest }) => [id, count, longest])).toEqual([["part", 2, 8640], ["ok", 1, 2880]]);
});

test("each item links to its page; without an act to run there is no button for it", () => {
  const draw = (props = {}) => renderToStaticMarkup(<MemoryRouter><BlockedWork label="Stopped" items={items} reasons={reasons} now={now} {...props} /></MemoryRouter>);
  const linked = draw({ rowHref: (item: StoppedWork) => `/jobs/${item.id}`, page: true });
  for (const { id } of items) expect(linked).toContain(`href="/jobs/${id}"`);
  expect(linked).not.toContain("<h2");
  expect(draw()).not.toContain("<a ");
  expect(draw()).not.toContain(">Order<");
  expect(draw({ onNext: () => {} })).toContain(">Order<");
  expect(draw({ reason: "gone" })).toContain("Old");
});
