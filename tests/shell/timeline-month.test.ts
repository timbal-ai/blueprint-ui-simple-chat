import { expect, test } from "bun:test";

import { monthWord } from "@/house/time/timeline-model";

test("a month alone is one word in every language, with nothing left of the day it came from", () => {
  const months = (locale: string) => ["2026-04-03", "2026-12-21"].map((date) => monthWord(date, locale));
  expect(months("en-US")).toEqual(["Apr", "Dec"]);
  expect(months("es-ES")).toEqual(["abr", "dic"]);
  expect(months("ca-ES")).toEqual(["abr", "des"]);
});
