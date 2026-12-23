import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { CardInput } from "@/house/controls/card-input";
import { decimalValue, keypadEdit, parseDuration, stepValue, unitText, webAddress } from "@/house/controls/field-values";
import { MarkdownPreview } from "@/house/controls/markdown-editor";
import { continueList, formatMarkdown } from "@/house/controls/markdown-model";
import { inkPaths } from "@/house/controls/signature-ink";
import { num } from "@/house/format";

test("durations are seconds; minutes can exceed 59 only in shorthand", () => {
  for (const text of ["1h 30", "90m", "1:30", "1,5h", "1.5h", "1h 30m"]) expect(parseDuration(text)).toBe(5400);
  expect(parseDuration("1:30:05")).toBe(5405);
  expect(parseDuration("5s")).toBe(5);
  expect(parseDuration("45s")).toBe(45);
  expect(parseDuration("1h 45s")).toBe(3645);
  expect(parseDuration("1m 15s")).toBe(75);
  expect(parseDuration("0")).toBe(0);
  for (const text of ["", "1:60", "-1m", "1:30:90", "11x", "1.3.0h"]) expect(parseDuration(text)).toBeNull();
});

test("decimal keys respect locale, precision, deletion, leading zeros and layout", () => {
  for (const mark of [",", "."]) {
    const text = [...`1${mark}2${mark}34`].reduce((v, key) => keypadEdit(v, key, "decimal", 2, mark), "");
    expect(text).toBe(`1${mark}23`);
    expect(decimalValue(text)).toBe(1.23);
  }
  expect(keypadEdit("00", "5", "pin")).toBe("005");
  expect(keypadEdit("1", "+", "phone")).toBe("1");
  expect(keypadEdit("", "+", "phone")).toBe("+");
  expect(keypadEdit("", "Backspace", "decimal")).toBe("");
  expect(decimalValue("1,2.3")).toBeNull();
});

test("display units use the original value; stepping clamps and tolerates decimal noise", () => {
  expect(unitText(40, { label: "rem", factor: 16 })).toBe(num(2.5, 1));
  expect(unitText(40, { label: "px", factor: 1 })).toBe("40");
  expect(stepValue(.1, .2, 0, 1)).toBe(.3);
  expect(stepValue(0, -1, 0, 9)).toBe(0);
  expect(stepValue(9, 1, 0, 9)).toBe(9);
});

test("only web addresses with real hosts and no credentials are offered", () => {
  expect(webAddress("orders.example.test/path")?.hostname).toBe("orders.example.test");
  expect(webAddress("http://example.test")?.protocol).toBe("http:");
  for (const raw of ["javascript:alert(1)", "//example.test", "https://a@b.test", "data:text/html,x", "", "bad host"]) expect(webAddress(raw)).toBeNull();
});

test("both editing surfaces share reversible marks and list continuation", () => {
  const text = { value: "Buy milk", start: 4, end: 8 };
  for (const action of ["bold", "italic", "strike", "code", "link"] as const)
    expect(formatMarkdown(formatMarkdown(text, action), action)).toEqual(text);
  expect(continueList({ value: "9. note", start: 7, end: 7 })?.value).toBe("9. note\n10. ");
  expect(continueList({ value: "- [x] done", start: 10, end: 10 })?.value).toBe("- [x] done\n- [ ] ");
  expect(continueList({ value: "- ", start: 2, end: 2 })?.value).toBe("");
});

test("preview cannot mount raw HTML, unsafe links or remote images", () => {
  const html = renderToStaticMarkup(<MarkdownPreview value={'## Notes\n\n<img src="x">\n\n![map](https://example.test/test)\n\n[go](javascript:alert)\n\n- [x] signed\n\n> note\n\n```\n<script>\n```'} />);
  for (const tag of ["<img", "<script", "javascript:", "https://example.test"]) expect(html).not.toContain(tag);
  for (const tag of ["<blockquote", "<code", "checkbox", "Notes", "&lt;script&gt;"]) expect(html).toContain(tag);
});

test("provider slot stays mounted while loading and never requests a card number", () => {
  const html = renderToStaticMarkup(<CardInput loading error="Unavailable"><span>Provider</span></CardInput>);
  expect(html).not.toContain("<input");
  expect(html).toContain("Provider");
  expect(html).toContain("Unavailable");
});

test("pen pressure takes precedence over pointer speed", () => {
  const paths = inkPaths([{ x: 0, y: 0, time: 1 }, { x: 90, y: 5, time: 2 }, { x: 180, y: 8, time: 3, pressure: 1 }]);
  expect(paths[1].width).toBeLessThan(paths[0].width);
  expect(paths[2].width).toBeGreaterThan(paths[0].width);
});
