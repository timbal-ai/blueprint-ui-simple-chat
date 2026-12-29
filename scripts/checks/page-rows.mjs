/**
 * What stands beside what (R8). A `Row` gives its cards one height. A table takes the height of its rows and a chart
 * keeps its own, so the two in one row leave the chart's card half empty, and the table squeezed into the other half.
 *
 * And what stands under what: two rows of the same number of cards share their edges, or the page zigzags. The `split`
 * opening of a start is a row of five and seven itself.
 *
 *   rowProblems(files) → [{ path, line, message }]     files: [{ path, text }], the page first, then its local parts
 */
import ts from "typescript";

import { readPage } from "./start-screen.mjs";

const TABLE = /^@\/house\/list\/(?:table-panel|filterable-table|accounts-table|expandable-table)$|^@\/stacks\/ui\/data-table$/;
const CHART = /^@\/house\/(?:charts\/(?!chart-)|controls\/multi-line$|figures\/(?:trend-(?:chart|card)|waterfall-chart|linked-trends)$)/;

/** The columns a row's cells take: [5, 7], or undefined when they are not written out. A condition counts as it holds. */
function spansOf(cells) {
  const spans = cells.map((cell) => {
    const tag = ts.isJsxElement(cell) ? cell.openingElement : cell;
    let value = tag.attributes.properties.find((item) => ts.isJsxAttribute(item) && item.name.text === "span")?.initializer?.expression;
    if (value && ts.isConditionalExpression(value)) value = value.whenTrue;
    return value && ts.isNumericLiteral(value) ? Number(value.text) : undefined;
  });
  return spans.length && spans.every(Boolean) ? spans : undefined;
}

export function rowProblems(files) {
  const { sources, pieces, tagOf, childrenOf } = readPage(files);
  const problems = [];
  const visit = (node, at) => {
    // What is drawn straight after what: a condition is its element, and anything else in between starts a grid of its own.
    const drawn = childrenOf(node).flatMap(function own(child) {
      if (tagOf(child)) return [child];
      const inner = ts.isJsxExpression(child) ? child.expression : child;
      if (!inner) return [];
      if (ts.isParenthesizedExpression(inner)) return own(inner.expression);
      if (ts.isConditionalExpression(inner)) return own(inner.whenTrue);
      return ts.isBinaryExpression(inner) ? own(inner.right) : [];
    });
    let over = tagOf(node) === "StartPage" && /opening="split"/.test(node.openingElement?.getText() ?? "") ? [5, 7] : undefined;
    for (const child of drawn) {
      const spans = tagOf(child) === "Row" ? spansOf(childrenOf(child).filter((cell) => tagOf(cell))) : undefined;
      if (over && spans && spans.length === over.length && spans.join() !== over.join()) {
        problems.push({ path: at.fileName, line: at.getLineAndCharacterOfPosition(child.getStart()).line + 1, message: `a row of ${spans.join(" and ")} under one of ${over.join(" and ")}: their edges do not meet and the page zigzags. The same spans in both (registry/screens.md §1, R8)` });
      }
      over = spans;
    }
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
