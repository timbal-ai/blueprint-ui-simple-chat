import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const ts = createRequire(join(ROOT, "package.json"))("typescript");

/** Wrappers that say nothing about the layout. */
const SKIP = /^(?:Fragment|AnimatePresence|LayoutGroup|MotionConfig|Suspense|motion\..*|React\.Fragment|AppLayout|AppShell|Brand|NavList|Me|Toaster|PageHeader|Sidebar\w*|SideSheet)$/;
const parse = (code) => ts.createSourceFile("block.tsx", code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);

/** Print handler names, never values, sample payloads or function bodies. */
function actions(tag) {
  const out = [];
  for (const attr of tag.attributes.properties) {
    if (!ts.isJsxAttribute(attr) || !/^on(?!Mouse|Pointer|Focus|Blur|Key)[A-Z]/.test(attr.name.text)) continue;
    const value = attr.initializer?.expression;
    const target = value && ts.isArrowFunction(value) ? value.body : value;
    const handler = target && ts.isCallExpression(target) ? target.expression : target;
    const name = handler && (ts.isIdentifier(handler) || ts.isPropertyAccessExpression(handler)) && handler.getText();
    out.push(name && name !== attr.name.text ? `${attr.name.text} → ${name}` : attr.name.text);
  }
  return out;
}

/**
 * A block's components, semantic regions, repetitions and interactions.
 * Omit styling and icons. Follow locally named JSX where it is used.
 */
export function outlineOf(code, { lines: max = 28, name: main } = {}) {
  const source = parse(code);
  const slugOf = new Map();
  const locals = new Map();
  let entry;
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const from = node.moduleSpecifier.text;
      const named = node.importClause?.namedBindings;
      if (named && ts.isNamedImports(named)) for (const element of named.elements) slugOf.set(element.name.text, from.replace(/^@\/(?:stacks\/ui|house|chat)\//, ""));
      if (node.importClause?.name) slugOf.set(node.importClause.name.text, from.replace(/^@\/(?:stacks\/ui|house|chat)\//, ""));
    }
    if (ts.isFunctionDeclaration(node) && (main ? node.name?.text === main : node.modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword || m.kind === ts.SyntaxKind.ExportKeyword))) entry ??= node;
  }
  if (!entry?.body) return [];
  const collectLocals = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) locals.set(node.name.text, node.initializer);
    ts.forEachChild(node, collectLocals);
  };
  collectLocals(entry.body);

  const seen = new Set();
  /** The component children of a node, as `{ name, children }`. */
  function walk(node) {
    const out = [];
    const visit = (child) => {
      if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
        const tag = ts.isJsxElement(child) ? child.openingElement : child;
        const name = tag.tagName.getText(source);
        const inner = ts.isJsxElement(child) ? walk(child) : [];
        if (slugOf.get(name) === "icons") return;
        const events = actions(tag);
        const region = /^(?:aside|article|figure|svg|table|ol|footer)$/.test(name);
        if (!SKIP.test(name) && (/^[A-Z]/.test(name) || region || events.length)) {
          const label = /^[A-Z]/.test(name) || region ? name : "action";
          out.push({ name: events.length ? `${label} · ${events.join(", ")}` : label, slug: slugOf.get(name), children: inner });
        } else out.push(...inner);
        return;
      }
      if (ts.isCallExpression(child) && ts.isPropertyAccessExpression(child.expression) && child.expression.name.text === "map") {
        const inner = walk(child);
        const collection = child.expression.expression;
        if (inner.length && ts.isIdentifier(collection)) out.push({ name: `each ${collection.text}`, children: inner });
        else out.push(...inner);
        return;
      }
      if (ts.isJsxExpression(child) && child.expression && ts.isIdentifier(child.expression) && locals.has(child.expression.text) && !seen.has(child.expression.text)) {
        seen.add(child.expression.text);
        out.push(...walk(locals.get(child.expression.text)));
        return;
      }
      if (ts.isFunctionDeclaration(child) || ts.isJsxAttributes(child)) return;
      out.push(...walk(child));
    };
    ts.forEachChild(node, visit);
    return out;
  }

  const returned = [];
  const findReturn = (node) => {
    if (ts.isReturnStatement(node) && node.expression) returned.push(...walk(node.expression));
    else if (!ts.isFunctionDeclaration(node) && !ts.isArrowFunction(node) && !ts.isFunctionExpression(node)) ts.forEachChild(node, findReturn);
  };
  ts.forEachChild(entry.body, findReturn);

  const lines = [];
  const print = (items, depth) => {
    const counted = [];
    for (const item of items) {
      const last = counted.at(-1);
      if (last && last.name === item.name && last.children.length === 0 && item.children.length === 0) last.count += 1;
      else counted.push({ ...item, count: 1 });
    }
    for (const item of counted) {
      if (lines.length >= max) return;
      lines.push(`${"  ".repeat(depth)}${item.name}${item.count > 1 ? ` ×${item.count}` : ""}${item.slug && item.slug !== item.name && !item.slug.startsWith("@") && !item.slug.startsWith(".") ? `  (${item.slug})` : ""}`);
      if (depth < 4) print(item.children, depth + 1);
    }
  };
  print(returned, 0);
  return lines;
}
