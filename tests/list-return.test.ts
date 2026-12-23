import { describe, expect, test } from "bun:test";

import { decisionsOf, queueOf } from "@/gallery/screens/approvals-data";
import { calendarStart, mondayOf, shiftId, SHIFTS } from "@/gallery/screens/cover-data";
import { boardOrder, JOINERS } from "@/gallery/screens/joiners-data";
import { spanFromParam } from "@/gallery/screens/visits-data";
import { today } from "@/house/format";
import { pageFromParam, readAddress, writeAddress } from "@/house/list/table-address";
import { backState, cleanSearch, neighbours, readOrigin } from "@/lib/list-return";

describe("dedicated records", () => {
  const search = "?q=two%20words&sort=-date&view=active&page=2&filter=a%2Cb";
  const origin = { list: "/things", search, opened: "/things/one", scroll: [{ top: 123, left: 9 }] };

  test("return accepts only the intended list and its exact query, never a path from history", () => {
    expect(readOrigin({ origin }, "/things")).toEqual(origin);
    expect(readOrigin({ origin }, "/elsewhere")).toBeUndefined();
    for (const bad of ["//outside.invalid", "https://outside.invalid", "/things", "?a#b", "?x\nz", "?" + "a".repeat(2000), null, 1, []]) {
      expect(cleanSearch(bad)).toBeUndefined();
      expect(readOrigin({ origin: { ...origin, search: bad } }, "/things")).toBeUndefined();
    }
    expect(readOrigin({ origin: { ...origin, opened: "/things-else/one" } }, "/things")).toBeUndefined();
    expect(readOrigin({ origin: { ...origin, scroll: [null, { top: Infinity, left: "10" }] } }, "/things")?.scroll).toEqual([{ top: 0, left: 0 }, { top: 0, left: 0 }]);
  });

  // R1 opens `/` on the work, so the product's main list is often the root itself.
  test("a list at the root keeps its place too, and never takes another site for a record", () => {
    const root = { list: "/", search: "?q=orbea", opened: "/repairs/r-7", scroll: [] };
    expect(readOrigin({ origin: root }, "/")).toEqual(root);
    for (const opened of ["/", "//outside.invalid", "https://outside.invalid"]) expect(readOrigin({ origin: { ...root, opened } }, "/")).toBeUndefined();
    const editor = { list: "/repairs/r-7", search: "", opened: "/repairs/r-7/edit", scroll: [] };
    expect(readOrigin(backState({ origin: editor, parent: root }, "/repairs/r-7"), "/")).toEqual(root);
  });

  test("nested editors keep the record's original list, while a fresh tab has no inherited state", () => {
    const child = { list: origin.opened, search: "", opened: `${origin.opened}/edit`, scroll: [] };
    const state = backState({ origin: child, parent: origin }, origin.opened);
    expect(readOrigin(state, "/things")).toEqual(origin);
    expect(state?.restore?.origin).toEqual(child);
    expect(backState(state, `/things${search}`)?.restore?.origin).toEqual(origin);
    expect(backState({ origin }, "/things/one?via=list")).toEqual({ origin });
    expect(backState({ origin }, "/other/one")).toBeUndefined();
    expect(backState(null, "/things")).toBeUndefined();
  });

  test("the address round-trips the page and unrelated parameters; a first page has no parameter", () => {
    for (const raw of [null, "", "-2", "0", "1.2", "1e2", "100000", "0x12"]) expect(pageFromParam(raw)).toBe(1);
    const params = new URLSearchParams(search);
    const spec = { filters: { filter: "group" } };
    const address = readAddress(params, spec);
    expect(address.page).toBe(2);
    const next = writeAddress(address, spec, new URLSearchParams("period=7d"));
    expect(readAddress(next, spec)).toEqual(address);
    expect(next.get("period")).toBe("7d");
    expect(writeAddress({ ...address, page: 1 }, spec, next).has("page")).toBe(false);
  });

  test("steps follow the filtered order and stop at either end or a missing record", () => {
    const order = boardOrder(JOINERS, "east");
    expect(order.length).toBeGreaterThan(1);
    expect(order.every((item) => item.depot === "east")).toBe(true);
    expect(neighbours(order, item => item === order[0]).previous).toBeUndefined();
    expect(neighbours(order, item => item === order[0]).next).toBe(order[1]);
    expect(neighbours(order, item => item === order.at(-1)).next).toBeUndefined();
    expect(neighbours(order, () => false)).toEqual({ index: -1 });
    expect(queueOf([], "north")).toEqual([]);
  });

  test("impossible calendar dates fall back and slot URLs do not rely on a private grid key", () => {
    expect(spanFromParam("28")).toBe("28");
    expect(spanFromParam("not-a-span")).toBe("14");
    for (const day of [null, "2025-02-29", "2026-14-21", "9999-12-31", "not-a-day"]) expect(calendarStart(day)).toBe(mondayOf(today()));
    expect(calendarStart("2024-02-29")).toBe("2024-02-29");
    expect(SHIFTS.every(shift => shift.id === shiftId(shift))).toBe(true);
  });

  test("committing money always asks first; only a refusal is reversible", () => {
    for (const pays of [true, false]) {
      const acts = decisionsOf({ pays });
      expect(acts.filter(act => act.final).map(act => act.id)).toEqual([pays ? "pay" : "approve"]);
      expect(acts.filter(act => !act.final).map(act => act.id)).toEqual(["refuse"]);
    }
  });
});
