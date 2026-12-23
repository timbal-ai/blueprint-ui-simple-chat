import { expect, test } from "bun:test";
import { bestQuote, flowTotals, funding, noticeWindow, payoutDays } from "../src/house/money/finance-model";
import { classify, matchLine, parseUnits, runway, total, trade, windowFor } from "../src/house/money/ledger";
import { checkSplit, oldestFirst } from "../src/house/record/payment-split";

test("quote comparison accounts for flat fees, ties and invalid routes", () => {
  const a = { id: "a", from: 10, to: 12, fee: 1 };
  const b = { id: "b", from: 10, to: 15, fee: 8 };
  expect(bestQuote(10, [a, b])).toBe(a);
  expect(bestQuote(100, [a, b])).toBe(b);
  expect(bestQuote(100, [a, { ...a, id: "c" }])).toBe(a);
  expect(
    bestQuote(100, [
      { ...a, from: 0 },
      { ...b, slippageBps: 10000 },
    ]),
  ).toBeUndefined();
});
test("last reminder falls back to today only while notice is still possible", () => {
  const check = (today: string) => noticeWindow(today, "2028-03-10", 10, [14, 7, 7, -1]);
  expect(check("2028-02-01").choices).toEqual([
    { n: 14, date: "2028-02-15" },
    { n: 7, date: "2028-02-22" },
  ]);
  expect(check("2028-02-29").choices.at(-1)).toEqual({ n: 0, date: "2028-02-29" });
  expect(check("2028-03-01").left).toBe(-1);
  expect(check("2028-03-01").choices).toHaveLength(2);
});
test("largest affordable transfer includes rounded fee and never overdraws", () => {
  for (const bps of [0, 25, 275, 400, 10000])
    for (const balance of [0, 1, 2, 100, 199, 19875, 843256]) {
      const { max } = funding(0, bps, balance);
      expect(funding(max, bps, balance).cost).toBeLessThanOrEqual(balance);
      expect(funding(max + 1, bps, balance).ready).toBe(false);
    }
  expect(funding(0, 100, 500).ready).toBe(false);
  expect(funding(50, 100, 51).fee).toBe(1);
  expect(funding(1, -1, 3).ready).toBe(false);
});
const payments = ["2028-02-24", "2028-02-25", "2028-02-26"].map((date, i) => ({ id: String(i), date, label: "Pay", amount: 101 + i }));
test("Friday batch cannot pull Saturday funds forward; month end includes leap day", () => {
  expect(payoutDays(payments, "weekly", 5)).toEqual([
    { date: "2028-02-25", amount: 203 },
    { date: "2028-03-03", amount: 103 },
  ]);
  expect(payoutDays(payments, "monthly", 5)).toEqual([{ date: "2028-02-29", amount: 306 }]);
  expect(total(payoutDays(payments, "daily", 1))).toBe(total(payments));
  expect(payoutDays([], "weekly", 3)).toEqual([]);
});
test("debits are positive in breakdown, signed in net", () => {
  expect(flowTotals([])).toEqual({ incoming: 0, outgoing: 0, net: 0 });
  expect(flowTotals([...payments, { ...payments[0], amount: -400 }])).toEqual({ incoming: 306, outgoing: 400, net: -94 });
});
test("ties preserve invoice order and over-application is blocked", () => {
  const invoices = payments.map((p) => ({ ...p, due: "2028-02-28", open: 100 }));
  expect(oldestFirst(135, invoices)).toEqual({ "0": 100, "1": 35 });
  expect(checkSplit(200, invoices, { "0": 101 }).valid).toBe(false);
  expect(checkSplit(100, invoices, { "0": 90, "1": 11 }).valid).toBe(false);
});
test("a receipt requires every decision, even for a zero amount", () => {
  expect(classify([{ ...payments[0], amount: 0 }], new Map()).ready).toBe(false);
  expect(
    classify(
      payments,
      new Map([
        ["0", "work"],
        ["1", "work"],
        ["2", "own"],
      ]),
    ),
  ).toEqual({ work: 203, own: 103, pending: 0, ready: true });
});
test("a release is capped at both the purchase order and the delivery", () => {
  const line = { id: "m", label: "Unit", unitPrice: 38, ordered: 4, billed: 8, received: 5 };
  expect(matchLine(line)).toEqual({ units: 4, release: 152, hold: 152, ready: true });
  expect(matchLine({ ...line, received: 0 }).ready).toBe(false);
});
test("no room between adjacent installments", () => {
  const slots = payments.map((p) => ({ ...p, paid: p.id === "0" }));
  expect(windowFor(slots, "0", "2028-02-23")).toBeNull();
  expect(windowFor(slots, "1", "2028-02-23")).toEqual({ min: "2028-02-25", max: "2028-02-25" });
});
test("runway and exchange handle zero, fees and excess precision", () => {
  expect(runway(100, 0, 0)).toEqual({ base: Infinity, scenario: Infinity, lost: 0 });
  expect(runway(0, 0, 0).scenario).toBe(0);
  expect(parseUnits("0.001", 2)).toBeNull();
  expect(trade(4, 4, 1, 9)).toBe(0);
  expect(trade(57, 1, 3, 7)).toBe(130);
});
