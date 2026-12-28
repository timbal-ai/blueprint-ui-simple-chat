import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ACCENTS, direction, OPENINGS } from "../../scripts/catalogue/direction.mjs";
import { ALIKE, alike, examplePrints, lookOf } from "../../scripts/catalogue/variety.mjs";
import { hueApart, lookProblems, oklch } from "../../scripts/checks/look.mjs";

const root = join(import.meta.dir, "../..");
const examples = examplePrints(root);
const config = (look: string) => `export const config = {\n  look: { ${look} },\n};`;
const told = (look: string, nav = "") => lookProblems(config(look), nav).map(({ message }) => message);
const LOOK = `accent: "#9c2f4b", nav: "rail", rail: "dark", corners: "soft"`;

describe("two products of the same kit", () => {
  test("no two examples are the same page, and together they use every opening", () => {
    for (const [i, one] of examples.entries()) for (const other of examples.slice(i + 1)) expect(alike(one, other).score, `${one.name} and ${other.name}`).toBeLessThan(ALIKE);
    expect(new Set(examples.map(({ opening }) => opening))).toEqual(new Set(Object.keys(OPENINGS).filter((name) => name !== "surface")));
  });

  test("the same page with other words is alike, whatever its colour", () => {
    const [one] = examples;
    expect(alike(one, one).score).toBeCloseTo(1);
    expect(alike(one, { ...one, look: { accent: "#2f9e5b", nav: "top", rail: "white", corners: one.look.corners === "soft" ? "tight" : "soft" } }).score).toBeGreaterThanOrEqual(ALIKE);
  });

  test("a config with no look counts as the kit's own", () => {
    expect(lookOf("export const config = {}").accent).toBe("#0990ff");
    expect(["rail", "top"]).toContain(lookOf(readFileSync(join(root, "src/app/config.ts"), "utf8")).nav);
  });
});

describe("the draw", () => {
  const trades = ["a bike shop", "a choir", "a quarry", "a vet", "a law firm", "a boat yard", "a school kitchen", "a print shop", "a cinema", "a lift company", "a nursery", "a blood bank"];

  test("the same product gets the same order, and another draw another", () => {
    expect(direction({ product: "A choir " })).toEqual({ ...direction({ product: "a  choir" }), product: "A choir " });
    expect(direction({ product: "a choir", draw: 2 }).opening).not.toEqual(direction({ product: "a choir" }).opening);
  });

  test("twelve products do not begin at the same place", () => {
    const first = trades.map((product) => direction({ product }));
    expect(new Set(first.map(({ opening }) => opening[0].opening)).size).toBeGreaterThanOrEqual(5);
    expect(new Set(first.map(({ accent }) => accent[0].name)).size).toBeGreaterThanOrEqual(7);
    for (const { borrow } of first) expect(new Set(borrow).size).toBe(2);
  });

  test("what was built last goes to the end", () => {
    const [top] = direction({ product: "a choir" }).opening;
    const again = direction({ product: "a choir", places: 4, recent: [{ opening: top.opening, look: { accent: "#9c2f4b", nav: "rail", rail: "dark", corners: "soft" } }] });
    expect(again.opening.at(-1)?.opening).toBe(top.opening);
    expect(again.menu).toEqual(["top", "rail"]);
  });

  test("a menu across the top is offered only while its places fit", () => {
    for (const product of trades) {
      expect(direction({ product, places: 7 }).menu).toEqual(["rail"]);
      expect(direction({ product }).menu[0]).toBe("rail");
      expect([...direction({ product, places: 5 }).menu].sort()).toEqual(["rail", "top"]);
    }
  });
});

describe("the look", () => {
  test("every accent of the draw passes, and none is a neighbour's twin", () => {
    const list = Object.values(ACCENTS);
    for (const accent of list) expect(told(LOOK.replace("#9c2f4b", accent)), accent).toEqual([]);
    for (const [i, one] of list.entries()) for (const other of list.slice(i + 1)) expect(hueApart(one, other) + Math.abs(oklch(one).l - oklch(other).l) * 100, `${one} ${other}`).toBeGreaterThan(9);
  });

  test("the kit's blue, the red of what destroys, a pale accent and a crowded bar are said", () => {
    expect(told(LOOK)).toEqual([]);
    expect(told(LOOK.replace("#9c2f4b", "#0990ff"))[0]).toContain("still the kit's blue");
    expect(told(LOOK.replace("#9c2f4b", "#e5322d"))[0]).toContain("destroys");
    expect(told(LOOK.replace("#9c2f4b", "#ffe431"))[0]).toContain("so light");
    expect(told(LOOK.replace("#9c2f4b", "red"))[0]).toContain("#rrggbb");
    expect(told(LOOK.replace(`nav: "rail"`, `nav: "top"`), `{ to: "/" },`.repeat(6))[0]).toContain("6 places");
    expect(told(LOOK.replace(`nav: "rail"`, `nav: "top"`), `{ to: "/" },`.repeat(5))).toEqual([]);
    expect(told(LOOK.replace(`nav: "rail"`, `nav: "top"`), `{ to: "/" },`.repeat(5) + `export const NAV_FOOTER = [{ to: "/settings" }];`)).toEqual([]);
    expect(lookProblems("export const config = {}", "")[0].message).toContain("no `look`");
  });
});
