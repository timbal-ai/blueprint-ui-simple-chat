import { expect, test } from "bun:test";

import { en } from "@/house/locale/en";
import { es } from "@/house/locale/es";

/** Every key of a pack, nested ones as `a.b`: two languages say the same things. */
const keysOf = (pack: object, prefix = ""): string[] =>
  Object.entries(pack).flatMap(([key, value]) => (value && typeof value === "object" && !Array.isArray(value) ? keysOf(value, `${prefix}${key}.`) : [`${prefix}${key}`]));

test("both languages have the same words", () => {
  expect(keysOf(es).sort()).toEqual(keysOf(en).sort());
});

test("one chosen row is said in the singular", () => {
  expect(en.table.selected("1", 1)).toBe("1 selected");
  expect(en.table.selected("25", 25)).toBe("25 selected");
  expect(es.table.selected("1", 1)).toBe("1 seleccionada");
  expect(es.table.selected("25", 25)).toBe("25 seleccionadas");
});
