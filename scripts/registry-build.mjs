#!/usr/bin/env node
/**
 * registry-build — generate the catalogue the composer reads from the source:
 * syntax only (one ts.createSourceFile per file, no type-checker), so props
 * never drift from code and the run takes well under a second.
 *
 *   bun run registry:build            # writes registry/registry.json and registry/components.md
 *   bun run registry:build -- --check # drift check: exit 1 if the generated files differ from disk
 *
 * What it reads, by layer (folder = layer):
 *   src/ui/*.tsx                  primitives   every exported component
 *   src/blocks/<block>/*.tsx      blocks       exports whose JSDoc has an @example
 *   src/archetypes/*.tsx          archetypes   exports whose JSDoc has an @example
 *   src/templates/<name>/*.tsx    templates    the route's default export
 *   src/examples/<name>/*-page.tsx  examples   the default export and its @archetype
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
const SRC = join(ROOT, "src");
const OUT_DIR = join(ROOT, "registry");
const CHECK = process.argv.includes("--check");
const TYPE_TEXT_MAX = 140;

const LAYERS = [
  { id: "primitives", dir: "ui", title: "Primitives (layer 1, fixed)", needsExample: false },
  { id: "blocks", dir: "blocks", title: "Blocks (layer 2, the main resource)", needsExample: true },
  { id: "archetypes", dir: "archetypes", title: "Archetypes (layer 3, screen skeletons)", needsExample: true },
  { id: "templates", dir: "templates", title: "Templates (layer 4, only where sameness is right)", needsExample: false, defaultOnly: true },
];

const ICONS_FILE = "src/ui/icons.tsx";
const ICONS_JOB =
  "Every icon in the app: one outline set at a 1.5 stroke. Import the glyph by name and size it with a class (`size-3.5` beside a label, `size-4` on its own). Never import an icon from anywhere else.";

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

/** Parents every block shares: named in the entry instead of repeated in each table. */
const SHARED_PARENTS = /^(?:BlockStateProps|Pick<BlockStateProps\b.*)$/;

/** The type declarations of a file, and where its imported type names come from. */
const fileTypes = new Map();
function typesOf(path) {
  if (fileTypes.has(path)) return fileTypes.get(path);
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const declarations = new Map();
  const imported = new Map();
  for (const statement of source.statements) {
    if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) declarations.set(statement.name.text, statement);
    if (ts.isImportDeclaration(statement) && statement.moduleSpecifier.text.startsWith("@/")) {
      const target = [".tsx", ".ts"].map((extension) => join(SRC, `${statement.moduleSpecifier.text.slice(2)}${extension}`)).find(existsSync);
      const bindings = statement.importClause?.namedBindings;
      if (target && bindings && ts.isNamedImports(bindings)) for (const element of bindings.elements) imported.set(element.name.text, target);
    }
  }
  const types = { source, declarations, imported };
  fileTypes.set(path, types);
  return types;
}

/**
 * `{ props, extends }` for a props type. A parent declared in this file or
 * imported from another one is folded into the table; the shared state
 * props and anything unresolvable are named under "Also takes".
 */
