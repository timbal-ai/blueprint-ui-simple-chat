import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { decodeText, matchColumns, parseCsv, readRows, type ImportField } from "@/house/data/csv";
import { checkSplit, oldestFirst } from "@/house/record/payment-split";
import { ResourceTimeline } from "@/house/time/resource-timeline";
import { nowShare, placeItems } from "@/house/time/timeline-model";

const item = (id: string, start: string, end: string) => ({ id, row: "a", start, end, label: id, state: "x" });

describe("timeline", () => {
  test("a label may run on up to the next booking of its lane, or the end of the window", () => {
    const placed = placeItems([item("a", "2026-12-01", "2026-12-01"), item("b", "2026-12-04", "2026-12-04"), item("c", "2026-12-04", "2026-12-05")], "2026-12-01", 7);
    expect(Object.fromEntries(placed.map((place) => [place.item.id, place.room]))).toEqual({ a: 2, c: 2, b: 3 });
  });

  test("items that share a day stack, and one that only follows reuses the lane", () => {
    const placed = placeItems([item("a", "2026-12-02", "2026-12-04"), item("b", "2026-12-04", "2026-12-05"), item("c", "2026-12-05", "2026-12-06")], "2026-12-01", 7);
    expect(placed.map(({ item: { id }, column, span, lane }) => [id, column, span, lane])).toEqual([["a", 1, 3, 0], ["b", 3, 2, 1], ["c", 4, 2, 0]]);
  });

  test("the window cuts what crosses it and drops what misses it, or ends before it starts", () => {
    const placed = placeItems([item("in", "2026-11-28", "2026-12-20"), item("past", "2026-11-01", "2026-11-30"), item("next", "2026-12-08", "2026-12-09"), item("bad", "2026-12-05", "2026-12-03")], "2026-12-01", 7);
    expect(placed).toMatchObject([{ item: { id: "in" }, column: 0, span: 7, before: true, after: true }]);
  });

  test("now is a share of the window, and nothing outside it", () => {
    expect(nowShare("2026-12-02T12:00", "2026-12-01", 2)).toBe(0.75);
    expect(nowShare("2026-12-03T00:00", "2026-12-01", 2)).toBeNull();
    expect(nowShare("2026-11-30T23:00", "2026-12-01", 2)).toBeNull();
  });

  test("a bar never links to an address that runs code", () => {
    const html = renderToStaticMarkup(
      <ResourceTimeline label="Visits" rowsLabel="Who" rows={[{ id: "a", label: "Ana" }]} items={[item("job", "2026-12-02", "2026-12-02")]} states={{ x: { label: "Booked", look: "soft" } }} from="2026-12-01" days={7} itemHref={() => "javascript:alert(1)"} />,
    );
    expect(html).not.toContain("javascript:");
    expect(html).toContain("Booked");
  });
});

describe("csv import", () => {
  const fields: ImportField[] = [
    { id: "name", label: "Name", required: true, aliases: ["Razón social"] },
    { id: "email", label: "Email", check: (value) => (value.includes("@") ? undefined : "not an email") },
  ];

  test("reads quotes, line breaks inside them, and Excel's semicolons", () => {
    expect(parseCsv('\uFEFFName;Note\r\n"Pérez; e hijos";"two\nlines ""here"""\r\n')).toEqual({ headers: ["Name", "Note"], rows: [["Pérez; e hijos", 'two\nlines "here"']] });
    expect(parseCsv("a,b\n1,2").rows).toEqual([["1", "2"]]);
  });

  test("an old Windows file keeps its accents", () => {
    expect(decodeText(new Uint8Array([0x50, 0xe9, 0x72, 0x65, 0x7a]).buffer)).toBe("Pérez");
  });

  test("columns are matched by name or alias, whatever the accents, and used once", () => {
    expect(matchColumns(fields, ["E-mail", "razon social"])).toEqual({ name: 1, email: 0 });
    expect(matchColumns(fields, ["Name", "Other"])).toEqual({ name: 0, email: null });
  });

  test("a bad row is left out with its line in the file; a blank one is not counted", () => {
    const sheet = parseCsv("Name,Email\nAna,ana@x.com\n,\nLuis,nope\n,b@x.com");
    expect(readRows(sheet, fields, matchColumns(fields, sheet.headers), "missing")).toEqual({
      ready: [{ name: "Ana", email: "ana@x.com" }],
      refused: 2,
      problems: [{ line: 4, field: "Email", message: "not an email" }, { line: 5, field: "Name", message: "missing" }],
    });
  });
});

describe("payment allocation", () => {
  const invoices = [{ id: "new", label: "2", due: "2026-12-30", open: 5000 }, { id: "old", label: "1", due: "2026-11-01", open: 3010 }];

  test("the longest due is paid first, to the cent", () => {
    expect(oldestFirst(4000, invoices)).toEqual({ old: 3010, new: 990 });
    expect(oldestFirst(3010, invoices)).toEqual({ old: 3010 });
  });

  test("more than an invoice owes, more than came in, or nothing at all cannot be applied", () => {
    expect(checkSplit(4000, invoices, { old: 3010, new: 990 })).toMatchObject({ left: 0, valid: true, count: 2 });
    expect(checkSplit(9000, invoices, { old: 3011 })).toMatchObject({ over: ["old"], valid: false });
    expect(checkSplit(4000, invoices, { new: 4001 })).toMatchObject({ left: -1, valid: false });
    expect(checkSplit(4000, invoices, {}).valid).toBe(false);
  });
});
