import { describe, expect, test } from "bun:test";

import { frameWidth, NARROW_COLUMNS, widthProblems } from "../../scripts/checks/page-width.mjs";

const list = (columns: number, width: string, doc = "", more = "") => [
  {
    path: "src/pages/shops-page.tsx",
    text: `import { TablePanel } from "@/house/list/table-panel";
${more}
const COLUMNS: TableColumn<Shop>[] = [${Array.from({ length: columns }, (_, i) => `{ id: "c${i}", header: "C" }`).join(", ")}];
/** @job See the shops. ${doc} */
export default function Shops() {
  return <PageFill ${width}><TablePanel columns={COLUMNS} /></PageFill>;
}`,
  },
];
const said = (files: { path: string; text: string }[]) => widthProblems(files).map(({ message }) => message);

describe("how wide a page is", () => {
  test("a short list in a full page is told to narrow, a wide one is not", () => {
    expect(said(list(NARROW_COLUMNS, 'width="full"'))[0]).toContain('width="column"');
    expect(said(list(NARROW_COLUMNS + 1, 'width="full"'))).toEqual([]);
    expect(said(list(3, 'width="column"'))).toEqual([]);
  });

  test("columns written in the table count too, and a board takes the room", () => {
    const page = (props: string) => [{ path: "src/pages/work-page.tsx", text: `export default () => <PageFill width="full"><TablePanel columns={[{ id: "a" }, { id: "b" }]} ${props} /></PageFill>;` }];
    expect(said(page(""))[0]).toContain("a list of 2 columns");
    expect(said(page("board={(cards) => <KanbanBoard cards={cards} />}"))).toEqual([]);
  });

  test("a reason, or a picture beside the list, earns the width", () => {
    expect(said(list(3, 'width="full"', "\n * @wide Its record opens beside it."))).toEqual([]);
    expect(said(list(3, 'width="full"', "", 'import { RouteMap } from "@/house/figures/route-map";'))).toEqual([]);
  });

  test("a form is a form's width, also when its fields are in a file beside the page", () => {
    const page = { path: "src/pages/new-page.tsx", text: `export default function New() { return <PageBody width="full"><OrderFields /></PageBody>; }` };
    const fields = { path: "src/pages/new/order-fields.tsx", text: `export function OrderFields() { return <Fields><Input /></Fields>; }` };
    expect(said([page, fields])[0]).toContain('width="form"');
  });

  test("the width of a page is read from its frame", () => {
    expect(frameWidth(list(3, "bleed"))).toBe("full");
    expect(frameWidth(list(3, 'width="reading"'))).toBe("reading");
    expect(frameWidth([{ path: "src/pages/order-page.tsx", text: `export default () => <PageBody width="full"><RecordPage /></PageBody>;` }])).toBe("record");
  });
});
