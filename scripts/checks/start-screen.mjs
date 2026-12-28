/**
 * The first screen, read from its code (R1, registry/starts.md): it receives the person with
 * `StartPage`, shows the work as a picture and draws its cards with the kit. A product whose entry is
 * one surface used all day says so on its default export, `@surface <reason>`.
 *
 *   startProblems(files) → [{ path, line, message, warn? }]     files: [{ path, text }], the page first, then its local parts
 *   startShape(files) → { opening, scene, cards, rows }         what tells one start from another (`catalogue/variety.mjs`)
 *   contentPieces(imports) → the kit's pieces that say something, without frames, controls and helpers
 */
import ts from "typescript";

const START = "@/house/agent/start-page";
/** What a start may put after its opening. */
const MOST_AFTER = 3;
/** The openings with a picture of their own: the piece that draws each one is its scene. */
const TOLD = { brief: "start-brief", day: "start-day", turn: "start-turn" };
/** Pieces that show a place, a stretch of time, a quantity or a process. */
const PICTURE = /^@\/house\/(?:(?:charts|time|usage|reliability|planning)\/|figures\/(?!(?:metric-strip|marks|amount-breakdown|info-tip|trend-hover-card)$)|list\/(?:flow-strip|deal-pipeline-board|kanban-board|pipeline-board|blocked-work)$|state\/state-tile$|money\/(?:cash-runway-scenario|treasury-overview)$|overlay\/countdown$)/;
const LIST = /^@\/house\/(?:list\/(?:grouped-list|table-panel|waiting-queue|filterable-table|accounts-table)|record\/(?:decision-queue|document-list)|delivery\/waiting-queue)$|^@\/stacks\/ui\/data-table$/;
/** What frames, controls or formats: none of it is content. */
const QUIET = /^@\/house\/(?:layout|controls|menu|confirm|search|live|scope|agent|state)\/|^@\/house\/(?:format|icons|config|locale)|^@\/house\/list\/(?:cells|table-|use-table|table-filter)|^@\/house\/record\/(?:record-page|record-fields|record-views|save)$|-(?:model|data|states)$/;

export const contentPieces = (imports) => [...new Set([...imports].filter((name) => name.startsWith("@/house/") && !QUIET.test(name) || /\/(?:workspace|state-tile|place-plan|start-(?:brief|day|turn))$/.test(name)))];

const opening = (node) => (ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined);
const attr = (node, key) => opening(node)?.attributes.properties.find((item) => ts.isJsxAttribute(item) && item.name.getText() === key);
const lineOf = (node) => node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1;

/** The page's own components and what each name was imported from, across its files. */
function scope(sources) {
  const own = new Map();
  const from = new Map();
  for (const source of sources) {
    for (const node of source.statements) {
      if (ts.isFunctionDeclaration(node) && node.name && node.body) own.set(node.name.text, node.body);
      if (ts.isVariableStatement(node)) for (const { name, initializer } of node.declarationList.declarations) if (ts.isIdentifier(name) && initializer) own.set(name.text, initializer);
      if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier) || !node.moduleSpecifier.text.startsWith("@/")) continue;
      const names = node.importClause?.namedBindings;
      if (names && ts.isNamedImports(names)) for (const item of names.elements) if (!item.isTypeOnly) from.set(item.name.text, node.moduleSpecifier.text);
    }
  }
  return { own, from };
}

