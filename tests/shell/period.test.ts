import { describe, expect, test } from "bun:test";

import { canCompare, formatPeriod, lengthOf, PERIOD_PRESETS, periodFromParam, periodToParam, presetOf, presetsWithin, previousPeriod } from "@/house/time/period";

const TODAY = "2026-12-21";
const LAST = "2026-12-20";
const BOUNDS = { min: "2026-11-01", max: LAST };
const range = (id: string) => PERIOD_PRESETS.find((preset) => preset.id === id)!.range(TODAY, LAST);

describe("presets", () => {
  test("worked out from today and the last day with data", () => {
    expect(range("7d")).toEqual({ from: "2026-12-14", to: LAST });
    expect(range("week")).toEqual({ from: "2026-12-21", to: LAST });
    expect(range("last-week")).toEqual({ from: "2026-12-14", to: "2026-12-20" });
    expect(range("month")).toEqual({ from: "2026-12-01", to: LAST });
    expect(range("last-month")).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    expect(PERIOD_PRESETS.find((preset) => preset.id === "last-month")!.range("2027-01-05", "2027-01-04")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
  });

  test("only those the data can answer are offered", () => {
    const offered = presetsWithin(PERIOD_PRESETS, TODAY, BOUNDS).map((preset) => preset.id);
    expect(offered).toEqual(["yesterday", "7d", "last-week", "30d", "month", "last-month"]);
  });
});

describe("comparing", () => {
  test("the period before has the same length", () => {
    const week = { from: "2026-12-14", to: "2026-12-20" };
    expect(lengthOf(week)).toBe(7);
    expect(previousPeriod(week)).toEqual({ from: "2026-12-07", to: "2026-12-13" });
  });

  test("only when the data reaches back far enough", () => {
    expect(canCompare({ from: "2026-12-01", to: "2026-12-20" }, BOUNDS)).toBe(true);
    expect(canCompare({ from: "2026-11-10", to: "2026-12-20" }, BOUNDS)).toBe(false);
  });
});

describe("words and the address", () => {
  // Each language is asked for by name, whatever `config.locale` says.
  test("a period in words, with the year only when it is not this one", () => {
    const words = (from: string, to: string) => formatPeriod({ from, to }, TODAY, "en-US").replace(/\s/g, " ");
    expect(words("2026-12-14", "2026-12-14")).toBe("Dec 14");
    expect(words("2026-12-14", "2026-12-20")).toBe("Dec 14 – 20");
    expect(words("2026-11-28", "2026-12-04")).toBe("Nov 28 – Dec 4");
    expect(words("2025-12-29", "2026-01-04")).toBe("Dec 29, 2025 – Jan 4, 2026");
  });

  test("in Spanish, the month after the days", () => {
    const words = (from: string, to: string) => formatPeriod({ from, to }, TODAY, "es-ES").replace(/\s/g, " ");
    expect(words("2026-12-14", "2026-12-14")).toBe("14 dic");
    expect(words("2026-11-28", "2026-12-04")).toBe("28 nov – 4 dic");
  });

  test("a preset stays relative in a link, any other range is its two days", () => {
    expect(periodToParam(range("7d"), PERIOD_PRESETS, TODAY, LAST)).toBe("7d");
    expect(presetOf(range("month"), PERIOD_PRESETS, TODAY, LAST)?.id).toBe("month");
    expect(periodToParam({ from: "2026-12-02", to: "2026-12-09" }, PERIOD_PRESETS, TODAY, LAST)).toBe("2026-12-02..2026-12-09");
    expect(periodFromParam("2026-12-02..2026-12-09", PERIOD_PRESETS, TODAY, BOUNDS)).toEqual({ from: "2026-12-02", to: "2026-12-09" });
    expect(periodFromParam("7d", PERIOD_PRESETS, TODAY, BOUNDS)).toEqual(range("7d"));
  });

  test("an address the data cannot answer names nothing", () => {
    expect(periodFromParam("today", PERIOD_PRESETS, TODAY, BOUNDS)).toBeNull();
    expect(periodFromParam("2026-10-01..2026-10-09", PERIOD_PRESETS, TODAY, BOUNDS)).toBeNull();
    expect(periodFromParam("2026-12-09..2026-12-02", PERIOD_PRESETS, TODAY, BOUNDS)).toBeNull();
    expect(periodFromParam("soon", PERIOD_PRESETS, TODAY, BOUNDS)).toBeNull();
  });
});
