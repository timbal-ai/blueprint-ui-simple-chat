import { expect, test } from "bun:test";

import { ca } from "@/house/locale/ca";
import { de } from "@/house/locale/ca-de";
import { en } from "@/house/locale/en";
import { es } from "@/house/locale/es";

/** Every key of a pack, nested ones as `a.b`: every language says the same things. */
const keysOf = (pack: object, prefix = ""): string[] =>
  Object.entries(pack).flatMap(([key, value]) => (value && typeof value === "object" && !Array.isArray(value) ? keysOf(value, `${prefix}${key}.`) : [`${prefix}${key}`]));

test("every language has the same words", () => {
  for (const pack of [es, ca]) expect(keysOf(pack).sort()).toEqual(keysOf(en).sort());
});

test("no Spanish is left in the Catalan pack", () => {
  // Marks and words Spanish has and Catalan does not.
  const said = (pack: object): string[] => Object.values(pack).flatMap((value) => (typeof value === "string" ? [value] : value && typeof value === "object" ? said(value) : []));
  expect(said(ca).filter((text) => /[¿¡ñ]|ción\b|\b(?:el archivo|guardar|quitar|buscar)\b/i.test(text))).toEqual([]);
});

test("Catalan joins “de” to a name that opens with a vowel", () => {
  expect(["Marta", "Anna", "Hèctor", "Óscar", "12"].map(de)).toEqual(["de Marta", "d’Anna", "d’Hèctor", "d’Óscar", "de 12"]);
});

test("one chosen row is said in the singular", () => {
  expect(en.table.selected("1", 1)).toBe("1 selected");
  expect(en.table.selected("25", 25)).toBe("25 selected");
  expect(es.table.selected("1", 1)).toBe("1 seleccionada");
  expect(es.table.selected("25", 25)).toBe("25 seleccionadas");
  expect(ca.table.selected("1", 1)).toBe("1 seleccionada");
  expect(ca.table.selected("25", 25)).toBe("25 seleccionades");
});
