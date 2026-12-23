import { expect, test } from "bun:test";
import { allocate, cardName, classify, credit, matchLine, parseUnits, runway, trade, trueUp, unitText, windowFor } from "@/house/money/ledger";

test("money input preserves cents without rounding invalid or overprecise drafts", () => {
  expect(parseUnits("10,09", 2)).toBe(1009);
  expect(parseUnits("0.01", 2)).toBe(1);
  expect(parseUnits("0", 2)).toBe(0);
  expect(parseUnits(unitText(1001, 3), 3)).toBe(1001);
  for (const draft of ["", "-1", "1.", "1.999", "1e2", "3,4.5", "9007199254740992"]) expect(parseUnits(draft, 2)).toBeNull();
});
test("a swap deducts the source fee before flooring to target units", () => {
  expect(trade(102, 1, 3, 10)).toBe(336);
  expect(trade(2, 2, 1, 4)).toBe(0);
  expect(trade(1, 0, 0, 1)).toBe(0);
  expect(trade(1, 0, 100, 1)).toBe(0);
});
test("the masked field cannot display a longer card identifier", () => {
  expect(cardName({ id: "a", label: "Studio", lastFour: "12345678" })).not.toContain("12345678");
});
test("even a free receipt line needs a decision", () => {
  const rows = [
    { id: "a", label: "A", amount: 1045 },
    { id: "b", label: "B", amount: 125 },
    { id: "c", label: "C", amount: 0 },
  ];
  expect(classify([], new Map()).ready).toBe(false);
  expect(
    classify(
      rows,
      new Map([
        ["a", "work"],
        ["b", "own"],
      ]),
    ).ready,
  ).toBe(false);
  expect(
    classify(
      rows,
      new Map([
        ["a", "work"],
        ["b", "own"],
        ["c", "own"],
      ]),
    ),
  ).toEqual({ ready: true, work: 1045, own: 125, pending: 0 });
});
test("runway handles no burn and no cash", () => {
  expect(runway(0, 0, 100).lost).toBe(0);
  expect(runway(100, 0, 0).lost).toBe(0);
  expect(runway(100, 0, 20)).toEqual({ base: Infinity, scenario: 5, lost: Infinity });
  expect(runway(100, 10, 15).lost).toBe(6);
});
test("only release outstanding units supported by all documents", () => {
  const line = { id: "a", label: "A", ordered: 9, billed: 10, received: 8, unitPrice: 151 };
  expect(matchLine(line)).toEqual({ units: 8, release: 1208, hold: 302, ready: true });
  expect(matchLine({ ...line, received: 12 }).units).toBe(9);
  expect(matchLine({ ...line, received: 0 }).ready).toBe(false);
  expect(matchLine({ ...line, received: 1.5 }).ready).toBe(false);
});
test("paid installments cannot move and neighbours bound the new date", () => {
  const rows = ["2028-02-28", "2028-03-02", "2028-03-07"].map((date, i) => ({ id: String(i), label: "A", date, amount: 151, paid: i === 0 }));
  expect(windowFor(rows, "0", "2028-02-01")).toBeNull();
  expect(windowFor(rows, "1", "2028-02-01")).toEqual({ min: "2028-02-29", max: "2028-03-06" });
  expect(windowFor(rows, "1", "2028-03-01")?.min).toBe("2028-03-01");
});
test("rounding ties break in milestone order; exact share required even at one cent", () => {
  expect(allocate(101, [5000, 5000])?.amounts).toEqual([51, 50]);
  expect(allocate(1, [3333, 3333, 3334])?.amounts).toEqual([0, 0, 1]);
  for (const shares of [[], [9999], [5000, 5001]]) expect(allocate(1, shares)?.ready).toBe(false);
  expect(allocate(1, [10001])).toBeNull();
  expect(allocate(0, [10000])?.ready).toBe(false);
  for (let n = 1; n <= 200; n++) {
    const split = allocate(n, [1601, 1909, 2011, 4479])!;
    expect(split.amounts.reduce((a, b) => a + b, 0)).toBe(n);
  }
});
test("a credit cannot exceed billed units or outstanding cents", () => {
  expect(credit(123, 2, 61, 2)).toBe(122);
  expect(credit(121, 2, 61, 2)).toBeNull();
  expect(credit(999, 2, 61, 3)).toBeNull();
  expect(credit(999, 2, 61, 0)).toBeNull();
});
test("bill only active seats above commitment and remaining months", () => {
  const seats = [{ ending: false }, { ending: false }, { ending: true }];
  expect(trueUp(seats, 1, 4, 199)).toEqual({ active: 2, extra: 1, amount: 796, ready: true });
  expect(trueUp(seats, 2, 4, 199).ready).toBe(false);
  expect(trueUp(seats, 0, 13, 199).ready).toBe(false);
  expect(trueUp([], 0, 4, 199).ready).toBe(false);
});
