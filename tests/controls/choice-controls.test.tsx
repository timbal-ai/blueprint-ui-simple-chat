import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { findChoice, nextChoice } from "@/house/controls/listbox";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { controlBrowser } from "./control-browser";

const choices = [
  { label: "All", value: "" },
  { label: "Berlin", value: "be", disabled: true },
  { label: "Bern", value: "br" },
  { label: "Boston", value: "bo" },
];

describe("controlled choices", () => {
  test("skip disabled rows, wrap radios and menus, stop at the listbox edges", () => {
    expect(nextChoice(choices, 0, "ArrowDown")).toBe(2);
    expect(nextChoice(choices, 2, "ArrowLeft")).toBe(0);
    expect(nextChoice(choices, 3, "ArrowDown")).toBe(3);
    expect(nextChoice(choices, 3, "ArrowRight", true)).toBe(0);
    expect(nextChoice(choices, 0, "ArrowUp", true)).toBe(3);
    expect(nextChoice(choices, 3, "Home")).toBe(0);
    expect(nextChoice(choices, 0, "End")).toBe(3);
    expect(nextChoice([], -1, "Home")).toBe(-1);
    expect(nextChoice([choices[1]], -1, "ArrowDown", true)).toBe(-1);
  });

  test("type-ahead starts after the current row and never picks a disabled match", () => {
    expect(findChoice(choices, -1, "BE")).toBe(2);
    expect(findChoice(choices, 2, "b")).toBe(3);
    expect(findChoice(choices, 3, "b")).toBe(2);
    expect(findChoice(choices, 2, "none")).toBe(2);
  });

  test("the empty-string option is a selection, not a missing value", () => {
    const html = render(<Select label="City" options={[{ label: "Cities", options: choices }]} value="" onValueChange={() => {}} placeholder="Pick" />);
    expect(html).toContain('aria-label="City"');
    expect(html).toContain(">All<");
    expect(html).not.toContain("Pick");
    expect(html).toContain('aria-expanded="false"');
  });

  test("only one segment is in tab order and the selected radio is named", () => {
    const html = render(<SegmentedControl options={choices} value="br" aria-label="City" onValueChange={() => {}} />);
    expect(html.match(/tabindex="0"/gi)).toHaveLength(1);
    expect(html.match(/aria-checked="true"/g)).toHaveLength(1);
    expect(html).toContain('role="radiogroup"');
  });

  test("a closed menu has no hidden actions in the tab order", () => {
    const html = render(<DropdownMenu trigger="Actions" groups={[{ items: [{ id: "delete", label: "Delete" }] }]} />);
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).not.toContain("Delete");
  });
});

// Use the house shelf, not a second set of fixtures. Pass CHOICE_TEST_URL
// for the same local dev:showcase instance used by the modal/table tests.
const baseURL = process.env.CHOICE_TEST_URL;
for (const width of [1280, 375]) {
  test.skipIf(!baseURL)(`keyboard selection, tab sequence and focus return at ${width}px`, () => {
    controlBrowser("choices", baseURL!, width);
  }, 90000);
}
