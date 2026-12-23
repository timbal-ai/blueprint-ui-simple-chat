import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { amortize, convert, invoiceTotal, splitExpense, taxDue } from "@/house/money/calculations";
import { compareQuotes, pricePlan, promiseDates, quote, refundTotal } from "@/house/stock/commerce";
import { OrderCheckout } from "@/house/stock/order-checkout";
import { PriceCalendar } from "@/house/stock/price-calendar";

test("eligible quotes include shipping; ties survive and minimums exclude low bids", () => {
  const row = { id: "a", label: "A", rating: 4, days: 4, price: 10, minimum: 1, freight: 3 };
  const rows = compareQuotes([row, { ...row, minimum: 3, days: 2 }, { ...row, minimum: 4, price: 1 }], 3);
  expect(rows.map(q => [q.best, q.fast, q.lowest])).toEqual([[true, false, true], [true, true, false], [false, false, false]]);
  expect(compareQuotes([row], 0)[0].eligible).toBe(false);
  expect(compareQuotes([], 1)).toEqual([]);
});

test("graduated usage only bills units in each tier, annual savings rounded once", () => {
  const tiers = [{ through: 10, price: 0 }, { through: 20, price: 3 }];
  expect(pricePlan(tiers, 10, 2, 25, 15)?.monthly).toBe(50);
  expect(pricePlan(tiers, 11, 2, 25, 15)?.yearly).toBe(541);
  expect(pricePlan(tiers, 21, 2, 25, 15)).toBeNull();
  expect(pricePlan([], 0, 2, 25, 15)).toBeNull();
});

test("refund cannot exceed the original order or include a blocked line", () => {
  const row = { id: "a", label: "A", quantity: 3, price: 200, unitTax: 25 };
  const selection = new Map([["a", 2]]);
  expect(refundTotal([row], selection)).toMatchObject({ valid: true, total: 450, tax: 50 });
  expect(refundTotal([{ ...row, blocked: "Custom" }], selection).valid).toBe(false);
  expect(refundTotal([row], new Map([["a", 4]])).valid).toBe(false);
  expect(refundTotal([], new Map()).valid).toBe(false);
});

test("public holidays skip dispatch and transit, including adjacent weekends", () => {
  expect(promiseDates("2026-12-25", "08:00", "16:00", 1, ["2026-12-25", "2026-12-29"]))
    .toEqual({ reason: "holiday", dispatch: "2026-12-28", arrival: "2026-12-30" });
  expect(promiseDates("2026-12-24", "16:00", "16:00", 0, ["2026-12-25"])?.arrival).toBe("2026-12-28");
});

test("legacy checkout and empty fare calendar render without optional slots", () => {
  const items = [{ id: "p", label: "Print", quantity: 2, price: 599 }];
  expect(quote(items, 100, 10).total).toBe(1178);
  expect(renderToStaticMarkup(<OrderCheckout label="Order" items={items} shipping={[{ id: "a", label: "Air", arrives: "2027-01-02", price: 100 }]} onOrder={() => {}} />)).toContain("Print");
  expect(renderToStaticMarkup(<PriceCalendar label="Flights" fares={{}} onContinue={() => {}} />)).toContain("Flights");
});

test("invoice distributes a single discount cent then taxes discounted lines", () => {
  const row = { label: "A", quantity: 1, price: 105, taxBps: 1000 };
  const bill = invoiceTotal([row, { ...row, taxBps: 2000 }], 50)!;
  expect(bill.rows.map(r => r.discount)).toEqual([1, 0]);
  expect(bill.rows.map(r => r.tax)).toEqual([10, 21]);
  expect(bill.total).toBe(240);
  expect(invoiceTotal([row], 10001)).toBeNull();
  expect(invoiceTotal([{ ...row, quantity: 0 }], 0)).toBeNull();
  expect(invoiceTotal([], 0)).toBeNull();
});

test("conversion rounds half cents exactly, accounts for yen and inverts without truncation", () => {
  expect(convert(100, "USD", "EUR", 1.005)).toBe(101);
  expect(convert(125, "USD", "JPY", 150)).toBe(188);
  expect(convert(150, "USD", "JPY", 150, true)).toBe(100);
  expect(convert(100, "USD", "EUR", 0)).toBeNull();
});

test("odd cents go to largest remainders; exact splits must reconcile", () => {
  expect(splitExpense(100, [1, 1, 1])?.amounts).toEqual([34, 33, 33]);
  expect(splitExpense(101, [1, 2, 0])?.amounts).toEqual([34, 67, 0]);
  expect(splitExpense(100, [75, 26], true)).toMatchObject({ left: -1, ready: false });
  expect(splitExpense(100, [0, 0])?.ready).toBe(false);
  expect(splitExpense(0, [])?.ready).toBe(false);
});

test("loan reconciles principal, interest and final payment down to the cent", () => {
  expect(amortize(100, 0, 3)?.rows.map(r => r.payment)).toEqual([33, 33, 34]);
  const loan = amortize(3200000, 625, 72)!;
  expect(loan.rows.at(-1)?.balance).toBe(0);
  expect(loan.rows.reduce((sum, row) => sum + row.payment, 0)).toBe(loan.total);
  expect(amortize(1, 100, 0)).toBeNull();
});

test("tax uses marginal bands and caps the deduction at income", () => {
  const bands = [{ through: 10000, bps: 1000 }, { through: null, bps: 2000 }];
  expect(taxDue(13000, 1500, 1000, bands)).toMatchObject({ due: -100, marginal: 0.2 });
  expect(taxDue(10000, 0, 0, bands)?.marginal).toBe(0.1);
  expect(taxDue(0, 0, 1000, bands)?.effective).toBe(0);
  expect(taxDue(1, 1, 0, [])).toBeNull();
});
