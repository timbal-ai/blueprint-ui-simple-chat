#!/usr/bin/env node
/**
 * docs-check: the docs say what the code is. Runs inside `bun run lint`.
 *
 *   bun run docs:check
 *
 *   1. Every path a doc names in backticks (`src/…`, `scripts/…`, `@/…`)
 *      exists. A name with a placeholder in it (`<slug>`, `*`, `…`) is a
 *      pattern, not a path, and is left alone.
 *   2. Every rule id a doc or a check cites (`R5`, the security rules' `S2`)
 *      is a rule of AGENTS.md.
 *   3. Every slug the docs that pick pieces name (`payment-allocation`) is a
 *      house block or piece, or a base component.
 *   4. Every doc keeps to its length: a doc that grows says a rule twice.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const rel = (path) => relative(ROOT, path).split("\\").join("/");

/** The hand-written docs and the most lines each may hold. `registry/stacks.md` is written by the sync. */
const BUDGETS = {
  "AGENTS.md": 190,
  "README.md": 55,
  "registry/INDEX.md": 96,
  "registry/starts.md": 80,
  "registry/mcp.md": 60,
  "registry/compositions.md": 50,
  "registry/jobs.md": 120,
  "registry/recipes.md": 230,
  "registry/screens.md": 150,
  "registry/design.md": 130,
  "registry/composer.md": 100,
  ".claude/skills/blueprint-ui-design/SKILL.md": 70,
};
/** DESIGN.md is the product's record: its decisions grow with it, the rest does not. */
const DESIGN = { path: "DESIGN.md", budget: 60, until: /^## Decisions/m };

const failures = [];
const fail = (where, message) => failures.push(`  ${where}  ${message}`);

const lines = (text) => text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const docs = [...Object.keys(BUDGETS), DESIGN.path, "CLAUDE.md"].filter((path) => existsSync(join(ROOT, path)));

/* ── 1: the paths ─────────────────────────────────────────────────── */
const PATH = /^(?:src|scripts|registry|tests|public|\.claude|\.github)\/|^@\//;
const PATTERN = /[<>*…{}$ ]|\.\.\.|^@\/stacks\/ui$/;
const EXTENSIONS = ["", ".ts", ".tsx", ".mjs", ".css", ".md", "/index.ts", "/index.tsx"];
/** Named by the docs because they do not exist here: where other guidance would send a reader. */
const ABSENT = new Set(["src/ui", "@/ui/button", "@/components/ui"]);

function exists(name) {
  const path = name.startsWith("@/") ? `src/${name.slice(2)}` : name.replace(/\/$/, "");
  return EXTENSIONS.some((extension) => existsSync(join(ROOT, path + extension)));
}

for (const doc of docs) {
  read(doc)
    .split("\n")
    .forEach((line, index) => {
      for (const [, name] of line.matchAll(/`([^`\s]+)`/g)) {
        const bare = name.replace(/[:#].*$/, "").replace(/[.,;)]+$/, "");
        if (!PATH.test(bare) || PATTERN.test(bare) || ABSENT.has(bare)) continue;
        if (!exists(bare)) fail(`${doc}:${index + 1}`, `\`${bare}\` does not exist`);
      }
    });
}

/* ── 2: the rule ids ──────────────────────────────────────────────── */
const rules = new Set([...read("AGENTS.md").matchAll(/^- \*\*([RS]\d+) /gm)].map((match) => match[1]));
if (rules.size === 0) fail("AGENTS.md", "names no rule (`- **R1 …**`)");

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules" && entry.name !== "stacks") yield* files(path);
    } else if (/\.(?:mjs|ts|tsx|md)$/.test(entry.name)) yield path;
  }
}

const citing = [...files(join(ROOT, "scripts")), ...files(join(ROOT, "src")), ...files(join(ROOT, "registry")), ...docs.map((doc) => join(ROOT, doc))];
for (const path of new Set(citing)) {
  readFileSync(path, "utf8")
    .split("\n")
    .forEach((line, index) => {
      for (const [id] of line.matchAll(/\b[RS]\d+\b/g)) {
        if (!rules.has(id)) fail(`${rel(path)}:${index + 1}`, `cites ${id}, which AGENTS.md does not have`);
      }
    });
}

/* ── 3: the slugs ────────────────────────────────────────────────── */
const SLUGGED = ["registry/INDEX.md", "registry/starts.md", "registry/compositions.md", "registry/jobs.md", "registry/recipes.md"];
const slugs = new Set([
  ...readdirSync(join(ROOT, "src/stacks/ui")).map((file) => file.replace(/\.tsx$/, "")),
  ...[...read("src/house/catalog.ts").matchAll(/slug:\s*"([^"]+)"/g)].map((match) => match[1]),
  "kebab-case",
]);
for (const doc of SLUGGED) {
  read(doc)
    .split("\n")
    .forEach((line, index) => {
      for (const [, slug] of line.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g)) {
        if (!slugs.has(slug)) fail(`${doc}:${index + 1}`, `\`${slug}\` is no piece of the house or the base`);
      }
    });
}

/* ── 4: the lengths ───────────────────────────────────────────────── */
for (const [doc, budget] of Object.entries(BUDGETS)) {
  if (!existsSync(join(ROOT, doc))) continue;
  const count = lines(read(doc));
  if (count > budget) fail(doc, `${count} lines, over its ${budget}`);
}
if (existsSync(join(ROOT, DESIGN.path))) {
  const text = read(DESIGN.path);
  const head = text.slice(0, text.search(DESIGN.until) === -1 ? text.length : text.search(DESIGN.until));
  const count = lines(head);
  if (count > DESIGN.budget) fail(DESIGN.path, `${count} lines before its decisions, over its ${DESIGN.budget}`);
}

if (failures.length > 0) {
  console.error(`docs-check: ${failures.length} problem${failures.length === 1 ? "" : "s"}\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`docs-check: ${docs.length} docs, ${rules.size} rules, every path and every budget in order.`);
