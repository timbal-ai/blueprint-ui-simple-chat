import { describe, expect, test } from "bun:test";

import { settle } from "@/house/layout/held-width";

describe("the width a covered frame is held at", () => {
  test("holds still while the panel travels, whatever a fraction of a pixel does to the sum", () => {
    let held = settle(1139.4, null);
    for (const sum of [1139.39, 1139.42, 1138.98, 1139.4]) held = settle(sum, held);
    expect(held).toBe(1139.4);
  });

  test("follows the page when the page itself changes", () => {
    expect(settle(1019.4, 1139.4)).toBe(1019.4);
    expect(settle(1141, 1139.4)).toBe(1141);
  });
});
