import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import ts from "typescript";

const parse = (path, text) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
const opening = (node) => ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined;
const prop = (tag, key) => tag.attributes.properties.find((attr) => ts.isJsxAttribute(attr) && attr.name.text === key);
const literal = (node) => node && ts.isStringLiteralLike(node) ? node.text : undefined;
const pageModule = (name) => name?.match(/^(?:@\/|\.\/)(pages\/.+?)(?:\.tsx)?$/)?.[1];

/** Literal Route paths in App.tsx, including nested indexes and lazy pages inside wrappers. */
export function productRoutes(text) {
  const app = parse("App.tsx", text);
  const modules = new Map();
  for (const node of app.statements) {
    if (ts.isImportDeclaration(node)) {
      const path = pageModule(literal(node.moduleSpecifier));
      if (!path || !node.importClause || node.importClause.isTypeOnly) continue;
      const { name, namedBindings } = node.importClause;
      if (name) modules.set(name.text, path);
      if (namedBindings && ts.isNamedImports(namedBindings)) {
        for (const item of namedBindings.elements) if (!item.isTypeOnly) modules.set(item.name.text, path);
      }
    }
    if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        const lazy = /\blazy\(\s*\(\s*\)\s*=>\s*import\(\s*["']([^"']+)["']/.exec(decl.initializer?.getText(app) ?? "");
        const path = pageModule(lazy?.[1]);
        if (path) modules.set(decl.name.getText(app), path);
      }
    }
  }
  function pageOf(node) {
    const tag = opening(node);
    return (tag && modules.get(tag.tagName.getText(app))) || ts.forEachChild(node, pageOf);
  }
  const routes = [];
  function visit(node, parent) {
    const tag = opening(node);
    if (tag?.tagName.getText(app) === "Route") {
      const path = prop(tag, "path")?.initializer;
      const part = literal(path && ts.isJsxExpression(path) ? path.expression : path);
      const route = part?.startsWith("/") ? part : [parent, part].filter(Boolean).join("/").replace(/^\/+/, "/");
      const element = prop(tag, "element")?.initializer;
      const module = element && pageOf(element);
      if (module && (part !== undefined || prop(tag, "index"))) routes.push({ route, module });
      if (ts.isJsxElement(node)) for (const child of node.children) visit(child, route);
      return;
    }
    ts.forEachChild(node, (child) => visit(child, parent));
  }
  visit(app, "/");
  return routes;
}

/** Read author decisions by column name; older products may have only Route and Main object. */
export function designRows(text) {
  const lines = text.split("\n");
  const head = lines.findIndex((line) => /^\|\s*Route\s*\|/.test(line) && /Main object/.test(line));
  const rows = new Map();
  if (head === -1) return rows;
  const cells = (line) => line.split("|").slice(1, -1).map((cell) => cell.trim());
  const columns = cells(lines[head]);
  for (const line of lines.slice(head + 2)) {
    if (!line.startsWith("|")) break;
    const row = cells(line);
    const route = /`([^`]+)`/.exec(row[columns.indexOf("Route")] ?? "")?.[1];
    const object = (row[columns.indexOf("Main object")] ?? "").replaceAll("`", "").trim();
    const pieces = row[columns.indexOf("Pieces")] ?? "";
    if (route) rows.set(route, { object, pieces });
  }
  return rows;
}

export const BASICS = new Set(
  "button icon-button input textarea select combobox checkbox switch badge avatar tabs segmented-control data-table search-input filter-bar filter-chips side-sheet dialog tooltip toast skeleton empty-state alert-banner dropdown-menu".split(" "),
);
const FRAME = /^(?:ScreenHeader|HeaderActions|RecordState|PageState|PageBody|PageFill|PageTitle|RecordLink|StateMark|StatusBadge|InfoTip|Truncated|SectionHeading|FilterSelect|SideScroll)$/;
const LAYOUT = /^(?:Row|Cell|Panel|Toolbar|CalendarBar|RecordPage|RecordSection|RecordViews|FactsGroup|FactRow)$/;
const key = (name) => name.toLowerCase().replaceAll("-", "");

