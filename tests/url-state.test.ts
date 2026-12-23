import { describe, expect, test } from "bun:test";

import { readUrlState, urlChoice, urlFlag, urlList, urlLists, urlOptional, urlText, writeUrlState, type UrlSchema } from "@/lib/use-url-state";

interface View {
  chart: "line" | "bars";
  query: string;
  split: string | null;
  metrics: string[];
  compare: boolean;
  filters: Record<string, string[]>;
}

const SCHEMA: UrlSchema<View> = {
  chart: urlChoice("chart", ["line", "bars"] as const),
  query: urlText("q"),
  split: urlOptional("split"),
  metrics: urlList("metrics"),
  compare: urlFlag("compare"),
  filters: urlLists("filters"),
};
const DEFAULTS: View = { chart: "line", query: "", split: null, metrics: ["revenue"], compare: false, filters: {} };

describe("useUrlState's address", () => {
  test("a bare address is the defaults", () => {
    expect(readUrlState(SCHEMA, DEFAULTS, new URLSearchParams())).toEqual(DEFAULTS);
  });

  test("a state round-trips and only what differs is written", () => {
    const view: View = { chart: "bars", query: "north", split: "team", metrics: ["revenue", "orders"], compare: true, filters: { team: ["south", "north"], kind: ["repair"] } };
    const params = writeUrlState(SCHEMA, DEFAULTS, view, new URLSearchParams());
    expect(params.get("filters")).toBe("kind:repair;team:south|north");
    expect(readUrlState(SCHEMA, DEFAULTS, params)).toEqual(view);
    expect(writeUrlState(SCHEMA, DEFAULTS, { ...DEFAULTS }, params).toString()).toBe("");
  });

  test("what it cannot read falls back, and parameters it does not own are kept", () => {
    const read = readUrlState(SCHEMA, DEFAULTS, new URLSearchParams("chart=pie&compare=yes&tab=2"));
    expect(read.chart).toBe("line");
    expect(read.compare).toBe(false);
    const written = writeUrlState(SCHEMA, DEFAULTS, { ...DEFAULTS, chart: "bars" }, new URLSearchParams("tab=2&drop=1"), { drop: null, open: "x" });
    expect(written.toString()).toBe("tab=2&chart=bars&open=x");
  });

  test("an empty list of a key is left out", () => {
    expect(urlLists("f").format({ team: [], kind: ["a"] })).toBe("kind:a");
    expect(urlLists("f").parse("team:;kind:a|b")).toEqual({ kind: ["a", "b"] });
  });
});
