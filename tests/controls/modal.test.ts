import { expect, test } from "bun:test";

import { lockScroll } from "@/house/controls/focus-trap";
import { controlBrowser } from "./control-browser";

test("the last modal releases scrolling, even when its parent closes first", () => {
  const root = { style: { overflow: "clip" } } as HTMLElement;
  const parent = lockScroll(root);
  const child = lockScroll(root);
  expect(root.style.overflow).toBe("hidden");
  parent();
  parent();
  expect(root.style.overflow).toBe("hidden");
  child();
  expect(root.style.overflow).toBe("clip");
});

// Run against dev:showcase with MODAL_TEST_URL=http://127.0.0.1:5251 bun test tests/controls/modal.test.ts
const baseURL = process.env.MODAL_TEST_URL;
for (const width of [1280, 375]) {
  test.skipIf(!baseURL)(`modal focus, nested Escape and return at ${width}px`, () => {
    controlBrowser("modal", baseURL!, width);
  }, 60000);
}
