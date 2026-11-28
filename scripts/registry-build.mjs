#!/usr/bin/env node
/**
 * v4-catalog-build — generate the v4 catalogue from source, the way
 * registry-build.mjs generates the v3 registry: syntax only (one
 * ts.createSourceFile per file, no type-checker), so props never drift from
 * code and the run takes well under a second.
 *
 *   bun run v4:catalog            # writes src/v4/catalog/catalog.json and CATALOG.md
 *   bun run v4:catalog -- --check # drift check: exit 1 if the generated files differ from disk
 *
 * What it reads, by layer (folder = layer):
 *   src/v4/ui/*.tsx                 primitives   every exported component
 *   src/v4/blocks/<block>/*.tsx     blocks       exports whose JSDoc has an @example
 *   src/v4/archetypes/*.tsx         archetypes   exports whose JSDoc has an @example
 *   src/v4/templates/<name>/*.tsx   templates    exports whose JSDoc has an @example
 *   src/v4/examples/<name>/*-page.tsx  examples  the default export and its @archetype
 *
 * An entry's text comes from the JSDoc on the export:
 *   first paragraph   the job it does
 *   @avoid            when NOT to use it, and what to use instead
 *   @example          a minimal usage
 * Its props come from the `<Name>Props` interface in the same file (member
 * name, type text, JSDoc, default from the destructuring pattern).
 */
import ts from "typescript";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const V4 = join(ROOT, "src/v4");
const OUT_DIR = join(V4, "catalog");
const CHECK = process.argv.includes("--check");
const TYPE_TEXT_MAX = 140;

const LAYERS = [
  { id: "primitives", dir: "ui", title: "Primitives (layer 1, fixed)", needsExample: false },
  { id: "blocks", dir: "blocks", title: "Blocks (layer 2, the main resource)", needsExample: true },
  { id: "archetypes", dir: "archetypes", title: "Archetypes (layer 3, screen skeletons)", needsExample: true },
  { id: "templates", dir: "templates", title: "Templates (layer 4, only where sameness is right)", needsExample: true },
];

const posix = (path) => path.split("\\").join("/");
const collapse = (text) => text.replace(/\s+/g, " ").trim();
const cap = (text, max) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);
const importFromOf = (rel) => `@/${rel.replace(/^src\//, "").replace(/\.tsx?$/, "")}`;
const isComponentName = (name) => /^[A-Z][A-Za-z0-9]*$/.test(name) && /[a-z]/.test(name);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.tsx$/.test(name)) out.push(path);
  }
  return out;
}

/** The JSDoc attached to a node: `{ text, tags: { avoid, example, archetype, why } }`. */
function docOf(node) {
  const docs = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc);
  const doc = docs[docs.length - 1];
  if (!doc) return { text: "", tags: {} };
  const tags = {};
  for (const tag of doc.tags ?? []) {
    const body = ts.getTextOfJSDocComment(tag.comment) ?? "";
    tags[tag.tagName.text] = tag.tagName.text === "example" ? body.replace(/^\n+|\s+$/g, "") : collapse(body);
  }
  return { text: collapse(ts.getTextOfJSDocComment(doc.comment) ?? ""), tags };
}

/** Defaults written in the component's destructured first parameter. */
function defaultsOf(fn, source) {
  const defaults = {};
  const pattern = fn?.parameters?.[0]?.name;
  if (!pattern || !ts.isObjectBindingPattern(pattern)) return defaults;
  for (const element of pattern.elements) {
    if (!element.initializer) continue;
    const name = (element.propertyName ?? element.name).getText(source);
    defaults[name] = cap(collapse(element.initializer.getText(source)), 60);
  }
  return defaults;
}

function propsTypeName(fn) {
  const type = fn?.parameters?.[0]?.type;
  if (!type) return undefined;
  if (ts.isTypeReferenceNode(type) && ts.isIdentifier(type.typeName)) return type.typeName.text;
  return undefined;
}

