import { describe, expect, test } from "bun:test";

import { editedFrom, readTypedDot } from "@/lib/typed-decimal";

const read = (text: string, before = text) => readTypedDot(text, before, ",");

describe("a dot typed where decimals take a comma", () => {
  test("at most two digits after it make it the decimal mark, three make it grouping", () => {
    expect(read("20.")).toBe("20,");
    expect(read("20.5")).toBe("20,5");
    expect(read("20.50")).toBe("20,50");
    expect(read("1.234")).toBe("1.234");
    expect(read("1.234.5")).toBe("1.234,5");
    expect(read("1.234,5")).toBe("1.234,5");
    expect(readTypedDot("20.50", "20.5", ".")).toBe("20.50");
  });

  test("grouping that loses a digit is not a decimal", () => {
    expect(read("1.23", "1.234")).toBe("1.23");
    expect(read("1.34", "1.234")).toBe("1.34");
    expect(read("12.34", "12.345")).toBe("12.34");
  });

  test("a decimal stays one while its digits are edited, and a second mark changes nothing", () => {
    expect(read("20.5", "20.50")).toBe("20,5");
    expect(read("120.5", "20.5")).toBe("120,5");
    expect(read("20.5.", "20.5")).toBe("20,5.");
    expect(read("20.5,", "20.5")).toBe("20,5 ");
    expect(read("20,5.", "20,5")).toBe("20,5.");
    expect(read("0.129", "0.12")).toBe("0,129");
  });

  test("a pasted amount is read on its own, whichever way it groups", () => {
    for (const [text, meant] of [["20.50 €", "20,50 €"], ["1,234.56", "1 234,56"], ["1.234,56", "1.234,56"], ["1.234.567", "1.234.567"], ["Ref. 12", "Ref. 12"]]) {
      expect(read(text, "")).toBe(meant);
    }
  });

  test("a currency of three decimals takes a dot with three digits, unless other dots group", () => {
    const fils = (text: string, before: string) => readTypedDot(text, before, ",", 3);
    expect(fils("20.", "20")).toBe("20,");
    expect(fils("20.500", "")).toBe("20,500");
    expect(fils("0.129", "")).toBe("0,129");
    expect(fils("1,234.567", "")).toBe("1 234,567");
    expect(fils("1.234.567", "")).toBe("1.234.567");
    // Grouping the field wrote.
    expect(fils("1.234", "1.234")).toBe("1.234");
    expect(fils("12.3456", "12.345")).toBe("12.3456");
  });

  test("only a key edits what is on screen", () => {
    const event = (inputType?: string) => ({ inputType }) as unknown as Event;
    expect(editedFrom(event("insertText"), "1.234")).toBe("1.234");
    expect(editedFrom(event("deleteContentBackward"), "1.234")).toBe("1.234");
    expect(editedFrom(event("insertFromPaste"), "1.234")).toBe("");
    expect(editedFrom(event(), "1.234")).toBe("");
  });
});