/** A domain object can name its rendered JSX directly, or cite it in Pieces. Imports alone aren't evidence. */
export function showsPiece(screen, row) {
  const pieces = row.pieces.match(/[A-Za-z][\w-]*/g) ?? [];
  return [row.object, ...pieces].some((piece) => screen.rendered.has(key(piece)));
}

/** Collect concrete JSX in source order. Ignore text, prop values, import aliases and local wrapper names.
 * This is a review hint, not a reconstruction of the runtime layout. */
function inspect(source, bindings, screen) {
  function visit(node) {
    const tag = opening(node);
    if (!tag) return ts.forEachChild(node, visit);
    const local = tag.tagName.getText(source);
    const binding = bindings.get(local);
    const name = binding?.name ?? local;
    if (name === "ScreenHeader" || name === "HeaderActions") return;
    const content = !FRAME.test(name) && binding?.slug !== "icons" && (!BASICS.has(binding?.slug) || binding?.slug === "data-table");
    if (content && /^[A-Z]/.test(name) && !LAYOUT.test(name)) {
      screen.rendered.add(key(name));
      screen.rendered.add(key(local));
      if (binding) screen.rendered.add(key(binding.slug));
    }
    if (content && binding) {
      screen.structure.push(name);
      if (!LAYOUT.test(name)) screen.regions.push(name);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

/** Follow page-local components only. A sibling record cannot supply its list's missing piece. */
export function pageUsage(src, path) {
  const screen = { files: new Set(), imports: new Set(), rendered: new Set(), regions: [], structure: [] };
  function collect(file) {
    if (screen.files.has(file)) return;
    screen.files.add(file);
    const source = parse(file, readFileSync(file, "utf8"));
    const symbols = new Map();
    const children = [];
    for (const node of source.statements) {
      if (!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node)) continue;
      if (node.isTypeOnly || node.importClause?.isTypeOnly) continue;
      const bindings = node.importClause?.namedBindings;
      if (bindings && !node.importClause.name && ts.isNamedImports(bindings) && bindings.elements.every((item) => item.isTypeOnly)) continue;
      const name = literal(node.moduleSpecifier);
      if (!name || (!name.startsWith(".") && !name.startsWith("@/"))) continue;
      const target = name.startsWith("@/") ? join(src, name.slice(2)) : resolve(dirname(file), name);
      if (target.startsWith(join(src, "pages") + sep)) {
        const child = [".tsx", ".ts", "/index.tsx", "/index.ts", ""].map((ext) => target + ext).find((candidate) => /\.tsx?$/.test(candidate) && existsSync(candidate));
        if (child) children.push(child);
      } else if (target.startsWith(src + sep)) {
        const specifier = `@/${target.slice(src.length + 1).split(sep).join("/")}`.replace(/\.tsx?$/, "");
        screen.imports.add(specifier);
        if (!/^@\/(?:house|stacks\/ui|chat)\//.test(specifier)) continue;
        const slug = specifier.split("/").at(-1);
        if (node.importClause?.name) symbols.set(node.importClause.name.text, { name: node.importClause.name.text, slug });
        if (bindings && ts.isNamedImports(bindings)) {
          for (const item of bindings.elements) if (!item.isTypeOnly) symbols.set(item.name.text, { name: (item.propertyName ?? item.name).text, slug });
        }
      }
    }
    inspect(source, symbols, screen);
    for (const child of children) collect(child);
  }
  collect(path);
  return screen;
}

export function pageImports(src, path) {
  return pageUsage(src, path).imports;
}

/** Compare substantive combinations, not aliases, shared frames or a lone list/timetable. */
export function repeatedStructures(mounted, screens) {
  const groups = new Map();
  const seen = new Set();
  for (const { route, path } of mounted) {
    const screen = screens.get(path);
    if (!screen || seen.has(path) || screen.regions.length < 2) continue;
    seen.add(path);
    const shape = screen.structure.join(" → ");
    if (!groups.has(shape)) groups.set(shape, []);
    groups.get(shape).push(route);
  }
  return [...groups].filter(([, routes]) => routes.length > 1);
}
