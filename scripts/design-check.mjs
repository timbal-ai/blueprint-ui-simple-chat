#!/usr/bin/env node
/**
 * design-check — the design gate. Runs inside `bun run lint`.
 *
 *   bun run design:check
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
 *   6. Once `/` is a real screen, DESIGN.md is filled in and names the same
 *      archetype the entry page declares.
 *   7. A page reveals progressively: a header description is one line, and a
 *      page prints no paragraph of explanation.
 *   8. A page is not a near-copy of an example.
 *   9. The catalogue matches the source (`registry:build --check`).
 *  10. The platform's own lint passes (`timbal-ui-lint --strict`, the one the
 *      composer's stop hook runs), so a turn is never sent back by it.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const SRC = join(ROOT, "src");
const rel = (path) => relative(ROOT, path).split("\\").join("/");

/** Folders above layer 1: everything here is held to the token rules. */
const ABOVE_LAYER_1 = ["blocks", "archetypes", "templates", "examples", "pages", "gallery"];
/** How alike a page and an example may be (4-token shingles, Jaccard) before it counts as a copy. */
const COPY_THRESHOLD = 0.55;
/**
 * Blocks that talk to the Timbal runtime themselves, because the SDK owns
 * that conversation: the chat thread and the assistant mount the runtime's
 * provider, and the voice call opens its session through `authFetch`.
 */
const RUNTIME_BLOCKS = ["src/blocks/voice-call/", "src/blocks/chat-thread/", "src/blocks/assistant-panel/"];
/** The longest one-line header description, and the longest sentence a page may print. */
const DESCRIPTION_MAX = 90;
const PARAGRAPH_MAX = 140;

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
const importsOf = (text) => [...text.matchAll(/from\s+"(@\/[^"]+)"/g)].map((match) => match[1]);

const lineOf = (text, index) => text.slice(0, index).split("\n").length;

const failures = [];
const fail = (path, line, message) => failures.push(`${rel(path)}${line ? `:${line}` : ""}  ${message}`);

/* ── 1–3: per-file rules ─────────────────────────────────────────── */
for (const layer of ABOVE_LAYER_1) {
  for (const path of walk(join(SRC, layer))) {
    const code = stripComments(readFileSync(path, "utf8"));
    const lines = code.split("\n");
    lines.forEach((line, index) => {
      if (/<h1[\s>]/.test(line)) fail(path, index + 1, "an <h1>: the shell owns the page title; pass it with <ScreenHeader />");
      for (const [pattern, message] of TOKEN_RULES) {
        if (pattern.test(line)) fail(path, index + 1, message);
      }
    });

    // The runtime package still ships an older app kit (AppShell, Page,
    // DataTable, MetricRow, Button, Card …). Above the runtime blocks, only
    // its data side is used: `authFetch`, hooks and types.
    if (!RUNTIME_BLOCKS.some((prefix) => rel(path).startsWith(prefix))) {
      for (const match of code.matchAll(/import\s+(type\s+)?\{([^}]*)\}\s+from\s+"@timbal-ai\/timbal-react[^"]*"/g)) {
        if (match[1]) continue;
        const components = match[2]
          .split(",")
          .map((name) => name.trim())
          .filter((name) => name && !name.startsWith("type ") && !/^(?:authFetch|use[A-Z]\w*)(?:\s+as\s+\w+)?$/.test(name));
        if (components.length > 0) {
          fail(path, lineOf(code, match.index), `imports ${components.join(", ")} from @timbal-ai/timbal-react: that is the package's own kit, not this app's. Screens are built from src/archetypes, src/blocks and src/ui; chat is ChatThread or AssistantPanel`);
        }
      }
    }

    const imports = importsOf(code);
    const from = (prefix) => imports.some((specifier) => specifier.startsWith(prefix));
    if (layer === "blocks") {
      if (from("@/examples/") || from("@/gallery/")) fail(path, 0, "a block imports demo data: data comes in through props");
      const talksToRuntime = RUNTIME_BLOCKS.some((prefix) => rel(path).startsWith(prefix));
      if (!talksToRuntime && (/\b(?:authFetch|apiRequest|apiSend|useApiQuery)\b/.test(code) || /(?<![\w.])fetch\(/.test(code))) {
        fail(path, 0, "a block fetches: the page fetches (lib/api) and passes data, loading and error in");
      }
    }
    if (layer === "archetypes" && (from("@/blocks/") || from("@/examples/") || from("@/gallery/"))) {
      fail(path, 0, "an archetype has content: it is a skeleton with slots, the page fills them");
    }
    if (layer === "pages" && (from("@/examples/") || from("@/gallery/"))) {
      fail(path, 0, "a page imports an example or the gallery: build it from an archetype and blocks");
    }
    if (layer === "pages" || layer === "examples") {
      for (const match of code.matchAll(/\bdescription="([^"]*)"/g)) {
        if (match[1].length > DESCRIPTION_MAX) fail(path, lineOf(code, match.index), `a description of ${match[1].length} characters: one line of live values, ${DESCRIPTION_MAX} at most`);
      }
      for (const match of code.matchAll(/<p\b[^>]*>\s*([^<{}]+?)\s*<\/p>/g)) {
        const text = match[1].replace(/\s+/g, " ");
        if (text.length > PARAGRAPH_MAX) fail(path, lineOf(code, match.index), "a paragraph of explanation: the screen shows the object and its next action; put the rest behind a tooltip or a sheet");
      }
    }
  }
}