function membersOf(node, source) {
  return node.members.filter(ts.isPropertySignature).map((member) => ({
    name: member.name.getText(source).replace(/^["']|["']$/g, ""),
    type: cap(collapse(member.type?.getText(source) ?? "unknown"), TYPE_TEXT_MAX),
    optional: Boolean(member.questionToken),
    doc: docOf(member).text || undefined,
  }));
}

/** `{ props, extends }` for a props type declared in the same file. */
function resolveProps(name, declarations, source) {
  const declaration = declarations.get(name);
  if (!declaration) return { props: [], extends: name ? [name] : [] };
  if (ts.isInterfaceDeclaration(declaration)) {
    const parents = (declaration.heritageClauses ?? []).flatMap((clause) =>
      clause.types.map((type) => collapse(type.getText(source))),
    );
    return { props: membersOf(declaration, source), extends: parents };
  }
  const parts = ts.isIntersectionTypeNode(declaration.type) ? declaration.type.types : [declaration.type];
  const props = [];
  const parents = [];
  for (const part of parts) {
    if (ts.isTypeLiteralNode(part)) props.push(...membersOf(part, source));
    else parents.push(cap(collapse(part.getText(source)), TYPE_TEXT_MAX));
  }
  return { props, extends: parents };
}

function analyzeFile(path) {
  const rel = posix(relative(ROOT, path));
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const declarations = new Map();
  const exportedNames = new Set();
  const functions = [];

  for (const statement of source.statements) {
    if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) {
      declarations.set(statement.name.text, statement);
    }
    const exported = statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword);
    const isDefault = statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword);
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      functions.push({ name: statement.name.text, fn: statement, node: statement, exported, isDefault });
    }
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        const init = declaration.initializer;
        if (ts.isIdentifier(declaration.name) && init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
          functions.push({ name: declaration.name.text, fn: init, node: statement, exported, isDefault: false });
        }
      }
    }
    // `export { A, B }` at the end of a primitive file.
    if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
      for (const element of statement.exportClause.elements) exportedNames.add(element.name.text);
    }
  }

  const imports = source.statements
    .filter(ts.isImportDeclaration)
    .map((statement) => statement.moduleSpecifier.text)
    .filter((specifier) => specifier.startsWith("@/v4/"));

  const entries = functions
    .filter((entry) => (entry.exported || exportedNames.has(entry.name)) && isComponentName(entry.name))
    .map((entry) => {
      const doc = docOf(entry.node);
      const defaults = defaultsOf(entry.fn, source);
      const resolved = resolveProps(propsTypeName(entry.fn), declarations, source);
      return {
        name: entry.name,
        isDefault: Boolean(entry.isDefault),
        path: rel,
        importFrom: importFromOf(rel),
        job: doc.text || undefined,
        avoid: doc.tags.avoid || undefined,
        example: doc.tags.example || undefined,
        archetype: doc.tags.archetype || undefined,
        props: resolved.props.map((prop) => ({ ...prop, default: defaults[prop.name] })),
        extends: resolved.extends.length > 0 ? resolved.extends : undefined,
      };
    });
  return { rel, entries, imports };
}

function buildCatalog() {
  const layers = LAYERS.map((layer) => {
    const items = walk(join(V4, layer.dir))
      .flatMap((path) => analyzeFile(path).entries)
      .filter((entry) => (layer.needsExample ? Boolean(entry.example) : true))
      .map(({ isDefault: _isDefault, archetype: _archetype, ...entry }) => entry);
    return { id: layer.id, title: layer.title, items };
  });

  const examples = walk(join(V4, "examples"))
    .filter((path) => /-page\.tsx$/.test(path))
    .map((path) => {
      const file = analyzeFile(path);
      const page = file.entries.find((entry) => entry.isDefault);
      const from = (prefix) =>
        [...new Set(file.imports.filter((specifier) => specifier.startsWith(prefix)))].map((specifier) =>
          specifier.slice(prefix.length),
        );
      return {
        name: page?.name ?? file.rel,
        path: file.rel,
        about: page?.job,
        archetype: page?.archetype,
        blocks: from("@/v4/blocks/").map((specifier) => specifier.split("/")[0]),
      };
    })
    .map((example) => ({ ...example, blocks: [...new Set(example.blocks)].filter((block) => !/^(state|block-states)$/.test(block)) }));

  return { version: 1, layers, examples };
}

