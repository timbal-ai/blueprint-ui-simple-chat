import { describe, expect, test } from "bun:test";

import { readAddress, sortFromParam, sortToParam, writeAddress } from "@/house/list/table-address";
import { choicesOf, countsFor, filtersFromParams, filtersToParams, matchesWords, matchRows, offers, optionsFrom, passes, periodOfValue, shownRows, spanLabel, spanValue, startsAWord, withFilter, type TableField, type TableSpec } from "@/house/list/table-filter";
import { byPriority, fitSteps, FOLD_ACTIONS, TIGHT, type TableColumn } from "@/house/list/table-fit";
import { changedRow, keepPresent, pageState, toggleRow } from "@/house/list/table-selection";

interface Ticket {
  id: string;
  title: string;
  status: "open" | "waiting" | "done";
  tags: string[];
  age: number;
}

const ROWS: Ticket[] = [
  { id: "t1", title: "Sign-in loop on the café tablet", status: "open", tags: ["login"], age: 6 },
  { id: "t2", title: "Blank invoice PDF", status: "waiting", tags: ["billing", "pdf"], age: 9 },
  { id: "t3", title: "Export times out", status: "open", tags: [], age: 2 },
  { id: "t4", title: "Unit 10 shows twice", status: "done", tags: ["billing"], age: 30 },
];

const STATUS: TableField<Ticket> = { id: "status", label: "Status", options: [], value: (row) => row.status };
const TAGS: TableField<Ticket> = { id: "tags", label: "Tags", options: [], value: (row) => row.tags };
const SPEC: TableSpec<Ticket> = { search: { text: (row) => row.title }, fields: [STATUS, TAGS] };
const ids = (rows: Ticket[]) => rows.map((row) => row.id);

describe("a date field", () => {
  interface Bill { id: string; due: string | null; supplier: string }
  const TODAY = "2026-12-26"; // a Saturday
  const BILLS: Bill[] = [
    { id: "b1", due: "2026-11-30", supplier: "vidal" },
    { id: "b2", due: "2026-12-21", supplier: "vidal" },
    { id: "b3", due: "2026-12-26T09:30:00Z", supplier: "norte" },
    { id: "b4", due: "2027-01-01", supplier: "norte" },
    { id: "b5", due: null, supplier: "norte" },
  ];
  const DUE: TableField<Bill> = { id: "due", label: "Due", kind: "date", value: (row) => row.due };
  const SUPPLIER: TableField<Bill> = { id: "supplier", label: "Supplier", options: [{ value: "vidal", label: "Hermanos Vidal" }, { value: "norte", label: "Aguas del Norte" }], value: (row) => row.supplier };
  const by = (...values: string[]) => BILLS.filter((row) => passes(row, DUE, { field: "due", values }, TODAY)).map((row) => row.id);

  test("a named stretch follows today, whole weeks and months included", () => {
    expect(by("past")).toEqual(["b1", "b2"]);
    expect(by("today")).toEqual(["b3"]);
    expect(by("week")).toEqual(["b2", "b3"]);
    expect(by("next-7")).toEqual(["b3", "b4"]);
    expect(by("month")).toEqual(["b2", "b3"]);
    expect(by("last-month")).toEqual(["b1"]);
  });

  test("two days of one's own count both ends, and either end may be open", () => {
    expect(by("2026-11-30..2026-12-21")).toEqual(["b1", "b2"]);
    expect(by("2026-12-26..")).toEqual(["b3", "b4"]);
    expect(by("..2026-11-30")).toEqual(["b1"]);
    expect(by("nonsense")).toEqual([]);
    expect(periodOfValue(spanValue({ from: "2026-12-01", to: "2026-12-15" }))).toEqual({ from: "2026-12-01", to: "2026-12-15" });
  });

  test("a row with no date is in no stretch, and in its opposite", () => {
    expect(BILLS.filter((row) => passes(row, DUE, { field: "due", values: ["past"], not: true }, TODAY)).map((row) => row.id)).toEqual(["b3", "b4", "b5"]);
  });

  test("only the stretches that leave rows are offered, whatever is being typed", () => {
    const spec: TableSpec<Bill> = { fields: [DUE, SUPPLIER], search: { text: (row) => row.id }, query: "zzz" };
    const offered = choicesOf(BILLS.slice(0, 2), spec, DUE, TODAY).map((option) => [option.value, option.count]);
    expect(offered).toEqual([["past", 2], ["week", 1], ["month", 1], ["last-month", 1], ["last-30", 2]]);
    expect(offers(BILLS, DUE)).toBe(true);
    expect(offers(BILLS.slice(0, 1), DUE)).toBe(false);
  });

  test("the address keeps it as text and the token reads it", () => {
    const filters = [{ field: "due", values: ["2026-12-01..2026-12-15"] }];
    const params = filtersToParams(filters, { due: "due" }, new URLSearchParams());
    expect(filtersFromParams(params, { due: "due" })).toEqual(filters);
    expect(spanLabel("week")).not.toBe("week");
    expect(spanLabel("2027-01-05..2027-01-05", TODAY)).toContain("2027");
    expect(spanLabel("2026-12-01..", TODAY)).not.toContain("..");
  });

  test("typing finds a row by the words of its fields, and offers a value by the start of a word", () => {
    const spec: TableSpec<Bill> = { fields: [DUE, SUPPLIER], search: { text: (row) => row.id } };
    expect(matchRows(BILLS, { ...spec, query: "vidal" }).map((row) => row.id)).toEqual(["b1", "b2"]);
    expect(startsAWord("Hermanos Vidal", "vid")).toBe(true);
    expect(startsAWord("Hermanos Vidal", "ida")).toBe(false);
    expect(startsAWord("Hermanos Vidal", " ")).toBe(false);
  });
});