/* ── 4: every routed page declares its decision ──────────────────── */
const archetypes = walk(join(SRC, "archetypes")).map((path) => basename(path).replace(/\.tsx$/, ""));
const pageFiles = [...walk(join(SRC, "pages")), ...walk(join(SRC, "examples")).filter((path) => /-page\.tsx$/.test(path))].filter((path) =>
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
  } else if (!decision.imports.includes(`@/archetypes/${decision.archetype}`)) {
    fail(path, 0, `declares \`@archetype ${decision.archetype}\` but does not import it`);
  }
}

/* ── 5: the entry route ──────────────────────────────────────────── */
function entryPage() {
  const appPath = join(SRC, "App.tsx");
  const app = readFileSync(appPath, "utf8");
  const components = new Map();
  for (const match of app.matchAll(/import\s+(\w+)\s+from\s+"@\/([^"]+)"/g)) components.set(match[1], match[2]);
  for (const match of app.matchAll(/const\s+(\w+)\s*=\s*lazy\(\(\)\s*=>\s*import\("@\/([^"]+)"\)\)/g)) components.set(match[1], match[2]);
  // A route's `element={…}` up to the brace that closes it, and the page inside
  // it (through the `<Lazy page={<X />} />` wrapper when it has one).
  const elementOf = (pattern) => new RegExp(`<Route\\s+${pattern}\\s+element=\\{([\\s\\S]*?)\\}\\s*\\/>`).exec(app)?.[1];
  const pageOf = (element) => {
    const outer = /<(\w+)\b/.exec(element ?? "")?.[1];
    return outer === "Lazy" ? /page=\{<(\w+)/.exec(element)?.[1] : outer;
  };
  const index = elementOf("index");
  if (!index) return undefined;
  const redirect = /<Navigate\s+to="\/?([^"]*)"/.exec(index)?.[1];
  const component = pageOf(redirect === undefined ? index : elementOf(`path="${redirect}"`));
  const module = component ? components.get(component) : undefined;
  return module ? join(SRC, `${module}.tsx`) : undefined;
}

const entry = entryPage();
if (entry && existsSync(entry)) {
  const decision = decisions.get(entry) ?? decisionOf(entry);
  const opensOnMetrics = decision.archetype === "monitor" || decision.imports.some((specifier) => specifier.startsWith("@/blocks/charts/"));
  if (opensOnMetrics && !decision.why) {
    fail(entry, 0, "the entry route opens on metrics (the monitor archetype or charts) without a `@why`: `/` opens on the object of the first job; only a product whose first job is watching a live system opens on a monitor, and it says why");
  }
}

/* ── 6: DESIGN.md is the record of that decision ─────────────────── */
const PLACEHOLDER_PAGE = join(SRC, "pages/placeholder-page.tsx");
if (entry && existsSync(entry) && entry !== PLACEHOLDER_PAGE) {
  const designPath = join(ROOT, "DESIGN.md");
  const design = existsSync(designPath) ? readFileSync(designPath, "utf8") : "";
  const cellOf = (axis) => new RegExp(`^\\|\\s*${axis}\\s*\\|([^|]*)\\|`, "m").exec(design)?.[1].trim() ?? "";
  const filled = (value) => value !== "" && !/^_.*_$/.test(value);
  for (const axis of ["Product", "First job", "Entry"]) {
    if (!filled(cellOf(axis))) fail(designPath, 0, `the \`${axis}\` row is not filled in: write the decision before the screen (registry/INDEX.md says how)`);
  }
  const declared = (decisions.get(entry) ?? decisionOf(entry)).archetype;
  const recorded = cellOf("Entry");
  if (filled(recorded) && declared && !recorded.includes(declared)) {
    fail(designPath, 0, `\`Entry\` says "${recorded}" but ${rel(entry)} declares \`@archetype ${declared}\`: the record and the screen disagree`);
  }
}

/* ── 8: near-copies of an example ────────────────────────────────── */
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

const examplePages = pageFiles.filter((path) => rel(path).startsWith("src/examples/"));
const exampleShingles = examplePages.map((path) => [path, shingles(path)]);
for (const path of pageFiles.filter((candidate) => rel(candidate).startsWith("src/pages/"))) {
  const mine = shingles(path);
  for (const [example, theirs] of exampleShingles) {
    let shared = 0;
    for (const shingle of mine) if (theirs.has(shingle)) shared += 1;
    const similarity = shared / (mine.size + theirs.size - shared || 1);
    if (similarity >= COPY_THRESHOLD) {
      fail(path, 0, `a near-copy of ${rel(example)} (${Math.round(similarity * 100)}% alike): examples show range, they are not starting points. Start from the decision in registry/INDEX.md`);
    }
  }
}

/* ── 9: the catalogue matches the source ─────────────────────────── */
const catalog = spawnSync(process.execPath, [join(ROOT, "scripts/registry-build.mjs"), "--check"], { encoding: "utf8" });
if (catalog.status !== 0) failures.push((catalog.stderr || catalog.stdout).trim());

/* ── 10: the platform's own gate ─────────────────────────────────── */
// The composer's stop hook runs the runtime package's lint, in strict mode, on
// every UI file a turn changes. Run it here too, so nothing in this repo can
// send a turn back for a reason the composer cannot fix.
const platformLint = join(ROOT, "node_modules/@timbal-ai/timbal-react/dist/cli/timbal-ui-lint.mjs");
if (existsSync(platformLint)) {
  const files = ABOVE_LAYER_1.flatMap((layer) => walk(join(SRC, layer))).filter((path) => path.endsWith(".tsx"));
  const run = spawnSync(process.execPath, [platformLint, "--strict", "--json", ...files], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  let report;
  try {
    report = JSON.parse(run.stdout);
  } catch {
    report = undefined;
  }
  for (const file of report?.files ?? []) {
    if (file.passed) continue;
    for (const finding of file.findings ?? []) fail(file.file, finding.line, `the platform's lint (${finding.rule}): ${String(finding.message).split(". ")[0]}`);
  }
}

if (failures.length > 0) {
  console.error(`design-check: ${failures.length} problem${failures.length === 1 ? "" : "s"}\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`design-check: ${pageFiles.length} page${pageFiles.length === 1 ? "" : "s"} and ${ABOVE_LAYER_1.length} folders above layer 1 pass.`);
if (entry === PLACEHOLDER_PAGE) console.log("design-check: `/` is still the placeholder. Decide the first screen in DESIGN.md, build it in src/pages and point the index route at it.");