/** The page's `StartPage` and a reader of the kit's pieces under any of its nodes. */
function read(files) {
  const sources = files.filter(({ path }) => path.endsWith(".tsx")).map(({ path, text }) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
  const { own, from } = scope(sources);

  /** Every kit piece drawn under `node`, the page's own components read through. */
  const pieces = (node, open = new Set()) => {
    const found = [];
    const visit = (at) => {
      const name = opening(at)?.tagName.getText() ?? (ts.isIdentifier(at) && /^[a-z]/.test(at.text) && ts.isJsxExpression(at.parent) ? at.text : undefined);
      if (name && from.has(name)) found.push({ name, from: from.get(name) });
      else if (name && own.has(name) && !open.has(name)) {
        open.add(name);
        visit(own.get(name));
      }
      ts.forEachChild(at, visit);
    };
    if (node) visit(node);
    return found;
  };

  let start;
  const find = (node) => {
    const tag = opening(node);
    if (tag && from.get(tag.tagName.getText()) === START) start ??= node;
    ts.forEachChild(node, find);
  };
  sources.forEach(find);
  const cards = start && ts.isJsxElement(start) ? start.children : [];
  const word = (key) => {
    const value = start && attr(start, key)?.initializer;
    return value && ts.isStringLiteral(value) ? value.text : undefined;
  };
  return { sources, pieces, start, cards, opening: word("opening") };
}

/** The same reading for the other checks: the page's sources, the kit's pieces under a node, and what a node is. */
export function readPage(files) {
  const { sources, pieces } = read(files);
  return { sources, pieces, tagOf: (node) => opening(node)?.tagName.getText(), childrenOf: (node) => (ts.isJsxElement(node) ? node.children : []) };
}

const slugs = (found) => [...new Set(contentPieces(found.map((piece) => piece.from)).map((name) => name.split("/").at(-1)))];

/** What a person would tell two starts apart by, read from the code: how it opens, its picture, what follows and how that is laid out. */
export function startShape(files) {
  const { sources, pieces, start, cards, opening: kind } = read(files);
  if (!start) return { opening: "surface", scene: slugs(sources.length ? pieces(sources[0]) : []), cards: [], rows: [] };
  const scene = slugs([...pieces(attr(start, "scene")?.initializer), ...pieces(attr(start, "first")?.initializer)]);
  const rows = [];
  const visit = (node) => {
    if (opening(node)?.tagName.getText() === "Row" && ts.isJsxElement(node)) rows.push(node.children.filter((cell) => opening(cell)).map((cell) => attr(cell, "span")?.initializer?.getText().replace(/\D/g, "") || "?").join("+"));
    else ts.forEachChild(node, visit);
  };
  visit(start);
  const under = slugs(cards.flatMap((child) => pieces(child)));
  const own = TOLD[kind];
  // The piece that tells an opening is the opening itself, not one more thing two products share.
  return { opening: kind ?? "?", scene: scene.filter((slug) => slug !== own), cards: under.filter((slug) => slug !== own), rows };
}

export function startProblems(files) {
  const { sources, pieces, start, cards: children, opening: kind } = read(files);
  const problems = [];
  const say = (node, message, warn) => problems.push({ path: node.getSourceFile().fileName, line: lineOf(node), message, ...(warn ? { warn } : null) });

  for (const { path, text } of files) {
    const hand = /\bgreeting\(|"(?:Good (?:morning|afternoon|evening)|Welcome back|Buen[oa]s (?:d[ií]as|tardes|noches)|Hola|Bienvenid[oa]|Bon dia|Bona tarda)\b/i.exec(text);
    if (hand) problems.push({ path, line: text.slice(0, hand.index).split("\n").length, message: `a greeting written by hand: \`StartPage\` (${START}) says it, by name and in the product's language (R1)` });
  }

  const page = sources[0];
  if (!start) {
    if (page && !/@surface\s+\S{3}/.test(files[0].text)) say(page.statements[0] ?? page, "the first screen receives nobody: `StartPage` greets, says what today holds and shows the work as a picture (registry/starts.md). If the product is one surface used all day, say why on the default export: `@surface <reason>` (R1)");
    return problems;
  }

  const line = attr(start, "line")?.initializer;
  if (line && (ts.isStringLiteral(line) || (ts.isJsxExpression(line) && line.expression && ts.isStringLiteralLike(line.expression)))) say(line, "the sentence of the day is fixed text: work it out from the data, so it is true tomorrow (registry/starts.md §1, R1)");

  const scene = attr(start, "scene")?.initializer;
  const shown = pieces(scene);
  const cards = children.flatMap((child) => pieces(child));
  if (TOLD[kind]) {
    if (!cards.some((piece) => piece.from.endsWith(`/${TOLD[kind]}`))) say(start, `a \`${kind}\` start is told by \`@/house/agent/${TOLD[kind]}\`: put it inside (registry/starts.md §1, R1)`);
  } else if (!scene) say(start, "a start with no `scene`: show the work as a picture, the building, the map, the hours, the money ahead (registry/starts.md §2, R1)");
  else if (!shown.some((piece) => PICTURE.test(piece.from))) say(scene, `the scene ${shown.length ? `is ${[...new Set(shown.map(({ name }) => name))].slice(0, 3).join(", ")}, which is no picture` : "draws no piece of the kit"}: a place, a stretch of time, a quantity or a process, from registry/starts.md §2 (R1)`);

  const content = contentPieces([...shown, ...cards, ...pieces(attr(start, "first")?.initializer)].map((piece) => piece.from));
  const after = slugs(cards.filter((piece) => !piece.from.endsWith(`/${TOLD[kind]}`))).filter((name) => name !== "marks");
  if (after.length > MOST_AFTER) say(start, `${after.length} things after the opening (${after.join(", ")}): three at most, and the rest on its own page. Which one would this person not miss? (registry/starts.md §3, R1)`);
  // One that tells is a whole start by itself; a picture needs at least what to do about it.
  if (content.length < (TOLD[kind] ? 1 : 2)) say(start, `the start draws ${content.length} piece${content.length === 1 ? "" : "s"} of the kit (${content.map((name) => name.split("/").at(-1)).join(", ")}): what else would this person ask here? Answer it with the piece that shows it (registry/starts.md §3, R3)`);

  const rows = (node) => {
    if (opening(node)?.tagName.getText() === "Row" && ts.isJsxElement(node)) {
      const lists = node.children.filter((cell) => opening(cell)).map((cell) => pieces(cell).filter((piece) => LIST.test(piece.from)).length > 0).filter(Boolean).length;
      if (lists > 1) say(node, `${lists} lists side by side on the start: put a chart, a timeline, a plan or a person beside a list (registry/starts.md §3, R1)`);
    }
    ts.forEachChild(node, rows);
  };
  rows(start);
  return problems;
}
