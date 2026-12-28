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
const chart = `<Cell span={5}><Panel><BarChart /></Panel></Cell>`;
const table = `<Cell span={7}><TablePanel /></Cell>`;

test("a chart in a row with a table is said, whichever comes first and wherever it is drawn", () => {
  expect(rowProblems(page(chart + table))[0].message).toContain("`BarChart` in a row with a table");
  expect(rowProblems(page(table + chart))).toHaveLength(1);
  expect(rowProblems(page(`<Cell span={5}><Hours /></Cell>${table}`, `function Hours() { return <Panel><BarChart /></Panel>; }`))).toHaveLength(1);
});

test("two charts, and a table that brings its own chart, may share a row", () => {
  expect(rowProblems(page(chart + `<Cell span={7}><DonutChart /></Cell>`))).toEqual([]);
  expect(rowProblems(page(`<Cell span={12}><Panel><BarChart /><TablePanel /></Panel></Cell>`))).toEqual([]);
});