describe("filtering", () => {
  test("every word, in any order, without case or accents", () => {
    expect(matchesWords("Sign-in loop on the café tablet", "CAFE loop")).toBe(true);
    expect(matchesWords("Sign-in loop", "loop printer")).toBe(false);
    expect(matchesWords("anything", "   ")).toBe(true);
  });

  test("search, filters and their opposite", () => {
    expect(ids(matchRows(ROWS, { ...SPEC, query: "invoice" }))).toEqual(["t2"]);
    expect(ids(matchRows(ROWS, { ...SPEC, filters: [{ field: "status", values: ["open"] }] }))).toEqual(["t1", "t3"]);
    expect(ids(matchRows(ROWS, { ...SPEC, filters: [{ field: "tags", values: ["billing"], not: true }] }))).toEqual(["t1", "t3"]);
    expect(ids(matchRows(ROWS, { ...SPEC, filters: [{ field: "status", values: [] }] }))).toEqual(ids(ROWS));
  });

  test("a view narrows before everything else", () => {
    const views = [{ id: "all", label: "All" }, { id: "old", label: "Older than a week", match: (row: Ticket) => row.age > 7 }];
    expect(ids(matchRows(ROWS, { ...SPEC, views, viewId: "old" }))).toEqual(["t2", "t4"]);
    expect(ids(matchRows(ROWS, { ...SPEC, views, viewId: "all" }))).toEqual(ids(ROWS));
  });

  test("a field's counts leave out its own filter", () => {
    const spec = { ...SPEC, filters: [{ field: "status", values: ["open"] }, { field: "tags", values: ["billing"] }] };
    expect(Object.fromEntries(countsFor(ROWS, spec, STATUS))).toEqual({ waiting: 1, done: 1 });
    expect(Object.fromEntries(countsFor(ROWS, spec, TAGS))).toEqual({ login: 1 });
  });

  test("options come from the rows, in the language's order", () => {
    expect(optionsFrom(ROWS, (row) => row.tags)).toEqual([
      { value: "billing", label: "billing" },
      { value: "login", label: "login" },
      { value: "pdf", label: "pdf" },
    ]);
    expect(optionsFrom(ROWS, (row) => row.status, (value) => value.toUpperCase()).map((option) => option.label)).toEqual(["DONE", "OPEN", "WAITING"]);
  });

  test("the rows as the table shows them: numbers by value, text with its numbers in order", () => {
    expect(ids(shownRows(ROWS, { ...SPEC, sort: { id: "age", dir: "desc" }, sortBy: (row) => row.age }))).toEqual(["t4", "t2", "t1", "t3"]);
    expect(ids(shownRows(ROWS, { ...SPEC, sort: { id: "title", dir: "asc" }, sortBy: (row) => row.title }))).toEqual(["t2", "t3", "t1", "t4"]);
    expect(shownRows(ROWS, SPEC)).toEqual(ROWS);
  });

  test("setting one field keeps the others", () => {
    const filters = [{ field: "status", values: ["open"] }];
    expect(withFilter(filters, "tags", ["pdf"], true)).toEqual([...filters, { field: "tags", values: ["pdf"], not: true }]);
    expect(withFilter(filters, "status", [])).toEqual([]);
  });
});

