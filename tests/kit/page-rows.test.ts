import { expect, test } from "bun:test";

import { rowProblems } from "../../scripts/checks/page-rows.mjs";

const page = (cells: string, more = "") => [{ path: "src/pages/report-page.tsx", text: `
import { BarChart } from "@/house/charts/bar-chart";
import { DonutChart } from "@/house/charts/donut-chart";
import { TablePanel } from "@/house/list/table-panel";
import { Cell, Row } from "@/house/layout/grid";
import { Panel } from "@/house/layout/panel";
${more}
export default function ReportPage() { return <Row>${cells}</Row>; }` }];
const chart = `<Cell span={5}><BarChart /></Cell>`;
const table = `<Cell span={7}><TablePanel /></Cell>`;

test("a chart in a row with a table is said, whichever comes first and wherever it is drawn", () => {
  expect(rowProblems(page(chart + table))[0].message).toContain("`BarChart` in a row with a table");
  expect(rowProblems(page(table + chart))).toHaveLength(1);
  expect(rowProblems(page(`<Cell span={5}><Hours /></Cell>${table}`, `function Hours() { return <BarChart />; }`))).toHaveLength(1);
});

test("two charts, and a table that brings its own chart, may share a row", () => {
  expect(rowProblems(page(chart + `<Cell span={7}><DonutChart /></Cell>`))).toEqual([]);
  expect(rowProblems(page(`<Cell span={12}><Panel><BarChart /><TablePanel /></Panel></Cell>`))).toEqual([]);
});

const rows = (inside: string) => [{ path: "src/pages/home-page.tsx", text: `
import { StartPage } from "@/house/agent/start-page";
import { SectionHeading } from "@/house/layout/panel";
import { Cell, Row } from "@/house/layout/grid";
export default function HomePage() { return ${inside}; }` }];
const row = (...spans: (number | string)[]) => `<Row>${spans.map((span) => `<Cell span={${span}}><p /></Cell>`).join("")}</Row>`;

test("two rows of the same number of cards share their edges, and a split opening is one of them", () => {
  expect(rowProblems(rows(`<div>${row(5, 7)}${row(7, 5)}</div>`))[0].message).toContain("7 and 5 under one of 5 and 7");
  expect(rowProblems(rows(`<StartPage opening="split">${row("grown ? 7 : 12", 5)}</StartPage>`))).toHaveLength(1);
  expect(rowProblems(rows(`<StartPage opening="split">${row(5, 7)}{topics ? ${row(8, 4)} : null}</StartPage>`))).toHaveLength(1);
});

test("another number of cards, a heading between them or a span worked out start a grid of their own", () => {
  expect(rowProblems(rows(`<div>${row(5, 7)}${row(4, 4, 4)}${row(6, 6)}</div>`))).toEqual([]);
  expect(rowProblems(rows(`<div>${row(5, 7)}<SectionHeading title="Depots" />${row(8, 4)}</div>`))).toEqual([]);
  expect(rowProblems(rows(`<StartPage opening="scene">${row(8, 4)}</StartPage>`))).toEqual([]);
  expect(rowProblems(rows(`<div>${row(5, 7)}${row("wide", "rest")}</div>`))).toEqual([]);
});
