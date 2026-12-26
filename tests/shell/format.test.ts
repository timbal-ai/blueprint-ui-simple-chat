import { describe, expect, test } from "bun:test";

import { addDays, clock, daysBetween, formatFor, minutes } from "@/house/format";
import { ca } from "@/house/locale/ca";
import { en } from "@/house/locale/en";
import { es } from "@/house/locale/es";

// Every language is read through `formatFor`, whatever `config.locale` says, so the tests pass in any.
const E = formatFor({ words: en, currency: "USD", timeZone: "UTC" });
const S = formatFor({ words: es, currency: "EUR", timeZone: "UTC" });
const C = formatFor({ words: ca, currency: "EUR", timeZone: "UTC" });
/** Intl parts a figure from its sign with a no-break space; the tests read any space as one. */
const flat = (text: string) => text.replace(/\s/g, " ");

describe("numbers in English", () => {
  test("write what an API sends, and a dash for nothing", () => {
    expect(E.num(1380)).toBe("1,380");
    expect(E.num("1380")).toBe("1,380");
    expect(E.num(6.14, 1)).toBe("6.1");
    for (const nothing of [null, undefined, "", "n/a"]) expect(E.num(nothing)).toBe("—");
  });

  test("amounts, full and short", () => {
    expect(E.money(1240)).toBe("$1,240");
    expect(E.money(12.5, true)).toBe("$12.50");
    expect(E.moneyShort(4350)).toBe("$4,350");
    expect(E.moneyShort(76_000)).toBe("$76K");
    expect(E.moneyShort(76_490)).toBe("$76K");
    expect(E.moneyShort(999_600)).toBe("$1M");
    expect(E.moneyShort(1_040_000)).toBe("$1.04M");
    expect(E.moneyShort(-76_490)).toBe("-$76K");
    expect(E.compact(1_400_000)).toBe("1.4M");
  });

  test("shares and changes carry a real minus sign", () => {
    expect(E.pct(0.63)).toBe("63%");
    expect(E.pctMoved(0.12)).toBe("+12%");
    expect(E.pctMoved(-0.03)).toBe("−3%");
    expect(E.pctMoved(0)).toBe("0%");
    expect(E.signed(12.44, "%")).toBe("+12.4%");
    expect(E.signed(-3.1, "%")).toBe("−3.1%");
    expect(E.signed(0)).toBe("0");
  });
});

test("numbers and dates in Catalan", () => {
  expect(C.num(1380)).toBe("1.380");
  expect(flat(C.money(12.5, true))).toBe("12,50 €");
  expect(flat(C.moneyShort(76_490))).toBe("76 k€");
  // "21 des" or "21 de des", as the engine's own data has it.
  expect(C.day("2026-12-21")).toMatch(/^dl, 21 (?:de )?des$/);
  expect(C.longDay("2026-12-21")).toBe("dilluns, 21 de desembre");
  expect(C.greeting(new Date("2026-12-21T09:00:00Z"))).toBe("Bon dia");
});

describe("numbers in Spanish", () => {
  test("figures and full amounts", () => {
    // Always parted, so a column that mixes four and five digits lines up.
    expect(S.num(1380)).toBe("1.380");
    expect(S.num(12_380)).toBe("12.380");
    expect(S.num(6.14, 1)).toBe("6,1");
    expect(flat(S.money(1240))).toBe("1.240 €");
    expect(flat(S.money(3331.13, true))).toBe("3.331,13 €");
    expect(flat(S.money(12_400))).toBe("12.400 €");
    expect(flat(S.money(12.5, true))).toBe("12,50 €");
  });

  test("a short amount: k for thousands with no decimals, no space before the sign", () => {
    expect(flat(S.moneyShort(4350))).toBe("4.350 €");
    expect(flat(S.moneyShort(76_490))).toBe("76 k€");
    expect(flat(S.moneyShort(1_040_000))).toBe("1,04 M€");
    expect(flat(S.moneyShort(999_600))).toBe("1 M€");
    expect(S.moneyShort(76_490)).not.toMatch(/\s€/);
    expect(S.moneyShort(1_040_000)).not.toMatch(/\s€/);
  });

  test("shares", () => {
    expect(flat(S.pct(0.63))).toBe("63 %");
    expect(flat(S.pctMoved(-0.03))).toBe("−3 %");
    expect(S.signed(12.44, "%")).toBe("+12,4%");
  });
});

describe("days", () => {
  test("a calendar day is the same day in every zone", () => {
    expect(E.day("2026-12-21")).toBe("Mon, Dec 21");
    expect(E.day("2026-12-21T23:59:00-11:00")).toBe("Mon, Dec 21");
    expect(E.dayMonth("2026-12-21")).toBe("Dec 21");
    expect(E.dayMonthYear("2026-12-21")).toBe("Dec 21, 2026");
    expect(E.longDay("2026-12-21")).toBe("Monday, December 21");
    expect(E.monthName("2026-12")).toBe("December 2026");
    expect(E.weekday("2026-12-21")).toBe("Mon");
    expect(E.day(null)).toBe("—");
  });

  test("in Spanish, short months without their dot", () => {
    expect(S.day("2026-12-21")).toBe("lun, 21 dic");
    expect(S.dayMonth("2026-12-21")).toBe("21 dic");
    expect(S.longDay("2026-12-21")).toBe("lunes, 21 de diciembre");
    expect(S.monthName("2026-12")).toBe("diciembre de 2026");
  });

  test("days add and count across a year's end", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(daysBetween("2026-12-01", "2026-12-21")).toBe(20);
    expect(E.today(new Date("2026-12-21T12:00:00Z"))).toBe("2026-12-21");
  });

  test("instants on the clock it is given", () => {
    expect(flat(E.time("2026-12-21T15:04:00Z"))).toBe("3:04 PM");
    // The joining word is the system's ICU: "at" on macOS, a comma on Linux.
    expect(flat(E.dateTime("2026-12-21T15:04:00Z"))).toMatch(/^Dec 21(?:,| at) 3:04 PM$/);
    expect(S.time("2026-12-21T15:04:00Z")).toBe("15:04");
  });
});

describe("durations", () => {
  const now = Date.parse("2026-12-21T12:00:00Z");

  test("how long ago, without abbreviation dots", () => {
    expect(E.ago("2026-12-21T11:59:30Z", now)).toBe("now");
    expect(E.ago("2026-12-21T11:48:00Z", now)).toBe("12 min ago");
    expect(E.ago("2026-12-21T09:00:00Z", now)).toBe("3 hr ago");
    expect(E.ago("2026-12-19T12:00:00Z", now)).toBe("2 days ago");
    expect(S.ago("2026-12-21T11:59:30Z", now)).toBe("ahora");
    expect(S.ago("2026-12-21T11:48:00Z", now)).toBe("hace 12 min");
  });

  test("minutes and a running clock", () => {
    expect(minutes(45)).toBe("45 min");
    expect(minutes(240)).toBe("4 h");
    expect(minutes(249)).toBe("4 h 9 min");
    expect(clock(252_000)).toBe("04:12");
    expect(clock(3_852_000)).toBe("1:04:12");
    expect(clock(-5)).toBe("00:00");
  });
});

test("labels sort with their numbers in order", () => {
  expect(["Unit 10", "Unit 2", "unit 1"].sort(E.collate)).toEqual(["unit 1", "Unit 2", "Unit 10"]);
});