const cell = (text) => String(text ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const codeCell = (text) => (text ? `\`${cell(text).replace(/`/g, "'")}\`` : "");

function renderEntry(entry, lines) {
  lines.push(`### ${entry.name}`, "", `\`${entry.importFrom}\``, "");
  if (entry.job) lines.push(entry.job, "");
  if (entry.avoid) lines.push(`**Not for:** ${entry.avoid}`, "");
  if (entry.extends) lines.push(`Also takes: ${entry.extends.map((name) => `\`${name}\``).join(", ")}`, "");
  if (entry.props.length > 0) {
    lines.push("| prop | type | default | what it is |", "|---|---|---|---|");
    for (const prop of entry.props) {
      lines.push(`| ${prop.name}${prop.optional ? "?" : ""} | ${codeCell(prop.type)} | ${codeCell(prop.default)} | ${cell(prop.doc)} |`);
    }
    lines.push("");
  }
  if (entry.example) lines.push("```tsx", entry.example, "```", "");
}

function renderMarkdown(catalog) {
  const lines = [
    "# v4 catalogue (generated: do not edit; `bun run v4:catalog`)",
    "",
    "Read `GUIDE.md` first: it has the decision to make before any code. `RECIPES.md` maps the jobs of a domain to an archetype and blocks.",
    "",
    "Every entry says the job it does, when not to use it, its props and a minimal usage. Props are read from the source, so they are always current.",
    "",
  ];
  for (const layer of catalog.layers) {
    if (layer.items.length === 0) continue;
    lines.push(`## ${layer.title}`, "");
    if (layer.id === "primitives") {
      lines.push("The look lives here and nowhere else. Use these as they are: never restyle one, never set a colour, radius, shadow, font size or icon style above this layer.", "");
      const byFile = new Map();
      for (const item of layer.items) byFile.set(item.importFrom, [...(byFile.get(item.importFrom) ?? []), item]);
      lines.push("| import | exports | what it is |", "|---|---|---|");
      for (const [importFrom, items] of byFile) {
        const lead = items.find((item) => item.job) ?? items[0];
        lines.push(`| \`${importFrom}\` | ${items.map((item) => `\`${item.name}\``).join(" ")} | ${cell(lead.job)} |`);
      }
      lines.push("");
      continue;
    }
    for (const item of layer.items) renderEntry(item, lines);
  }
  if (catalog.examples.length > 0) {
    lines.push(
      "## Examples (illustrations of range, not things to copy)",
      "",
      "Each example is one product's entry screen, built only from an archetype and blocks. They exist to show how different the same pieces can look. Do not start from one: start from the decision in `GUIDE.md`. `bun run v4:check` fails a page that is a near-copy of an example.",
      "",
      "| example | archetype | blocks | what it shows |",
      "|---|---|---|---|",
    );
    for (const example of catalog.examples) {
      lines.push(
        `| \`${example.path}\` | ${example.archetype ?? ""} | ${example.blocks.join(", ")} | ${cell(example.about)} |`,
      );
    }
    lines.push("");
  }
  return `${lines.join("\n").trimEnd()}\n`;
}

const catalog = buildCatalog();
const outputs = [
  [join(OUT_DIR, "catalog.json"), `${JSON.stringify(catalog, null, 2)}\n`],
  [join(OUT_DIR, "CATALOG.md"), renderMarkdown(catalog)],
];

if (CHECK) {
  const stale = outputs.filter(([path, text]) => !existsSync(path) || readFileSync(path, "utf8") !== text);
  if (stale.length > 0) {
    for (const [path] of stale) console.error(`v4 catalogue is out of date: ${posix(relative(ROOT, path))} (run \`bun run v4:catalog\`)`);
    process.exit(1);
  }
  console.log("v4 catalogue is up to date.");
} else {
  for (const [path, text] of outputs) writeFileSync(path, text);
  const count = (id) => catalog.layers.find((layer) => layer.id === id).items.length;
  console.log(
    `v4 catalogue: ${count("primitives")} primitives, ${count("blocks")} blocks, ${count("archetypes")} archetypes, ${count("templates")} templates, ${catalog.examples.length} examples.`,
  );
}
