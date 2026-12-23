import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { words } from "@/house/locale";
import { adjustPrices, bill, cutoffOptions, promiseDates } from "@/house/stock/commerce";
import { OrderCheckout } from "@/house/stock/order-checkout";
import { holdState, queue, runningTotals, type Purchase } from "@/house/stock/orders";
import { StockAllocation } from "@/house/stock/stock-allocation";
import { distribute, pickSummary } from "@/house/stock/units";

const line = { id: "T", label: "Print", price: 999, quantity: 2 };
const offer = { code: "PRINT", percent: 15 };
test("a dated hold ends on the supplied day, never a date inferred from prose", () => {
  const note = { text: "Send on Dec 30", action: "hold" as const, active: true };
  expect(holdState({ note }, "2026-12-31")).toEqual({ blocked: true, expired: false, until: undefined });
  const order = { note: { ...note, holdUntil: "2026-12-30" }, held: true };
  expect(holdState(order, "2026-12-29")).toEqual({ blocked: true, expired: false, until: "2026-12-30" });
  expect(holdState(order, "2026-12-30")).toEqual({ blocked: false, expired: true, until: undefined });
  expect(holdState({ note: { ...note, holdUntil: "2026-02-31" } }, "2026-12-30").blocked).toBe(true);
});
test("discount precedes tax, freight is added once, and the quote uses cents", () => {
  expect(bill([line], 195, offer, 775)).toMatchObject({ subtotal: 1998, savings: 300, tax: 132, total: 2025, valid: true });
  expect(bill([line], 0, { ...offer, percent: 100 }, 800).total).toBe(0);
  for (const rate of [-1, 0.5, 10001, NaN]) expect(bill([line], 0, undefined, rate).valid).toBe(false);
  expect(bill([], 0).valid).toBe(false);
});
test("a checkout missing delivery options cannot place an order", () => {
  const markup = renderToStaticMarkup(<OrderCheckout items={[line]} label="Cart" shipping={[]} onOrder={() => {}} />);
  expect(markup).not.toContain("NaN");
  expect(markup).not.toContain("<button");
});
test("a signed adjustment preserves price differences, locks and positive prices", () => {
  const variants = [100, 125, 40].map((price, i) => ({
    id: String(i),
    price,
    size: String(i),
    color: "Sea",
    locked: i === 2,
  }));
  const ids = variants.map((v) => v.id);
  expect(adjustPrices(variants, ids, -50)).toEqual({ "0": 50, "1": 75 });
  for (const delta of [-100, 0, 0.5, Infinity]) expect(adjustPrices(variants, ids, delta)).toEqual({});
  expect(adjustPrices(variants, ["2"], 200)).toEqual({});
});
test("cutoff shortcuts stay on the same date and include the exact boundary", () => {
  expect(cutoffOptions("00:00")).toEqual(["00:00", "00:05"]);
  expect(cutoffOptions("23:58")).toEqual(["23:53", "23:58"]);
  expect(cutoffOptions("24:00")).toEqual([]);
  expect(
    cutoffOptions("16:00").map((hour) => promiseDates("2027-01-08", hour, "16:00", 1, ["2027-01-11"])?.arrival),
  ).toEqual(["2027-01-12", "2027-01-13", "2027-01-13"]);
});
test("dispatch stages and cumulative paid totals exclude the prior period", () => {
  expect(([0, 1, 2, 3, 4] as const).map(queue)).toEqual(["queue", "queue", "sent", "sent", "done"]);
  const row: Purchase = {
    id: "A",
    placed: "2027-01-05T10:20:00Z",
    customer: "Al",
    origin: "Depot",
    address: "Dock",
    channel: "Studio",
    payment: "Debit",
    stage: 0,
    carrier: "Rail",
    eta: "Tomorrow",
    service: "Day",
    events: [],
    items: [line],
    coupon: offer,
    shipping: 195,
    basisPoints: 775,
  };
  const days = ["2027-01-05", "2027-01-06", "2027-01-07"];
  expect(
    runningTotals([row, { ...row, id: "B", placed: days[2] }, { ...row, id: "C", placed: "2026-12-31" }], days),
  ).toEqual([
    { orders: 1, revenue: 2025 },
    { orders: 1, revenue: 2025 },
    { orders: 2, revenue: 4050 },
  ]);
});
test("a held lot is not consumed, and the user requests the preview before confirming", () => {
  const rows = [{ id: "X", label: "Chilled", date: "2027-01-10", units: 4 }];
  expect(distribute(2, { mode: "lots", today: "2027-01-07", rows, held: ["X"] }).valid).toBe(false);
  const html = renderToStaticMarkup(
    <StockAllocation label="Pick" today="2027-01-07" mode="lots" rows={rows} units={2} onConfirm={() => {}} />,
  );
  expect(html).toContain(words.work.stock.tools.suggest);
});
test("a recorded short pick advances the route without losing the missing quantity", () => {
  const stops = ["A", "B"].map((id, i) => ({ id, aisle: i, shelf: 1, units: 3, bay: id, label: id }));
  expect(pickSummary(stops, { A: 1 })).toMatchObject({ picked: 1, short: 2, next: { id: "B" } });
});
