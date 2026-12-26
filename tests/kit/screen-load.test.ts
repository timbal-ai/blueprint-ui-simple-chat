import { describe, expect, test } from "bun:test";

import { loadProblems, toneProblems } from "../../scripts/checks/screen-load.mjs";

const page = (body: string, beside = "") => [{ path: "src/pages/work-page.tsx", text: `${beside}\nexport default function Page() {\n  return (<>${body}</>);\n}\n` }];
const said = (files: { path: string; text: string }[], options?: { entry: boolean }) => loadProblems(files, options).map((problem) => `${problem.warn ? "warn " : ""}${problem.message}`);
const LIST = `<TablePanel rows={rows} columns={columns} />`;

describe("filters live in the table's bar", () => {
  test("a dropdown or a pair of dates beside a table fails and says what to do", () => {
    const [problem] = said(page(`<Toolbar><DatePicker label="From" /><DatePicker label="To" /></Toolbar>${LIST}`));
    expect(problem).toStartWith("DatePicker beside a `TablePanel`");
    expect(problem).toContain('kind: "date"');
    expect(said(page(`<FilterSelect label="State" options={options} />${LIST}`))[0]).toContain("FilterSelect beside");
  });

  test("a filter bar in a component of the page's own is still a filter bar", () => {
    const beside = `function Filters() { return <div><Select label="Kind" /><Select label="Site" /></div>; }`;
    expect(said(page(`<Filters />${LIST}`, beside))[0]).toStartWith("Filters beside a `TablePanel`");
  });

  test("a form, a dialog and a list-or-board switch are not filters", () => {
    expect(said(page(`${LIST}<Dialog><Fields><Select label="Kind" /><DatePicker label="Due" /></Fields></Dialog>`))).toEqual([]);
    expect(said(page(`<SegmentedControl options={views} /><TablePanel rows={rows} columns={columns} board={board} />`))).toEqual([]);
    expect(said(page(`<SegmentedControl options={states} />${LIST}`))).toHaveLength(1);
  });

  test("three dropdowns over a board ask for the one bar", () => {
    expect(said(page(`<Toolbar><FilterSelect label="A" /><FilterSelect label="B" /><DatePicker label="C" /></Toolbar><KanbanBoard />`))[0]).toContain("SearchFilterBar");
    expect(said(page(`<Toolbar><FilterSelect label="A" /></Toolbar><KanbanBoard />`))).toEqual([]);
  });
});

describe("a list of records is a table", () => {
  const drawn = `<ul>{rows.map((row) => (<li key={row.id}><Link to={row.href}>{row.name}</Link><StatusBadge state={row.state} /><Button>Pay</Button></li>))}</ul>`;

  test("records drawn by hand fail, in the page or in a part of its own", () => {
    expect(said(page(drawn))[0]).toContain("drawn by hand (<li> with 1 state, 1 button, 1 link)");
    const beside = `function Item({ row }) { return <article><StatusBadge state={row.state} /><Button>Pay</Button></article>; }`;
    expect(said(page(`<div>{rows.map((row) => <Item key={row.id} row={row} />)}</div>`, beside))[0]).toContain("<article>");
  });

  test("a reason turns it into a warning; a bare tag does not", () => {
    expect(said(page(drawn, "/** @list The three visits left today, in route order, one after another. */"))[0]).toStartWith("warn ");
    expect(said(page(drawn, "/** @list */"))[0]).not.toStartWith("warn ");
  });

  test("two choices of one field are not records; facts by hand have a piece", () => {
    expect(said(page(`<div>{values.map((value) => <div key={value}><Button>{value}</Button><Button>No</Button></div>)}</div>`))).toEqual([]);
    expect(said(page(`<dl><dt>NIF</dt><dd>B1</dd></dl>`))[0]).toContain("`Facts`");
  });

  test("a phone holds two columns", () => {
    const columns = (list: string) => page(`<TablePanel rows={rows} columns={columns} />`, `const columns = [${list}];`);
    const column = (id: string, priority: number) => `{ id: "${id}", header: "${id}", priority: ${priority}, cell: (row) => row.${id} }`;
    expect(said(columns([column("name", 1), column("total", 1), column("state", 1)].join(", ")))[0]).toContain("a phone holds two");
    expect(said(columns([column("name", 1), column("state", 1), column("total", 2)].join(", ")))).toEqual([]);
  });

  test("plain items, a house piece and a table's rows pass", () => {
    expect(said(page(`<ul>{rows.map((row) => <li key={row.id}>{row.name}</li>)}</ul>`))).toEqual([]);
    expect(said(page(`<div>{rows.map((row) => <VisitCard key={row.id} visit={row} />)}</div>`))).toEqual([]);
    expect(said(page(LIST))).toEqual([]);
  });
});

