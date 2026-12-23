import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { markdown, promiseDates, quote, reprice, reservation } from "@/house/stock/commerce";
import { OrderCheckout } from "@/house/stock/order-checkout";
import { assemble, distribute, loads, pickSummary } from "@/house/stock/units";

const today = "2026-12-18";
const rows = ["a", "b", "c"].map(id => ({ id, label: id, date: today, units: 5 }));

describe("one stock ledger", () => {
  test("transfers keep even a negative balance; reject zero and fractions", () => {
    const transfer = (a: number, b: number) => distribute(8, { mode: "transfer", rows: rows.slice(0, 2), amounts: { a, b } });
    expect(transfer(7, 3)).toMatchObject({ left: -2, valid: false });
    expect(transfer(3, 5)).toMatchObject({ left: 0, valid: true, split: { a: 3, b: 5 } });
    expect(transfer(0, 0).valid).toBe(false);
    expect(transfer(1, 0.5).valid).toBe(false);
    expect(transfer(-1, 2).valid).toBe(false);
  });
  test("orders are stable on ties, prioritisation never creates stock", () => {
    expect(distribute(7, { mode: "orders", rows }).split).toEqual({ a: 5, b: 2 });
    expect(distribute(7, { mode: "orders", rows, priority: "c" }).split).toEqual({ c: 5, a: 2 });
    expect(distribute(0, { mode: "orders", rows }).valid).toBe(false);
    expect(distribute(10, { mode: "orders", rows: [] }).valid).toBe(false);
    for (let total = 0; total <= 20; total++) {
      const plan = distribute(total, { mode: "orders", rows });
      expect(plan.used + plan.left).toBe(total);
      expect(plan.lines.reduce((s, l) => s + l.remaining, 0)).toBe(Math.max(15 - total, 0));
    }
  });
  test("expiry order excludes held and expired lots and requires a full pick", () => {
    const lots = [{ ...rows[0], date: "2027-01-01" }, rows[1], { ...rows[2], date: "2026-12-17" }];
    expect(distribute(6, { mode: "lots", today, rows: lots, held: [] })).toMatchObject({ split: { b: 5, a: 1 }, valid: true });
    expect(distribute(6, { mode: "lots", today, rows: lots, held: ["b"] })).toMatchObject({ split: { a: 5 }, left: 1, valid: false });
  });
});

test("kits expose all tied constraints, never divide by zero", () => {
  expect(assemble([]).valid).toBe(false);
  expect(assemble([{ ...rows[0], each: 0, stock: 1 }]).valid).toBe(false);
  const kits = assemble([{ ...rows[0], each: 2, stock: 5 }, { ...rows[1], each: 3, stock: 6 }]);
  expect(kits.count).toBe(2);
  expect(kits.lines.map(l => [l.need, l.left])).toEqual([[1, 1], [3, 0]]);
});

test("a parcel accepts the exact limit but no orphan or excess", () => {
  const boxes = [{ ...rows[0], limit: 100 }];
  const item = { ...rows[1], box: "a", grams: 100 };
  expect(loads(boxes, [item]).valid).toBe(true);
  expect(loads(boxes, [{ ...item, grams: 101 }]).valid).toBe(false);
  expect(loads([], [item]).valid).toBe(false);
  expect(loads(boxes, []).valid).toBe(false);
});

test("a counted zero is short, an unvisited bay is not", () => {
  const stops = rows.map((r, aisle) => ({ ...r, bay: r.id, aisle, shelf: 0 }));
  expect(pickSummary(stops, { a: 0, b: 2 })).toMatchObject({ next: { id: "c" }, picked: 2, short: 8 });
  expect(pickSummary(stops, { a: 6 }).next?.id).toBe("a");
  expect(pickSummary(stops, { a: 5, b: 2, c: 5 })).toMatchObject({ next: undefined, short: 3 });
});

describe("minor units", () => {
  test("round one deposit, keep the exact residual", () => {
    expect(reservation(101, 3, 3, 50)).toEqual({ now: 152, later: 151, total: 303, valid: true });
    expect(reservation(101, 1, 0, 25).valid).toBe(false);
    expect(reservation(101, 0, 3, 25).valid).toBe(false);
  });
  test("discount merchandise once and add delivery afterwards", () => {
    const item = { ...rows[0], quantity: 3, price: 101 };
    expect(quote([item], 99, 50)).toMatchObject({ subtotal: 303, savings: 152, total: 250, valid: true });
    expect(quote([item], 99, 101).valid).toBe(false);
    expect(quote([], 0).valid).toBe(false);
    const html = renderToStaticMarkup(<OrderCheckout label="Test" items={[]} shipping={[]} onOrder={() => {}} />);
    expect(html).not.toContain("NaN");
  });
  test("a selected locked SKU never changes", () => {
    const variants = rows.map(r => ({ ...r, size: r.id, color: "red", locked: r.id === "b", price: 100 }));
    expect(reprice(variants, ["a", "b"], 101)).toEqual({ a: 101 });
    expect(reprice(variants, ["a"], 0)).toEqual({});
    expect(reprice(variants, [], 101)).toEqual({});
  });
  test("markdown dates and discounts must advance; prices always use the base", () => {
    const a = { date: today, percent: 20 };
    const b = { date: "2026-12-19", percent: 40 };
    expect(markdown(100, [a, b], today).lines.map(l => l.price)).toEqual([80, 60]);
    expect(markdown(100, [a, a], today).lines.map(l => l.error)).toEqual(["duplicate", "duplicate"]);
    expect(markdown(100, [b, a], today).valid).toBe(false);
    expect(markdown(100, [{ ...a, percent: 101 }], today).valid).toBe(false);
    expect(markdown(100, [], today).valid).toBe(false);
  });
});

test("warehouse-local cutoff is exclusive and transit skips weekends", () => {
  expect(promiseDates(today, "15:59", "16:00", 1)).toMatchObject({ dispatch: today, arrival: "2026-12-21" });
  expect(promiseDates(today, "16:00", "16:00", 1)).toMatchObject({ dispatch: "2026-12-21", arrival: "2026-12-22" });
  expect(promiseDates("2026-12-19", "09:00", "16:00", 0)).toMatchObject({ reason: "weekend", arrival: "2026-12-21" });
  expect(promiseDates(today, "", "16:00", 1)).toBeNull();
});
