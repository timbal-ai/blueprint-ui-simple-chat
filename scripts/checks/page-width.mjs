/**
 * A page as wide as the window puts a name at one end and its figure at the other. The width is each page's own
 * choice (`PageBody`, `PageFill`), and `full` is earned by what is wide by nature: time, a map, a board, many columns.
 *
 *   widthProblems(files) → [{ path, line, message }]     files: [{ path, text }], the page first, then its local parts
 *   frameWidth(files) → "full" | "wide" | "column" | "reading" | "form" | "record" | undefined
 */
import ts from "typescript";

import { contentPieces } from "./start-screen.mjs";

/** A list with this many columns or fewer fits a column, with its search and its states. */
export const NARROW_COLUMNS = 5;
const FRAMES = new Set(["PageBody", "PageFill"]);
const opening = (node) => (ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined);
const importsIn = (text) => [...text.matchAll(/from\s+"(@\/house\/[^"]+)"/g)].map((match) => match[1]);
const attr = (tag, key) => tag.attributes.properties.find((item) => ts.isJsxAttribute(item) && item.name.text === key);

function read(files) {
  const found = { tags: new Set(), columns: undefined };
  for (const { path, text } of files) {
    const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = (node) => {
      const tag = opening(node);
      if (tag) {
        const name = tag.tagName.getText();
        found.tags.add(name);
        if (name === "TablePanel") {
          const inline = attr(tag, "columns")?.initializer?.expression;
          if (inline && ts.isArrayLiteralExpression(inline)) found.columns = Math.max(found.columns ?? 0, inline.elements.length);
          // Stages side by side take the room themselves.
          found.board ||= Boolean(attr(tag, "board"));
        }
        if (FRAMES.has(name) && !found.frame) {
          const width = attr(tag, "width")?.initializer;
          found.frame = { path, line: source.getLineAndCharacterOfPosition(tag.getStart()).line + 1, width: attr(tag, "bleed") ? "bleed" : width && ts.isStringLiteral(width) ? width.text : undefined };
        }
      }
      if (ts.isVariableDeclaration(node) && /TableColumn</.test(node.type?.getText() ?? "") && node.initializer && ts.isArrayLiteralExpression(node.initializer)) {
        found.columns = Math.max(found.columns ?? 0, node.initializer.elements.length);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return found;
}

export function frameWidth(files) {
  const { frame, tags } = read(files);
  return tags.has("RecordPage") ? "record" : frame?.width === "bleed" ? "full" : frame?.width;
}

export function widthProblems(files) {
  if (/@wide\s+\S+/.test(files[0].text)) return [];
  const { frame, tags, columns, board } = read(files);
  if (frame?.width !== "full" || tags.has("RecordPage") || tags.has("StartPage")) return [];
  const say = (message) => [{ path: frame.path, line: frame.line, message }];
  const pictures = contentPieces(files.flatMap(({ text }) => importsIn(text))).filter((name) => !/\/table-panel$/.test(name));
  if (tags.has("TablePanel") && !board && columns && columns <= NARROW_COLUMNS && !pictures.length) {
    return say(`a list of ${columns} columns as wide as the window: the name at one end, its figure at the other, and nothing between. \`width="column"\`, or \`@wide <reason>\` in the page's comment (registry/screens.md §1, R8)`);
  }
  if (tags.has("Fields") && !tags.has("TablePanel") && !pictures.length) return say("a form as wide as the window: `width=\"form\"` (registry/screens.md §1, R8)");
  return [];
}