describe("the address", () => {
  const names = { status: "status", tag: "tags" };

  test("filters go to parameters and back", () => {
    const filters = [{ field: "status", values: ["open", "waiting"] }, { field: "tags", values: ["a,b"], not: true }];
    const params = filtersToParams(filters, names, new URLSearchParams("page=2"));
    expect(params.get("status")).toBe("open,waiting");
    expect(params.get("page")).toBe("2");
    expect(filtersFromParams(params, names)).toEqual(filters);
    expect(filtersToParams([], names, params).has("status")).toBe(false);
  });

  test("an order is one word", () => {
    expect(sortToParam({ id: "due", dir: "desc" })).toBe("-due");
    expect(sortToParam(null)).toBe("");
    expect(sortFromParam("due")).toEqual({ id: "due", dir: "asc" });
    expect(sortFromParam("-")).toBeUndefined();
    expect(sortFromParam(null)).toBeUndefined();
  });

  test("a list's state round-trips, and its defaults stay out of the link", () => {
    const spec = { filters: names, defaultView: "all", defaultSort: { id: "due", dir: "asc" as const } };
    const state = { query: "north", filters: [{ field: "status", values: ["open"] }], viewId: "mine", sort: { id: "due", dir: "desc" as const } };
    const params = writeAddress(state, spec, new URLSearchParams("tab=2"));
    expect(params.toString()).toBe("tab=2&status=open&q=north&view=mine&sort=-due");
    expect(readAddress(params, spec)).toEqual(state);
    const bare = writeAddress({ query: "", filters: [], viewId: "all", sort: spec.defaultSort }, spec, new URLSearchParams());
    expect(bare.toString()).toBe("");
    expect(readAddress(bare, spec)).toEqual({ query: "", filters: [], viewId: "all", sort: spec.defaultSort });
  });
});

describe("row selection", () => {
  const order = ["a", "b", "c", "d", "e"];

  test("the header's box is on, off or mixed for the page", () => {
    expect(pageState(["a", "b"], [])).toBe(false);
    expect(pageState(["a", "b"], ["a"])).toBe("mixed");
    expect(pageState(["a", "b"], ["a", "b", "z"])).toBe(true);
  });

  test("a click toggles one row", () => {
    expect(toggleRow(order, [], "b", { anchor: null, range: false })).toEqual(["b"]);
    expect(toggleRow(order, ["b", "c"], "b", { anchor: "c", range: false })).toEqual(["c"]);
  });

  test("a shift-click takes every row between the anchor and the row, either way", () => {
    expect(toggleRow(order, ["b"], "d", { anchor: "b", range: true })).toEqual(["b", "c", "d"]);
    expect(toggleRow(order, ["e"], "b", { anchor: "e", range: true })).toEqual(["e", "b", "c", "d"]);
    expect(toggleRow(order, ["a", "b", "c", "d"], "c", { anchor: "a", range: true })).toEqual(["d"]);
    expect(toggleRow(order, [], "c", { anchor: "gone", range: true })).toEqual(["c"]);
  });

  test("which single row changed, and what is left when rows leave", () => {
    expect(changedRow(["a"], ["a", "b"])).toBe("b");
    expect(changedRow(["a", "b"], ["a"])).toBe("b");
    expect(changedRow(["a"], ["b"])).toBeNull();
    const chosen = ["a", "c"];
    expect(keepPresent(chosen, order)).toBe(chosen);
    expect(keepPresent(chosen, ["a", "b"])).toEqual(["a"]);
  });
});

describe("fitting the frame", () => {
  const column = (id: string, priority?: number): TableColumn<Ticket> => ({ id, header: id, priority });
  const COLUMNS = [column("id"), column("customer"), column("work", 3), column("owner", 3), column("due"), column("state", 1), column("amount", 1)];

  test("columns by priority, then the inset, then the row acts, then the 1s; never the first", () => {
    expect(fitSteps(COLUMNS, [], { foldActions: true })).toEqual(["owner", "work", "due", "customer", TIGHT, FOLD_ACTIONS, "amount", "state"]);
    expect(fitSteps(COLUMNS, [])).toEqual(["owner", "work", "due", "customer", TIGHT, "amount", "state"]);
  });

  test("a column a person brought back stays, and then so do the 1s", () => {
    expect(fitSteps(COLUMNS, ["customer"], { foldActions: true })).toEqual(["owner", "work", "due", TIGHT, FOLD_ACTIONS]);
  });

  test("a column written against the window is read as a priority", () => {
    expect(byPriority({ id: "due", header: "Due", className: "hidden md:table-cell text-right" })).toEqual({ id: "due", header: "Due", className: "text-right", priority: 4 });
  });
});
