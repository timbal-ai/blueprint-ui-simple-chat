#!/usr/bin/env node
/**
 * v4-check — the design gate for src/v4. Separate from design-check.mjs, which
 * keeps checking the v3 pages exactly as before.
 *
 *   bun run v4:check
 *
 * What it enforces:
 *   1. The shell owns the page header: no <h1> above the shell.
 *   2. Tokens only above layer 1: no hex / rgb() / hsl(), no palette classes,
 *      no `dark:` overrides, no arbitrary font size, radius or shadow outside
 *      `ui/`, `shell/` and `styles/`.
 *   3. Layers stay layered: a block takes its data through props (no fetch, no
 *      demo data from examples or the gallery); an archetype has no content
 *      (no block imports); a product page never imports an example.
 *   4. Every routed page declares the decision it was built from, as JSDoc
 *      tags on its default export: `@job` (the user's first job, a verb) and
 *      `@archetype <name>` (a file in `archetypes/`, which the page must
 *      import; or `none` with a `@why`).
 *   5. The default shortcut is rejected: the entry route may not open on the
 *      monitor archetype or on charts without a `@why`.
 *   6. A page is not a near-copy of an example.
 *   7. The catalogue matches the source (`v4:catalog --check`).
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const V4 = join(ROOT, "src/v4");
const rel = (path) => relative(ROOT, path).split("\\").join("/");

/** Folders above layer 1: everything here is held to the token rules. */
const ABOVE_LAYER_1 = ["blocks", "archetypes", "templates", "examples", "pages", "gallery"];
/** How alike a page and an example may be (4-token shingles, Jaccard) before it counts as a copy. */
const COPY_THRESHOLD = 0.55;
/**
 * Blocks that talk to the Timbal runtime themselves, because the SDK owns
 * that conversation: the voice call opens its session through `authFetch`.
 */
const RUNTIME_BLOCKS = ["src/v4/blocks/voice-call/"];

const PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|decoration|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d{2,3})?(?![\w-])/;
const TOKEN_RULES = [
  [/(?<![\w&/#-])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/, "a hex colour: use a token from styles/theme.css"],
  [/\b(?:rgba?|hsla?|oklch|oklab)\(/, "a literal colour function: use a token from styles/theme.css"],
  [PALETTE, "a palette class: use the semantic tokens (text-ink, bg-card, border-hairline …)"],
  [/(?<![\w-])dark:/, "a `dark:` override: the .dark class flips the tokens"],
  [/\btext-\[\d/, "an arbitrary font size: use text-xs, text-sm or text-2xl"],
  [/\b(?:rounded(?:-[a-z]{1,2})?|shadow|leading|tracking)-\[/, "an arbitrary radius, shadow or type value: use the scale"],
];

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.tsx?$/.test(name)) out.push(path);
  }
  return out;
}

const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/.*$/gm, "$1");
const importsOf = (text) => [...text.matchAll(/from\s+"(@\/v4\/[^"]+)"/g)].map((match) => match[1]);

const failures = [];
const fail = (path, line, message) => failures.push(`${rel(path)}${line ? `:${line}` : ""}  ${message}`);

/* ── 1–3: per-file rules ─────────────────────────────────────────── */
for (const layer of ABOVE_LAYER_1) {
  for (const path of walk(join(V4, layer))) {
    const code = stripComments(readFileSync(path, "utf8"));
    const lines = code.split("\n");
    lines.forEach((line, index) => {
      if (/<h1[\s>]/.test(line)) fail(path, index + 1, "an <h1>: the shell owns the page title; pass it with <PageHeader />");
      for (const [pattern, message] of TOKEN_RULES) {
        if (pattern.test(line)) fail(path, index + 1, message);
      }
    });

    const imports = importsOf(code);
    const from = (prefix) => imports.some((specifier) => specifier.startsWith(prefix));
    if (layer === "blocks") {
      if (from("@/v4/examples/") || from("@/v4/gallery/")) fail(path, 0, "a block imports demo data: data comes in through props");
      const talksToRuntime = RUNTIME_BLOCKS.some((prefix) => rel(path).startsWith(prefix));
      if (!talksToRuntime && (/\b(?:authFetch|apiRequest|apiSend|useApiQuery)\b/.test(code) || /(?<![\w.])fetch\(/.test(code))) {
        fail(path, 0, "a block fetches: the page fetches (lib/api) and passes data, loading and error in");
      }
    }
    if (layer === "archetypes" && (from("@/v4/blocks/") || from("@/v4/examples/") || from("@/v4/gallery/"))) {
      fail(path, 0, "an archetype has content: it is a skeleton with slots, the page fills them");
    }
    if (layer === "pages" && (from("@/v4/examples/") || from("@/v4/gallery/"))) {
      fail(path, 0, "a page imports an example or the gallery: build it from an archetype and blocks");
    }
  }
}

/* ── 4: every routed page declares its decision ──────────────────── */
const archetypes = walk(join(V4, "archetypes")).map((path) => basename(path).replace(/\.tsx$/, ""));
const pageFiles = [...walk(join(V4, "pages")), ...walk(join(V4, "examples")).filter((path) => /-page\.tsx$/.test(path))].filter((path) =>
  /export default function/.test(readFileSync(path, "utf8")),
);

function decisionOf(path) {
  const text = readFileSync(path, "utf8");
  const doc = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export default function/.exec(text)?.[1] ?? "";
  const tag = (name) => new RegExp(`@${name}\\s+([^\\n]+(?:\\n\\s*\\*\\s+(?!@)[^\\n]+)*)`).exec(doc)?.[1].replace(/\s*\n\s*\*\s*/g, " ").trim();
  return { job: tag("job"), archetype: tag("archetype"), why: tag("why"), imports: importsOf(text) };
}

const decisions = new Map(pageFiles.map((path) => [path, decisionOf(path)]));
for (const [path, decision] of decisions) {
  if (!decision.job) fail(path, 0, "no `@job` on the page's default export: say the user's first job on this screen, as a verb");
  if (!decision.archetype) {
    fail(path, 0, `no \`@archetype\` on the page's default export: one of ${archetypes.join(", ")} (or \`none\` with a \`@why\`)`);
  } else if (decision.archetype === "none") {
    if (!decision.why) fail(path, 0, "`@archetype none` needs a `@why`: what this screen is that no archetype covers");
  } else if (!archetypes.includes(decision.archetype)) {
    fail(path, 0, `\`@archetype ${decision.archetype}\` is not an archetype: one of ${archetypes.join(", ")}`);
  } else if (!decision.imports.includes(`@/v4/archetypes/${decision.archetype}`)) {
    fail(path, 0, `declares \`@archetype ${decision.archetype}\` but does not import it`);
  }
}

/* ── 5: the entry route ──────────────────────────────────────────── */
function entryPage() {
  const appPath = join(V4, "App.tsx");
  const app = readFileSync(appPath, "utf8");
  const components = new Map();
  for (const match of app.matchAll(/import\s+(\w+)\s+from\s+"@\/v4\/([^"]+)"/g)) components.set(match[1], match[2]);
  for (const match of app.matchAll(/const\s+(\w+)\s*=\s*lazy\(\(\)\s*=>\s*import\("@\/v4\/([^"]+)"\)\)/g)) components.set(match[1], match[2]);
  const elementOf = (route) => /<(\w+)\b/.exec(/element=\{([\s\S]*?)\}\s*\/>/.exec(route)?.[1] ?? "")?.[1];
  const index = /<Route\s+index\s[\s\S]*?\/>/.exec(app)?.[0];
  if (!index) return undefined;
  let component = elementOf(index);
  const redirect = /<Navigate\s+to="\/?([^"]*)"/.exec(index)?.[1];
  if (redirect !== undefined) {
    const target = new RegExp(`<Route\\s+path="${redirect}"[\\s\\S]*?\\/>`).exec(app)?.[0];
    component = target ? elementOf(target) : undefined;
    if (component === "Lazy") component = /page=\{<(\w+)/.exec(target)?.[1];
  }
  const module = component ? components.get(component) : undefined;
  return module ? join(V4, `${module}.tsx`) : undefined;
}

const entry = entryPage();
if (entry && existsSync(entry)) {
  const decision = decisions.get(entry) ?? decisionOf(entry);
  const opensOnMetrics = decision.archetype === "monitor" || decision.imports.some((specifier) => specifier.startsWith("@/v4/blocks/charts/"));
  if (opensOnMetrics && !decision.why) {
    fail(entry, 0, "the entry route opens on metrics (the monitor archetype or charts) without a `@why`: `/` opens on the object of the first job; only a product whose first job is watching a live system opens on a monitor, and it says why");
  }
}

/* ── 6: near-copies of an example ────────────────────────────────── */
function shingles(path) {
  const tokens = stripComments(readFileSync(path, "utf8"))
    .replace(/import[\s\S]*?from\s+"[^"]+";/g, "")
    .replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, "S")
    .replace(/\b\d+(?:\.\d+)?\b/g, "N")
    .match(/[A-Za-z_$][\w$]*|[^\s\w]/g) ?? [];
  const set = new Set();
  for (let index = 0; index + 4 <= tokens.length; index += 1) set.add(tokens.slice(index, index + 4).join(" "));
  return set;
}

const examplePages = pageFiles.filter((path) => rel(path).startsWith("src/v4/examples/"));
const exampleShingles = examplePages.map((path) => [path, shingles(path)]);
for (const path of pageFiles.filter((candidate) => rel(candidate).startsWith("src/v4/pages/"))) {
  const mine = shingles(path);
  for (const [example, theirs] of exampleShingles) {
    let shared = 0;
    for (const shingle of mine) if (theirs.has(shingle)) shared += 1;
    const similarity = shared / (mine.size + theirs.size - shared || 1);
    if (similarity >= COPY_THRESHOLD) {
      fail(path, 0, `a near-copy of ${rel(example)} (${Math.round(similarity * 100)}% alike): examples show range, they are not starting points. Start from the decision in catalog/GUIDE.md`);
    }
  }
}

/* ── 7: the catalogue matches the source ─────────────────────────── */
const catalog = spawnSync(process.execPath, [join(ROOT, "scripts/v4-catalog-build.mjs"), "--check"], { encoding: "utf8" });
if (catalog.status !== 0) failures.push((catalog.stderr || catalog.stdout).trim());

if (failures.length > 0) {
  console.error(`v4-check: ${failures.length} problem${failures.length === 1 ? "" : "s"}\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`v4-check: ${pageFiles.length} page${pageFiles.length === 1 ? "" : "s"} and ${ABOVE_LAYER_1.length} folders above layer 1 pass.`);
