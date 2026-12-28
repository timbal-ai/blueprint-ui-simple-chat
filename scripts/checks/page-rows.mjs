/**
 * What stands beside what (R8). A `Row` gives its cards one height. A table takes the height of its rows and a chart
 * keeps its own, so the two in one row leave the chart's card half empty, and the table squeezed into the other half.
 *
 *   rowProblems(files) → [{ path, line, message }]     files: [{ path, text }], the page first, then its local parts
 */
import { readPage } from "./start-screen.mjs";

const TABLE = /^@\/house\/list\/(?:table-panel|filterable-table|accounts-table|expandable-table)$|^@\/stacks\/ui\/data-table$/;
const CHART = /^@\/house\/(?:charts\/(?!chart-)|controls\/multi-line$|figures\/(?:trend-(?:chart|card)|waterfall-chart|linked-trends)$)/;

export function rowProblems(files) {
  const { sources, pieces, tagOf, childrenOf } = readPage(files);
  const problems = [];
  const visit = (node, at) => {
    if (tagOf(node) === "Row") {
      const cells = childrenOf(node).filter((child) => tagOf(child)).map((cell) => pieces(cell));
      const table = cells.findIndex((cell) => cell.some(({ from }) => TABLE.test(from)));
      const chart = cells.findIndex((cell, index) => index !== table && cell.some(({ from }) => CHART.test(from)) && !cell.some(({ from }) => TABLE.test(from)));
      if (table >= 0 && chart >= 0) {
        const name = cells[chart].find(({ from }) => CHART.test(from)).name;
        problems.push({ path: at.fileName, line: at.getLineAndCharacterOfPosition(node.getStart()).line + 1, message: `\`${name}\` in a row with a table: the table sets the height and the chart's card ends half empty. One under the other, each as wide as the page (registry/screens.md §1, R8)` });
      }
    }
    node.forEachChild((child) => visit(child, at));
  };
  for (const source of sources) visit(source, source);
  return problems;
}
