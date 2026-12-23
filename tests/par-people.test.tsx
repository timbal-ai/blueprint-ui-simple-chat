import { expect, test } from "bun:test";
import { canInvite, filterCounts, reportPath } from "../src/house/list/people-model";
import { closingRows, dealTotal, type SalesDeal } from "../src/house/list/sales-model";
import { byDay } from "../src/house/assistant/model";
import { moveCard } from "../src/house/list/board-model";
import { queueOrder } from "../src/house/record/decision-queue-model";
import { peopleEn, peopleEs } from "../src/house/locale/work/people";
import { draftParts, editDraft } from "../src/house/assistant/support-draft";

test("only explicitly sourced ranges are marked, even for repeated words", () => {
  const parts = draftParts({ text: "Oak / Oak", facts: [
    { start: 6, end: 9, source: "Invoice" },
    { start: 7, end: 9, source: "Overlap" },
    { start: -1, end: 2, source: "Bad start" },
    { start: 0, end: 10, source: "Bad end" },
  ] });
  expect(parts).toEqual([{text:"Oak / "}, {text:"Oak",source:"Invoice"}]);
});

test("editing a draft shifts untouched facts and removes changed claims", () => {
  const draft = {text:"3 boxes to Oak",facts:[
    {start:0,end:1,source:"Order"},
    {start:11,end:14,source:"Address"},
  ]};
  const revised = editDraft(draft,"12 boxes to Oak");
  expect(draftParts(revised)).toEqual([{text:"12 boxes to "},{text:"Oak",source:"Address"}]);
  expect(editDraft(revised,"12 boxes to Oar").facts).toEqual([]);
  expect(draft.facts[1].start).toBe(11);
});

const deal: SalesDeal = {
  id: "B", company: "Bay", name: "Ink", stage: "quoted", owner: "Al", amount: 3205, close: "2027-02-01",
};

test("closing list ignores undated deals, breaks ties by id, and preserves original order", () => {
  const rows = [deal, { ...deal, id: "A" }, { ...deal, id: "C", close: "2027-01-30" }, { ...deal, id: "D", close: undefined }];
  expect(closingRows(rows, "2027-02").map(d => d.id)).toEqual(["A", "B"]);
  expect(closingRows(rows, "").map(d => d.id)).toEqual(["C", "A", "B"]);
  expect(closingRows(rows, "2027-03")).toEqual([]);
  expect(rows[0]).toBe(deal);
});

test("money stays in minor units, even at zero and across currencies", () => {
  expect(dealTotal([deal, deal], "USD")).toMatch(/64[.,]10/);
  expect(dealTotal([deal], "JPY")).toMatch(/3.?205/);
  expect(dealTotal([], "EUR")).toMatch(/0[.,]00/);
});

test("full and overbooked workspaces refuse invitations; duplicates ignore case and spaces", () => {
  for (const seats of [-1, 0]) expect(canInvite("a@example.org", [], seats)).toBe(false);
  expect(canInvite(" a@EXAMPLE.org ", ["A@example.org"], 1)).toBe(false);
  expect(canInvite("x@@y.", [], 3)).toBe(false);
  expect(canInvite("a+new@example.org", [], 1)).toBe(true);
});

test("reporting paths stop at orphans and cycles without duplicating a person", () => {
  const rows = [{ id: "A", manager: "B" }, { id: "B", manager: "A" }, { id: "C", manager: "unknown" }];
  expect(reportPath(rows, "A")).toEqual([rows[1], rows[0]]);
  expect(reportPath(rows, "C")).toEqual([rows[2]]);
  expect(reportPath(rows, "missing")).toEqual([]);
});

test("counts preserve first appearance and include the whole set", () => {
  expect(filterCounts(["C", "B", "C"], "All", x => x).map(item => item.count)).toEqual([3, 2, 1]);
  expect(filterCounts([], "All", () => "")).toEqual([{ id: "", label: "All", count: 0 }]);
});

test("a move preserves all metadata and an invalid source cannot move", () => {
  const card = { id: "A", title: "Ink", column: "plan", comments: 4, progress: [2, 5] as const };
  expect(moveCard([card], "A", { column: "ready", index: 0 })).toEqual([{ ...card, column: "ready" }]);
  expect(moveCard([card], "B", { column: "ready", index: 0 })).toBeUndefined();
});

test("bad notification clocks are ignored without losing valid entries", () => {
  const item = { id: "B", read: false, at: "2027-02-04", text: "Review", kind: "mention" };
  const groups = byDay([{ ...item, at: "invalid" }, item], item.at);
  expect(groups.flatMap(([, list]) => list)).toEqual([item]);
});

test("a decided request leaves the waiting set and the oldest is first", () => {
  const item = { id: "A", title: "Print", who: "Press", since: "2027-02-04" };
  const { waiting } = queueOrder([item, { ...item, id: "B", since: "2027-01-30" }, { ...item, id: "C", decided: "yes" }]);
  expect(waiting.map(i => i.id)).toEqual(["B", "A"]);
});

test("both languages cover every people workflow", () => {
  expect(Object.keys(peopleEn).sort()).toEqual(Object.keys(peopleEs).sort());
});
