import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { DataTable, type DataTableColumn } from "@/house/controls/data-table";
import { nextSort, pageLinks, setRowsChecked, tablePage } from "@/house/controls/data-table-model";
import { words } from "@/house/locale";
import { controlBrowser } from "./control-browser";

const rows = [
  { id: "ticket10", cost: 2 },
  { id: "ticket1", cost: 10 },
  { id: "ticket2", cost: 2 },
];
const columns: DataTableColumn<(typeof rows)[number]>[] = [
  { id: "id", header: "Ticket", sortValue: (row) => row.id },
  { id: "cost", header: "Cost", numeric: true, sortValue: (row) => row.cost },
];
const props = { rows, columns, getRowId: (row: (typeof rows)[number]) => row.id, pageSize: 2, selectable: true };

describe("DataTable", () => {
  test("a sort button cycles ascending, descending, unsorted; changing columns starts ascending", () => {
    const ascending = nextSort(null, "id");
    const descending = nextSort(ascending, "id");
    expect(ascending).toEqual({ id: "id", dir: "asc" });
    expect(descending).toEqual({ id: "id", dir: "desc" });
    expect(nextSort(descending, "id")).toBeNull();
    expect(nextSort(descending, "cost")).toEqual({ id: "cost", dir: "asc" });
  });

  test("orders the entire dataset before slicing, without mutating equal entries", () => {
    const last = tablePage(rows, { id: "id", dir: "asc" }, columns[0].sortValue, 5, 2);
    expect(last).toEqual({ current: 2, pages: 2, start: 2, visible: [rows[0]] });
    const first = tablePage(rows, { id: "cost", dir: "desc" }, columns[1].sortValue, 1, 2);
    expect(first.visible).toEqual([rows[1], rows[0]]);
    expect(rows.map(props.getRowId)).toEqual(["ticket10", "ticket1", "ticket2"]);
  });

  test("pagination exposes the endpoints, neighbours and single omitted pages", () => {
    expect(pageLinks(1, 4)).toEqual([1, 2, 3, 4]);
    expect(pageLinks(1, 14)).toEqual([1, 2, null, 14]);
    expect(pageLinks(6, 14)).toEqual([1, null, 5, 6, 7, null, 14]);
    expect(pageLinks(14, 14)).toEqual([1, null, 13, 14]);
  });

  test("page selection is idempotent and preserves off-page rows", () => {
    const ids = ["ticket10", "ticket1"];
    const on = setRowsChecked(["ticket2", "ticket10"], ids, true);
    expect(on).toEqual(["ticket2", "ticket10", "ticket1"]);
    expect(setRowsChecked(on, ids, true)).toEqual(on);
    expect(setRowsChecked(on, ids, false)).toEqual(["ticket2"]);
  });

  test("sort and mixed selection are announced on the visible page", () => {
    const html = render(<DataTable {...props} sort={{ id: "id", dir: "asc" }} selected={["ticket2", "ticket10"]} />);
    expect(html).toContain('aria-sort="ascending"');
    expect(html).toContain('aria-checked="mixed"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain(words.tableControl.selectRow("ticket2"));
    expect(html).not.toContain("ticket10");
    expect(html).toContain('aria-disabled="true"');
  });

  test("an empty result disables select-all, hides pagination and accepts custom content", () => {
    const html = render(<DataTable {...props} rows={[]} empty={<strong>Empty result</strong>} />);
    expect(html).toContain("disabled");
    expect(html).toContain('colSpan="3"');
    expect(html).toContain("<strong>Empty result</strong>");
    expect(html).not.toContain("<nav");
  });
});

// Run against dev:showcase with TABLE_TEST_URL=http://127.0.0.1:5251 bun test tests/controls/data-table.test.tsx
const baseURL = process.env.TABLE_TEST_URL;
for (const width of [1280, 375]) {
  test.skipIf(!baseURL)(`TablePanel keyboard order and page selection at ${width}px`, () => {
    controlBrowser("table", baseURL!, width, words.tableControl.selectPage);
  }, 60000);
}