describe("a row says one state and offers one act", () => {
  const columns = (cell: string) => page(`<TablePanel rows={rows} columns={columns} />`, `const columns = [{ id: "a", header: "Money", cell: (row) => (<span>${cell}</span>) }];`);

  test("two states in a cell fail, either of two does not", () => {
    expect(said(columns(`<StatusBadge state="late" /><StatusBadge state="waiting" />`))[0]).toStartWith("2 states in one cell");
    expect(said(columns(`{row.late ? <StatusBadge state="late" /> : <StatusBadge state="waiting" />}`))).toEqual([]);
  });

  test("a third button in a row fails", () => {
    expect(said(columns(`<Button>A</Button><Button>B</Button><Button>C</Button>`))[0]).toStartWith("3 buttons in one cell");
    expect(said(page(`<TablePanel rows={rows} columns={columns} rowActions={(row) => (<><Button>A</Button><Button>B</Button><Button>C</Button></>)} />`))[0]).toContain("at the end of every row");
    expect(said(columns(`<Button>A</Button><Button>B</Button>`))).toEqual([]);
  });

  test("a line of four facts fails; a name with two does not", () => {
    expect(said(page("<p>{`${a} · ${b} · ${c} · ${d}`}</p>"))[0]).toStartWith("4 facts in one line");
    expect(said(page(`<p>{[a, b, c, d].filter(Boolean).join(" · ")}</p>`))[0]).toStartWith("4 facts in one line");
    expect(said(page("<p>{`${a} · ${b}`}</p>"))).toEqual([]);
  });
});

describe("the entry", () => {
  const boxes = `<Panel title="Urgent">a</Panel><Panel title="Today">b</Panel><Panel title="Next">c</Panel>`;

  test("three titled boxes fail on the entry alone, through the page's own parts", () => {
    expect(said(page(boxes), { entry: true })[0]).toContain("the entry stacks 3 titled boxes (Urgent, Today, Next)");
    expect(said(page(boxes))).toEqual([]);
    const beside = `function Later() { return <Panel title="Later">d</Panel>; }`;
    expect(said(page(`<Panel title="Urgent">a</Panel><Panel title="Today">b</Panel><Later />`, beside), { entry: true })).toHaveLength(1);
  });

  test("one thing that leads, with one beside it, passes", () => {
    expect(said(page(`<SupportInbox page /><Panel title="Next">a</Panel>`), { entry: true })).toEqual([]);
  });
});

describe("what is asked for", () => {
  test("a filter with one choice and a form of nine fields are warnings", () => {
    expect(said(page(`<FilterSelect label="Site" options={[{ value: "all", label: "All" }]} />`))[0]).toStartWith("warn a FilterSelect with 1 choice");
    expect(said(page(`<Fields>${`<Input label="A" />`.repeat(9)}</Fields>`))[0]).toStartWith("warn 9 fields in view");
    expect(said(page(`<Fields>${`<Input label="A" />`.repeat(5)}</Fields>`))).toEqual([]);
  });
});

describe("the tones of the states", () => {
  const states = (body: string) => toneProblems([{ path: "src/app/states.ts", text: `export const STATES = defineStates({\n${body}\n});` }]).map((problem) => problem.message);

  test("the ordinary course of things is never the attention yellow, in any of the kit's languages", () => {
    expect(states(`  nueva: { label: "Nueva", tone: "warning" },`)[0]).toStartWith('"Nueva" in the attention yellow');
    expect(states(`  soon: { label: "Upcoming", tone: "orange" },`)).toHaveLength(1);
    expect(states(`  prox: { label: "Pròxima", tone: "danger" },`)).toHaveLength(1);
    expect(states(`  nueva: { label: "Nueva", tone: "info" },\n  late: { label: "Late", tone: "danger" },`)).toEqual([]);
  });

  test("a palette where most are yellow fails; the kit's own passes", async () => {
    const many = ["Critical", "Blocked", "Overdue", "Pending"].map((label, at) => `  s${at}: { label: "${label}", tone: "warning" },`).join("\n");
    expect(states(`${many}\n  done: { label: "Done", tone: "success" },`)[0]).toStartWith("4 of 5 states");
    expect(toneProblems([{ path: "states.ts", text: await Bun.file(`${import.meta.dir}/../../src/app/states.ts`).text() }])).toEqual([]);
  });
});