function resolveProps(name, path, seen = new Set()) {
  const { source, declarations, imported } = typesOf(path);
  const declaration = declarations.get(name);
  if (!declaration) {
    const origin = imported.get(name);
    if (origin && !seen.has(`${origin}#${name}`)) return resolveProps(name, origin, seen.add(`${origin}#${name}`));
    return { props: [], extends: name ? [name] : [] };
  }
  const own = [];
  const parentTexts = [];
  if (ts.isInterfaceDeclaration(declaration)) {
    own.push(...membersOf(declaration, source));
    for (const clause of declaration.heritageClauses ?? []) for (const type of clause.types) parentTexts.push(collapse(type.getText(source)));
  } else {
    const parts = ts.isIntersectionTypeNode(declaration.type) ? declaration.type.types : [declaration.type];
    for (const part of parts) {
      if (ts.isTypeLiteralNode(part)) own.push(...membersOf(part, source));
      else parentTexts.push(cap(collapse(part.getText(source)), TYPE_TEXT_MAX));
    }
  }
  const inherited = [];
  const parents = [];
  for (const parent of parentTexts) {
    if (SHARED_PARENTS.test(parent) || !/^\w+$/.test(parent)) {
      parents.push(parent);
      continue;
    }
    const resolved = resolveProps(parent, path, seen);
    inherited.push(...resolved.props);
    parents.push(...resolved.extends);
  }
  const names = new Set(own.map((prop) => prop.name));
  return { props: [...own, ...inherited.filter((prop) => !names.has(prop.name))], extends: [...new Set(parents)] };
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
    .filter((specifier) => specifier.startsWith("@/"));

  const entries = functions
    .filter((entry) => (entry.exported || exportedNames.has(entry.name)) && isComponentName(entry.name))
    .map((entry) => {
      const doc = docOf(entry.node);
      const defaults = defaultsOf(entry.fn, source);
      const resolved = resolveProps(propsTypeName(entry.fn), path);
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
  // Names re-exported from a package (`export { A as B } from "…"`): the icon set.
  const reexported = source.statements
    .filter((statement) => ts.isExportDeclaration(statement) && statement.moduleSpecifier && statement.exportClause && ts.isNamedExports(statement.exportClause))
    .flatMap((statement) => statement.exportClause.elements.map((element) => element.name.text));
  const lead = /\/\*\*([\s\S]*?)\*\//.exec(source.text)?.[1] ?? "";
  const fileDoc = collapse(lead.replace(/^\s*\* ?/gm, ""));
  return { rel, entries, imports, reexported, fileDoc };
}

/** A primitive's line in the table: the first two sentences, without where it was ported from. */
function brief(text) {
  const plain = collapse((text ?? "").replace(/\s*\((?:timbal-platform|the platform's)[^)]*\)/g, ""));
  const sentences = plain.match(/[^.]+(?:\.(?!\s|$)[^.]*)*\.?/g) ?? [];
  return cap(sentences.slice(0, 2).join("").trim(), 260);
}

function buildCatalog() {
  const layers = LAYERS.map((layer) => {
    const items = walk(join(SRC, layer.dir))
      .flatMap((path) => {
        const file = analyzeFile(path);
        if (layer.id !== "primitives") return file.entries;
        if (file.rel === ICONS_FILE) {
          // One entry for the whole set: its names are what a page needs.
          const names = [...file.reexported, ...file.entries.map((entry) => entry.name)].sort();
          return [{ name: "icons", path: file.rel, importFrom: importFromOf(file.rel), job: ICONS_JOB, names, props: [] }];
        }
        // A primitive whose description sits at the top of its file rather than on the export.
        return file.entries.map((entry, index) => (index === 0 && !entry.job ? { ...entry, job: file.fileDoc || undefined } : entry));
      })
      .filter((entry) => (layer.needsExample ? Boolean(entry.example) : true))
      .filter((entry) => (layer.defaultOnly ? entry.isDefault : true))
      .map(({ isDefault: _isDefault, archetype: _archetype, ...entry }) => entry);
    return { id: layer.id, title: layer.title, items };
  });

  const examples = walk(join(SRC, "examples"))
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
        blocks: from("@/blocks/").map((specifier) => specifier.split("/")[0]),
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
    "# Components (generated: do not edit; `bun run registry:build`)",
    "",
    "Read `INDEX.md` first: it has the decision to make before any code. `recipes.md` maps the jobs of a domain to an archetype and blocks.",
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
        const names = items.flatMap((item) => item.names ?? [item.name]);
        lines.push(`| \`${importFrom}\` | ${names.map((name) => `\`${name}\``).join(" ")} | ${cell(brief(lead.job))} |`);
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
      "Each example is one product's entry screen, built only from an archetype and blocks. They exist to show how different the same pieces can look. Do not start from one: start from the decision in `INDEX.md`. `bun run design:check` fails a page that is a near-copy of an example. They are mounted only in a showcase build (`bun run dev:fake`).",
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
  [join(OUT_DIR, "registry.json"), `${JSON.stringify(catalog, null, 2)}\n`],
  [join(OUT_DIR, "components.md"), renderMarkdown(catalog)],
];

if (CHECK) {
  const stale = outputs.filter(([path, text]) => !existsSync(path) || readFileSync(path, "utf8") !== text);
  if (stale.length > 0) {
    for (const [path] of stale) console.error(`the registry is out of date: ${posix(relative(ROOT, path))} (run \`bun run registry:build\`)`);
    process.exit(1);
  }
  console.log("registry is up to date.");
} else {
  for (const [path, text] of outputs) writeFileSync(path, text);
  const count = (id) => catalog.layers.find((layer) => layer.id === id).items.length;
  console.log(
    `registry: ${count("primitives")} primitives, ${count("blocks")} blocks, ${count("archetypes")} archetypes, ${count("templates")} templates, ${catalog.examples.length} examples.`,
  );
}
