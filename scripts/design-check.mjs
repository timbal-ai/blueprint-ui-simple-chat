#!/usr/bin/env node
/**
 * design-check: the design gate. Runs inside `bun run lint`.
 *
 *   bun run design:check
 *
 * The house is what every screen is built from, over a small open-source base
 * (AGENTS.md). Every message names the rule it enforces (`R5` is AGENTS.md's
 * rule R5; `bun run docs:check` keeps the two in step). What this enforces,
 * outside the vendored `src/stacks`:
 *   1. The shell owns the page header: no <h1> on a page, and no second
 *      shell (`page-header`, `sidebar-*`, …) anywhere.
 *   2. Tokens only in markup: no hex / rgb() / hsl(), no palette classes, no
 *      `dark:`, no arbitrary font size, radius or shadow, no tinted status
 *      ground. Literal colours live in `src/styles` alone.
 *   3. No native pickers: a select, a date, a checkbox or a radio is the
 *      house's control or the base's. No frame of the app's own moves sideways
 *      (`overflow-x-auto` and kin): only the house's `SideScroll` may (R13).
 *   4. Icons come from `@/house/icons` alone, and there is no sparkle or magic
 *      wand anywhere. UI is never taken from the runtime package, except by
 *      `src/chat`, the copilot and the app's root.
 *   5. The layers import downwards only (the table below, R14); a screen
 *      never imports a sample, nor the gallery.
 *   6. The house, the shell and the chat speak through `src/house/locale`: no
 *      word on screen written in their code.
 *   7. Every routed page says its job: `@job` on its default export; `/` does
 *      not open on a wall of figures without a `@why`; DESIGN.md is filled.
 *      Beside it, advisory: `@see` and `@act`, repeated body structures, at
 *      most one primary button and one badge size.
 *   8. A page reveals progressively: its header description is a live value,
 *      never a sentence, and it prints no paragraph of explanation.
 *   9. A page uses the piece the catalogue has for its job: a message kept with
 *      its line breaks is `CustomerNote`, `Discussion` or `ConversationViewer` (a
 *      failure); a hand-made table, clock, confirm or number format is a
 *      warning that names the piece.
 *      A record's own page (its header has `back`) is `RecordPage`: never a
 *      grid of panels, its state unfilled (`StateMark`), a filled badge only
 *      for an exception; a page's own type is on the scale (R9).
 *  10. The base components match their snapshot (`stacks:sync --check`).
 *  11. Check the runtime package's lint (`timbal-ui-lint --strict`) here;
 *      do not rely on a platform stop hook.
 *  12. A note, never a failure: how much of the base and of the house the
 *      product's screens use, and which page is built from generic controls.
 *  15. What a screen asks of the person who opens it (`checks/screen-load.mjs`):
 *      no list of records drawn by hand, no filter beside a table's bar, one
 *      state and at most two acts in a cell, no line of four facts, no entry
 *      of stacked boxes, no palette of states that are all the same yellow.
 *  13. Security, the S-rules: no HTML or code from data, the session only to
 *      this origin's /api/, no key in the code, links and storage through the
 *      house's helpers, the thread's registry closed, message events checked.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { drawerProblems } from "./checks/drawer.mjs";
import { loadProblems, toneProblems } from "./checks/screen-load.mjs";
import { lookProblems } from "./checks/look.mjs";
import { cardInPanel, ownCards } from "./checks/own-cards.mjs";
import { rowProblems } from "./checks/page-rows.mjs";
import { frameWidth, widthProblems } from "./checks/page-width.mjs";
import { contentPieces, startProblems } from "./checks/start-screen.mjs";
import { closest, COPIED, examplePrints, productPrint } from "./catalogue/variety.mjs";
import { BASICS, designRows, pageUsage, productRoutes, repeatedStructures, showsPiece } from "./checks/product-pages.mjs";
import { houseCatalog, isBlock } from "./catalogue/rows.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const SRC = join(ROOT, "src");
const rel = (path) => relative(ROOT, path).split("\\").join("/");

/** Every folder of the app's own code: all of it is held to rules 1–4. */
const OWN = ["app", "chat", "domain", "gallery", "house", "lib", "pages", "shell"];
/** How alike a page and an example may be (4-token shingles, Jaccard) before it counts as a copy. */
const COPY_THRESHOLD = 0.55;
const PARAGRAPH_MAX = 140;
/** A second shell: the app already has one. */
const STACKS_SHELL = /^@\/stacks\/ui\/(page-header|sidebar-nav|sidebar-[\w-]+|bottom-tab-bar|app-switcher)$/;
/** Tiles of figures: fine beside what they measure, not as what `/` opens on. */
const STAT_TILES = /^@\/(?:stacks\/ui\/(?:stat-card|kpi-card|stat-row|metric-strip|stats-band)|house\/figures\/metric-strip)$/;

const PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|decoration|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d{2,3})?(?![\w-])/;
const TOKEN_RULES = [
  [/(?<![\w&/#-]|\baccent:\s")#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/, "a hex colour: use a token (text-ink, bg-card, border-hairline …); a product's one colour is `look.accent` in src/app/config.ts (R9)"],
  [/\b(?:rgba?|hsla?|oklch|oklab)\(/, "a literal colour function: use a token (text-ink, bg-card, border-hairline …) (R9)"],
  [PALETTE, "a palette class: use the semantic tokens (text-ink, bg-card, border-hairline …) (R9)"],
  [/(?<![\w-])dark:(?=[\w[-])/, "a `dark:` override: the .dark class flips the tokens (R9)"],
  [/\bbg-tone-(?:bg|tint)\b/, "a tinted ground: the surface stays neutral and a state is a StatusBadge (@/house/state/status-badge) (R9)"],
  [/\b[a-z][a-z-]*-\(--sys-/, "a step of the palette: name a role (bg-fill, border-hairline …), the theme picks the step (R9)"],
  [/\btext-\[\d/, "an arbitrary font size: use text-xs, text-sm or text-2xl (R9)"],
  [/\b(?:rounded(?:-[a-z]{1,2})?|shadow|leading|tracking)-\[/, "an arbitrary radius, shadow or type value: a component brings its own; your own markup uses the scale (R9)"],
  [/<select[\s>]/, "a native <select>: use Select from @/house/controls/select or Combobox from @/stacks/ui/combobox (R11)"],
  [/<input\b[^>]*\btype="(?:date|time|datetime-local|month|week|checkbox|radio|color|range)"/, "a native picker: use DatePicker or Slider from @/house/controls, or Checkbox, RadioGroup or Switch from @/stacks/ui (R11)"],
];
/** R13. A frame of the app's own that can move sideways: only the house's `SideScroll` may. */
const SIDEWAYS = /\boverflow-(?:x-)?(?:auto|scroll)\b|\boverflowX\s*:\s*["'`]?(?:auto|scroll)\b|\boverflow\s*:\s*["'`](?:auto|scroll)\b/;
const SIDEWAYS_FRAME = "house/layout/side-scroll.tsx";
/** The house's one large title, which the shell's frame and a record's page both draw: the page's `<h1>`. */
const TITLE_PIECE = "house/layout/page-title.tsx";

/**
 * R14. Who may import what, by the folder a file is in (the first that
 * matches). `deny` is a list of import prefixes; `only` narrows a prefix to
 * the modules listed after it.
 */
const LAYERS = [
  { folder: "house/agent", deny: ["@/shell/", "@/domain/", "@/pages/", "@/gallery/"], only: { "@/app/": ["config", "states", "brand"] } },
  { folder: "house", deny: ["@/chat/", "@/shell/", "@/domain/", "@/pages/", "@/gallery/"], only: { "@/app/": ["config", "states", "brand"] } },
  { folder: "chat", deny: ["@/house/agent/", "@/shell/", "@/domain/", "@/pages/", "@/gallery/"], only: { "@/app/": ["config", "states", "brand"] } },
  { folder: "shell", deny: ["@/domain/", "@/pages/", "@/gallery/"] },
  { folder: "lib", deny: ["@/app/", "@/chat/", "@/domain/", "@/gallery/", "@/house/", "@/pages/", "@/shell/"] },
  { folder: "app", deny: ["@/chat/", "@/pages/", "@/gallery/"], only: { "@/shell/": ["nav-model"] } },
  { folder: "domain", deny: ["@/chat/", "@/shell/", "@/pages/", "@/gallery/"] },
  {
    folder: "pages",
    deny: ["@/gallery/", "@/stacks/samples/"],
    only: { "@/shell/": ["page-body", "screen-header"], "@/chat/": [], "@/house/agent/": ["copilot-state", "start-page", "start-brief", "start-day", "start-turn", "agent-call"] },
  },
  { folder: "gallery", deny: [] },
];

/** The files that hold the words, or names that are not words on screen (the glyphs' titles, the catalogue's rows). */
const SPEAKS = /^house\/(?:locale\/|catalog\.ts$|icons\.tsx$)/;
/** The words on screen the house, the shell and the chat may not write: JSX text, a sentence in a string, and these props as literals. */
const SPOKEN_PROPS = /\b(?:aria-label|label|title|placeholder|description|content|confirmLabel|pendingLabel|successLabel|errorLabel|emptyText|tooltip)="([^"]*[A-Za-z]{2}[^"]*)"/g;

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
const importsOf = (text) => [...text.matchAll(/(?:from\s+|import(?:\(\s*|\s+))["'](@\/[^"']+|(?:\.\.\/)+stacks\/[^"']+)["']/g)]
  .map((match) => match[1].replace(/^(?:\.\.\/)+/, "@/"));
const lineOf = (text, index) => text.slice(0, index).split("\n").length;
const folderOf = (path) => rel(path).replace(/^src\//, "");

const failures = [];
const warnings = [];
const fail = (path, line, message) => failures.push(`${rel(path)}${line ? `:${line}` : ""}  ${message}`);
const warn = (path, line, message) => warnings.push(`${rel(path)}${line ? `:${line}` : ""}  ${message}`);

/** Icon packages that only the base components may import. */
const FOREIGN_ICONS = /from\s+"(lucide-react|meya-icons)(?:\/[^"]*)?"/;
/** The glyph this app does not have, under any of its names. */
const SPARKLE = /\b(?:Icon)?(?:Wand)?Sparkles?\d*(?:Outline\d+)?\b|\bWand(?:Sparkles?)?\b|✨/;

const own = OWN.flatMap((folder) => walk(join(SRC, folder)));
const app = join(SRC, "App.tsx");
const main = join(SRC, "main.tsx");

/* ── 1–6: per-file rules ─────────────────────────────────────────── */
for (const path of [...own, app, main]) {
  const code = stripComments(readFileSync(path, "utf8"));
  const where = folderOf(path);
  const isPage = where.startsWith("pages/");

  code.split("\n").forEach((line, index) => {
    if ((isPage || where.startsWith("gallery/") || (where.startsWith("house/") && where !== TITLE_PIECE)) && /<h1[\s>]/.test(line)) fail(path, index + 1, "an <h1>: the shell owns the page title; pass it with <ScreenHeader /> (R5)");
    for (const [pattern, message] of TOKEN_RULES) if (pattern.test(line)) fail(path, index + 1, message);
    if (where !== SIDEWAYS_FRAME && SIDEWAYS.test(line)) {
      fail(
        path,
        index + 1,
        "a frame of your own that can move sideways (overflow-auto, overflow-x-auto, an inline overflowX): the page never moves sideways and draws no horizontal bar. Fit the content first (Truncated, a column `priority` on TablePanel, a row that wraps); what is wide by nature (a month on days) goes in SideScroll (@/house/layout/side-scroll), the one sideways frame, with the fade at its edge. A vertical scroller is overflow-y-auto (R13)",
      );
    }
  });

  const foreignIcons = FOREIGN_ICONS.exec(code);
  if (foreignIcons) fail(path, lineOf(code, foreignIcons.index), `imports icons from ${foreignIcons[1]}: icons come from @/house/icons and nowhere else (R10)`);
  const sparkle = SPARKLE.exec(code);
  if (sparkle) fail(path, lineOf(code, sparkle.index), `a sparkle (${sparkle[0]}): this app has none. The assistant is named by its label; where a mark is needed it is MessageSquare (R10)`);

  // The runtime package also ships a kit of its own (AppShell, Page, DataTable, Button …): only the chat, the copilot and the root take components from it.
  if (!where.startsWith("chat/") && !where.startsWith("house/agent/") && path !== app) {
    for (const match of code.matchAll(/import\s+(type\s+)?\{([^}]*)\}\s+from\s+"@timbal-ai\/timbal-react[^"]*"/g)) {
      if (match[1]) continue;
      const components = match[2]
        .split(",")
        .map((name) => name.trim())
        .filter((name) => name && !name.startsWith("type ") && !/^(?:authFetch|use[A-Z]\w*)(?:\s+as\s+\w+)?$/.test(name));
      if (components.length > 0) fail(path, lineOf(code, match.index), `imports ${components.join(", ")} from @timbal-ai/timbal-react: that is the package's own kit. Screens are built from @/stacks/ui and the house (R3)`);
    }
  }

  const layer = LAYERS.find((entry) => where.startsWith(`${entry.folder}/`));
  for (const specifier of importsOf(code)) {
    if (STACKS_SHELL.test(specifier) && !where.startsWith("gallery/")) fail(path, 0, `imports ${specifier}: the shell is the house's. The title comes from the nav row; pass the rest with <ScreenHeader /> (R5)`);
    if (/^@\/(?:ui|blocks|archetypes|templates|examples)\//.test(specifier) || specifier === "@/config") fail(path, 0, `imports ${specifier}: that does not exist in this project. The house is @/house/<job>/<piece> (src/house/catalog.ts) (R3)`);
    if (/^@\/stacks\/samples\//.test(specifier) && !where.startsWith("gallery/")) {
      fail(path, 0, "imports a component's sample: import the component and pass the page's own data (R3)");
    }
    // App.tsx mounts the gallery and main.tsx installs its stand-in answers, both behind the showcase flag.
    if (specifier.startsWith("@/gallery/") && !where.startsWith("gallery/") && path !== app && path !== main) fail(path, 0, "imports the gallery: it is the showcase, mounted only in a showcase build (R14)");
    if (!layer) continue;
    const denied = layer.deny.find((prefix) => specifier.startsWith(prefix));
    if (denied) fail(path, 0, `imports ${specifier}: ${layer.folder} does not import ${denied.slice(0, -1)} (R14)`);
    for (const [prefix, allowed] of Object.entries(layer.only ?? {})) {
      if (specifier.startsWith(prefix) && !allowed.includes(specifier.slice(prefix.length))) fail(path, 0, `imports ${specifier}: from ${prefix.slice(0, -1)}, ${allowed.length ? `${layer.folder} takes only ${allowed.join(", ")}` : "a page takes nothing; the start's question box is `StartPage`'s `ask`, and the pill asks everywhere else"} (R14)`);
    }
  }

  // A form's labels are the controls' own, so they are one size and the boxes meet; a dialog scrolls by itself.
  if (/^pages\//.test(where) && path.endsWith(".tsx")) {
    const CONTROL = "(?:Input|Textarea|Select|DatePicker|DateRangePicker|Combobox|TimeInput|NumberInput|CurrencyInput|AmountInput|CountrySelect|SegmentedControl|Slider|FileUpload|ToggleGroup|MultiLine)";
    const own = /<label\b/.exec(code) ?? new RegExp(`<(span|p|div|h[2-6])\\b[^>]*\\bclassName="[^"]*\\btext-(?:xs|body|sm)\\b[^"]*"[^>]*>[^<>{}]{2,48}</\\1>\\s*<${CONTROL}\\b`).exec(code);
    if (own) fail(path, lineOf(code, own.index), "a field's label written by hand: pass `label` to the control, or wrap one that has none in `Field`; side by side they go in `FieldRow` (@/house/controls/field, R11)");
    for (const window of code.matchAll(/<(Dialog|SideSheet)\b[\s\S]*?<\/\1>/g)) {
      const scroller = /\boverflow-(?:y-)?(?:auto|scroll)\b|\bmax-h-/.exec(window[0]);
      if (scroller) fail(path, lineOf(code, window.index + scroller.index), `a scroller inside \`${window[1]}\`: it scrolls by itself, with room for a field's edge; one of your own cuts it (R11)`);
      const fields = [...window[0].matchAll(new RegExp(`<${CONTROL}\\b`, "g"))].length;
      if (window[1] === "Dialog" && fields > 5) fail(path, lineOf(code, window.index), `${fields} fields in a \`Dialog\`: an editor is a page with its own route; a dialog asks up to five things (R7)`);
    }
    const mixed = /<div\b[^>]*\bclassName="[^"]*\b(?:grid-cols-[2-4]|flex)\b[^"]*"[^>]*>\s*<(?:Input|Select|DatePicker|Combobox|NumberInput|TimeInput|CurrencyInput)\b[^>]*\blabel=/.exec(code);
    if (mixed) fail(path, lineOf(code, mixed.index), "fields side by side in a grid of your own: `FieldRow` keeps their labels on one line and their boxes on the next (@/house/controls/field, R8)");
  }

  // A map is always a real map: the figure brings the streets, a page never draws a city.
  if (/^(?:pages|domain)\//.test(where)) {
    const drawn = /\bRouteMapGeography\b|\bgeography=\{|\b(?:roads|rivers|land|parks|buildings)\s*:\s*\[\s*[[{]/.exec(code);
    const library = /from\s+"((?:react-)?(?:maplibre|leaflet|mapbox|google-map|@react-google-maps|ol\b|pigeon-maps|react-simple-maps|@vis\.gl)[^"]*)"/.exec(code);
    if (library) fail(path, lineOf(code, library.index), `imports ${library[1]}: the house has the map, real and in both themes: \`RouteMap\` or \`OperationsMap\` (R11)`);
    const sketch = /<(?:svg|canvas|img|div)\b[^>]*(?:aria-label|alt|data-slot|className)=["{`]+[^"`}]*\b(?:map|mapa|callejero|street-?map)\b/i.exec(code);
    if (sketch) fail(path, lineOf(code, sketch.index), "a map drawn on the page: a map is a real map, always: `RouteMap` or `OperationsMap` (R11)");
    if (/house\/figures\/dotted-map/.test(code) && !/house\/agent\/start-page/.test(code) && /\b(?:vehicle|driver|address|truck|fleet|veh[ií]culo|conductor|direcci[oó]n|cami[oó]n|flota)/i.test(code)) fail(path, 0, "`DottedMap` locating things: it only adds up regions; a place is found on a real map: `RouteMap` or `OperationsMap` (R11)");
    if (drawn && /route-map|operations-map/.test(code)) fail(path, lineOf(code, drawn.index), "ground drawn by hand under a map: leave `geography` out and the map brings the real streets; a route's path comes from the API, or `bun run map:path` in a stand-in (registry/design.md)");
  }

  // 6: the house, the shell and the chat say nothing in their code: every word is in the language layer.
  if (/^(?:house|shell|chat)\//.test(where) && !SPEAKS.test(where)) {
    const said = (match, text) => fail(path, lineOf(code, match.index), `"${text.trim().slice(0, 40)}" is written in the code: words on screen come from \`words\` (@/house/locale, en.ts and es.ts) (R15)`);
    if (path.endsWith(".tsx")) {
      for (const match of code.matchAll(/(?<![=-])>\s*([A-Za-z][^<>{}]*[A-Za-z.!?])\s*</g)) if (!/[=;()|]|&&/.test(match[1])) said(match, match[1]);
      for (const match of code.matchAll(SPOKEN_PROPS)) said(match, match[1]);
    }
    for (const match of code.matchAll(/"([A-Z][a-z]+ [a-z]+[^"\n]*)"|`([^`\n]*\b[A-Z][a-z]+ [a-z]+[^`\n]*)`/g)) said(match, match[1] ?? match[2]);
  }
}

// A product with a map has the street map on.
if (/\bmap:\s*null\b/.test(stripComments(readFileSync(join(SRC, "app/config.ts"), "utf8")))
  && walk(join(SRC, "pages")).some((path) => /house\/figures\/(?:route|operations)-map/.test(readFileSync(path, "utf8")))) {
  fail(join(SRC, "app/config.ts"), 0, "`map: null` in a product with a map: its streets would be missing. Point `map.tiles` at a server it can reach (R11)");
}

/* ── 7: every routed page says its job ───────────────────────────── */
// Keep checking every authored page. Only mounted modules count towards the product and its usage.
const mounted = productRoutes(readFileSync(app, "utf8")).map(({ route, module }) => ({ route, path: join(SRC, `${module}.tsx`) }));
const screens = new Map();
for (const { route, path } of mounted) {
  if (!existsSync(path)) fail(app, 0, `\`${route}\` names a missing page: ${rel(path)} (R4)`);
  else if (!screens.has(path)) screens.set(path, pageUsage(SRC, path));
}
const pageFiles = [...walk(join(SRC, "pages")), ...walk(join(SRC, "examples"))].filter((path) => /-page\.tsx$/.test(path) && /export default function/.test(readFileSync(path, "utf8")));

function decisionOf(path) {
  const text = readFileSync(path, "utf8");
  const doc = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export default function/.exec(text)?.[1] ?? "";
  const tag = (name) => new RegExp(`@${name}\\s+([^\\n]+(?:\\n\\s*\\*\\s+(?!@)[^\\n]+)*)`).exec(doc)?.[1].replace(/\s*\n\s*\*\s*/g, " ").trim();
  return { job: tag("job"), why: tag("why"), see: tag("see"), act: tag("act"), placeholder: /@placeholder\b/.test(doc), imports: importsOf(text) };
}

const decisions = new Map(pageFiles.map((path) => [path, decisionOf(path)]));
for (const [path, decision] of decisions) {
  if (decision.placeholder) warn(path, 0, "blueprint placeholder: choose the opening, the scene and the cards of the first screen (registry/starts.md) and write them in DESIGN.md (R1)");
  if (!decision.job) fail(path, 0, "no `@job` on the page's default export: say what the person does on this screen, as a verb with its object (R1)");
  else if (!decision.see || !decision.act) warn(path, 0, `no ${[!decision.see && "`@see`", !decision.act && "`@act`"].filter(Boolean).join(" or ")} under \`@job\`: answer the questions (registry/design.md §1): where the eye lands first, and the one primary action (R1)`);
}

// Advisory: what the questions ask, where the code can say it. A warning, never a failure: a false positive would stop a page that is right.
for (const path of decisions.keys()) {
  if (!rel(path).startsWith("src/pages/")) continue;
  const code = stripComments(readFileSync(path, "utf8"));
  const primaries = [...code.matchAll(/<Button\b[^>]*\bvariant="primary"/g)];
  if (primaries.length > 1) warn(path, lineOf(code, primaries[1].index), `${primaries.length} primary buttons: one view has one primary action, the rest secondary or in a menu (registry/design.md §1)`);
  const sizes = new Set([...code.matchAll(/<Badge\b[^>]*\bsize="(\w+)"/g)].map((match) => match[1]));
  if (sizes.size > 1) warn(path, 0, `badges in ${sizes.size} sizes (${[...sizes].join(", ")}): one badge size on a screen (registry/design.md §1)`);
}

function entryPage() {
  const root = readFileSync(app, "utf8");
  const components = new Map();
  for (const match of root.matchAll(/import\s+(\w+)\s+from\s+"@\/([^"]+)"/g)) components.set(match[1], match[2]);
  for (const match of root.matchAll(/const\s+(\w+)\s*=\s*lazy\(\(\)\s*=>\s*import\("@\/([^"]+)"\)\)/g)) components.set(match[1], match[2]);
  const elementOf = (pattern) => new RegExp(`<Route\\s+${pattern}\\s+element=\\{([\\s\\S]*?)\\}\\s*\\/>`).exec(root)?.[1];
  const index = elementOf("index");
  if (!index) return undefined;
  const redirect = /<Navigate\s+to="\/?([^"]*)"/.exec(index)?.[1];
  const component = /<(\w+)\b/.exec((redirect === undefined ? index : elementOf(`path="${redirect}"`)) ?? "")?.[1];
  const module = component ? components.get(component) : undefined;
  return module ? join(SRC, `${module}.tsx`) : undefined;
}

const entry = mounted.find(({ route }) => route === "/")?.path ?? entryPage();
if (entry && existsSync(entry)) {
  const decision = decisions.get(entry) ?? decisionOf(entry);
  if (decision.imports.some((specifier) => STAT_TILES.test(specifier)) && !decision.why) {
    fail(entry, 0, "the entry imports figures without a `@why`: which decision changes when a value crosses what threshold or comparison? (R1)");
  }
}

const designPath = join(ROOT, "DESIGN.md");
const design = existsSync(designPath) ? readFileSync(designPath, "utf8") : "";
const declared = designRows(design);
const placeholder = decisions.get(entry)?.placeholder && declared.get("/")?.object === "empty";
// A citation is an inspectable reference, not an import, a quota or proof
// of good design. Validate names only when the author claims an adaptation.
const houseRows = (await houseCatalog()).rows;
const blockSlugs = new Set(houseRows.filter(isBlock).map(({ slug }) => slug));
const houseSlugs = new Set(houseRows.map(({ slug }) => slug));
for (const [route, { pieces }] of declared) {
  for (const [, slug] of pieces.matchAll(/\bblock:([\w-]+)/g)) {
    if (!blockSlugs.has(slug)) fail(designPath, 0, `${route} cites unknown block:${slug}. Use an active block ID from the registry (R3).`);
  }
}
const arrival = screens.get(entry);
if (!placeholder && arrival) {
  const parts = [entry, ...[...arrival.files].filter((file) => file !== entry)].map((path) => ({ path, text: stripComments(readFileSync(path, "utf8")) }));
  // The reason for an entry with no `StartPage` is in its comment, so the page itself goes as it is.
  parts[0].text = readFileSync(entry, "utf8");
  for (const { path, line, message, warn: soft } of [...startProblems(parts), ...rowProblems(parts)]) (soft ? warn : fail)(path, line, message);
}
// A table's role comes from the page using it, including tables in page-local files.
// A part shared with a primary list must still meet that list's rules.
const primaryTables = new Map();
for (const { route, path } of mounted) {
  const screen = screens.get(path);
  if (!screen) continue;
  const object = declared.get(route)?.object.toLowerCase();
  const otherContent = [...screen.rendered].some((name) => name !== "tablepanel");
  const primary = !object || /^(?:list|table-?panel)$/.test(object) || (object !== "record" && !otherContent);
  for (const file of screen.files) primaryTables.set(file, primary || primaryTables.get(file) === true);
}
// The look and the opening are this product's: neither the kit's own colour nor an example again.
const configPath = join(SRC, "app/config.ts");
const navPath = join(SRC, "app/nav.ts");
if (!placeholder && existsSync(configPath)) {
  for (const { where, message, warn: soft } of lookProblems(readFileSync(configPath, "utf8"), existsSync(navPath) ? readFileSync(navPath, "utf8") : "")) (soft ? warn : fail)(where === "nav" ? navPath : configPath, 0, message);
  // The shell already has the copilot's row: with the assistant's name, its key and what it is doing.
  const places = existsSync(navPath) ? stripComments(readFileSync(navPath, "utf8")) : "";
  for (const [, path] of readFileSync(app, "utf8").matchAll(/<Route\s+path="([^"]+)"\s+element=\{<CopilotRoute\b/g)) {
    const row = new RegExp(`\\bto:\\s*"/${path}"`).exec(places);
    if (row) fail(navPath, lineOf(places, row.index), `a row for the copilot (/${path}): the shell already has its own, with ⌘J, so this one says it twice. Take it out of the nav; the address stays (R4)`);
  }
  const own = productPrint(ROOT);
  // The page alone: a colour both happen to have is no copy.
  const near = own && closest(own, examplePrints(ROOT), { look: false });
  if (near?.score >= COPIED) fail(entry, 0, `this start is ${near.name} with other words (${near.same.join(", ")}): an example lends one idea, not its page. \`bun run design:direction "<product>"\` gives this product its own order to choose from (registry/starts.md, R1)`);
}
for (const axis of ["Product", "First job", "Entry", "Look"]) {
  const value = new RegExp(`^\\|\\s*${axis}\\s*\\|([^|]*)\\|`, "m").exec(design)?.[1].trim() ?? "";
  if (!value || (!placeholder && /^_.*_$/.test(value))) fail(designPath, 0, `the \`${axis}\` row is not filled in: write the decision before the screen (R1)`);
}

/* ── 8, 9: a page shows the object, with the catalogue's pieces ──── */
const MISSED = [
  [/<table[\s>]/, "a table of its own: TablePanel (@/house/list/table-panel) draws the list, its bar and its pager (R3)"],
  [/\bnew Intl\.|\.toLocale(?:String|DateString|TimeString)\(|\.toFixed\(/, "a number or a date formatted by hand: @/house/format says it in the project's locale (R15)"],
  [/\bsetInterval\(/, "a clock of its own: useNow or Elapsed (@/house/live) (R3)"],
  [/\b(?:window\.)?confirm\(/, "the browser's confirm: ConfirmDialog (R12)"],
  [/\bisLoading\s*\?/, "loading said by hand: PageState (@/house/layout/page-state) draws loading, error and empty (R6)"],
];
const HEADLESS = new Set("cover-grid resource-timeline".split(" "));
for (const path of walk(join(SRC, "pages"))) {
  const code = stripComments(readFileSync(path, "utf8"));
  for (const match of code.matchAll(/<ScreenHeader\b[^>]*\bdescription="([^"]*)"/g)) {
    if (/\d/.test(match[1]) && match[1].split(/\s+/).length <= 6) continue;
    fail(path, lineOf(code, match.index), "a header description written as a sentence: the header has none, or one live value (a count, a date) computed on the page (R5)");
  }
  for (const match of code.matchAll(/<p\b[^>]*>\s*([^<{}]+?)\s*<\/p>/g)) {
    if (match[1].replace(/\s+/g, " ").length > PARAGRAPH_MAX) fail(path, lineOf(code, match.index), "a paragraph of explanation: the screen shows the object and its next action; put the rest behind a tooltip or a sheet (R7)");
  }
  const kept = /whitespace-pre-(?:wrap|line)/.exec(code);
  if (kept && !importsOf(code).some((specifier) => /^@\/house\/(?:record\/(?:customer-note|discussion)|conversation\/(?:message|conversation-viewer))$/.test(specifier))) {
    fail(path, lineOf(code, kept.index), "a message kept with its line breaks, drawn by hand: CustomerNote, Discussion or ConversationViewer is that piece (R3)");
  }
  for (const [pattern, message] of MISSED) {
    const found = pattern.exec(code);
    if (found) warn(path, lineOf(code, found.index), message);
  }
  const pieces = new Set(importsOf(code).map((specifier) => /\/([\w-]+)$/.exec(specifier)?.[1] ?? ""));
  const headed = ["week-calendar", "month-calendar"].filter((slug) => pieces.has(slug));
  const bar = /<CalendarBar\b/.exec(code);
  if (bar && headed.length) {
    const message = `\`CalendarBar\` with ${headed.join(" and ")}, which has Today, the arrows and the period of its own: two headers on one calendar. CalendarBar goes over one with none (${[...HEADLESS].join(", ")}) (R11)`;
    if ([...HEADLESS].some((slug) => pieces.has(slug))) warn(path, lineOf(code, bar.index), message);
    else fail(path, lineOf(code, bar.index), message);
  }
}

/* ── point 1: the screen's list hangs on the page, and nothing is said twice ── */
/** The text of the `{…}` that opens at `start`, braces balanced. */
function braced(code, start) {
  let depth = 0;
  for (let index = start; index < code.length; index += 1) {
    if (code[index] === "{") depth += 1;
    else if (code[index] === "}" && --depth === 0) return code.slice(start + 1, index);
  }
  return code.slice(start + 1);
}
/** The opening tag that starts at `start` (`<TablePanel … />`), up to its first `>` outside braces. */
function tagAt(code, start) {
  let depth = 0;
  for (let index = start; index < code.length; index += 1) {
    if (code[index] === "{") depth += 1;
    else if (code[index] === "}") depth -= 1;
    else if (code[index] === ">" && depth === 0) return code.slice(start, index + 1);
  }
  return code.slice(start);
}
/** A tag with what its props hold taken out: a `title` inside a column's cell is not the table's own. */
function ownProps(tag) {
  let depth = 0;
  return [...tag].filter((char) => {
    if (char === "}") depth -= 1;
    const own = depth === 0;
    if (char === "{") depth += 1;
    return own;
  }).join("");
}
/** Whether a `<Name` is still open at `index` (opened and not yet closed before it). */
const openAt = (code, index, name) => {
  const before = code.slice(0, index);
  return (before.match(new RegExp(`<${name}\\b`, "g")) ?? []).length > (before.match(new RegExp(`</${name}>`, "g")) ?? []).length;
};
const sameWords = (a, b) => {
  const plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/e?s$/, "");
  return plain(a) !== "" && plain(a) === plain(b);
};
// Each page's rail label: its route in App.tsx, then the row with that path in src/app/nav.ts.
const railLabels = (() => {
  const nav = readFileSync(join(SRC, "app", "nav.ts"), "utf8");
  const labels = new Map([...nav.matchAll(/to:\s*"([^"]+)",\s*label:\s*"([^"]+)"/g)].map((match) => [match[1], match[2]]));
  const byFile = new Map();
  for (const { route, path } of mounted) if (labels.has(route)) byFile.set(path, labels.get(route));
  return byFile;
})();

const kitCards = ownCards([...walk(join(SRC, "house")), ...walk(join(SRC, "stacks", "ui"))].filter((path) => path.endsWith(".tsx")));
for (const path of walk(join(SRC, "pages"))) {
  const code = stripComments(readFileSync(path, "utf8"));
  const header = /<ScreenHeader\b/.exec(code);
  const headerTag = header ? tagAt(code, header.index) : "";
  const record = /\bback=/.test(headerTag);
  const pageTitle = /\btitle="([^"]+)"/.exec(headerTag)?.[1];
  const railLabel = railLabels.get(path);

  // A secondary table may follow a comparison or another working region even outside a Row.
  const first = /<TablePanel\b/.exec(code);
  const primaryList = first && !record && !openAt(code, first.index, "Cell") && primaryTables.get(path) !== false;
  if (primaryList) {
    const tag = tagAt(code, first.index);
    if (/\btitle=/.test(ownProps(tag))) fail(path, lineOf(code, first.index), "the screen's list has a `title`: the header already names it. A `title` is for a secondary list (R7, registry/screens.md §2)");
  }
  const framed = cardInPanel(code, kitCards);
  if (framed) fail(path, lineOf(code, framed.index), `\`${framed.name}\` inside a \`${framed.frame}\`: it is a card by itself, so it draws a second box, narrower than the first. ${framed.frame === "Panel" ? `Take the panel away and give the piece its \`title\` and \`className="max-w-none!"\`` : "Use its `plain` form, or a piece with no card of its own"} (R8)`);

  // A region's title that says the page's own name again (on a record's page, its parent's name too).
  const backLabel = /\bback=\{\{[^}]*\blabel:\s*"([^"]+)"/.exec(headerTag)?.[1];
  for (const match of code.matchAll(/<(Panel|TablePanel|RecordSection|SectionHeading)\b/g)) {
    const title = /\btitle="([^"]+)"/.exec(tagAt(code, match.index))?.[1];
    const same = title && [pageTitle, railLabel, backLabel].find((name) => name && sameWords(title, name));
    if (same) fail(path, lineOf(code, match.index), `a ${match[1]} titled "${title}", ${same === backLabel ? "the name of the place the record belongs to" : "the page's own name"} ("${same}"): the header already says it. Name the region by what it holds that the page's name does not, or leave the title out (R7)`);
  }

  // A count of the list said beside the pager, which already says it.
  const lists = new Set();
  for (const match of code.matchAll(/<TablePanel\b/g)) {
    const rows = /\brows=\{\s*([\w.?]+)\s*\}/.exec(tagAt(code, match.index))?.[1];
    if (rows) lists.add(rows.replace(/\?$/, ""));
  }
  if (primaryList) for (const match of code.matchAll(/<PageState\b[^>]*?\bquery=\{\s*(\w+)\s*\}/g)) lists.add(`${match[1]}.data`);
  const counts = (text) => [...lists].some((list) => new RegExp(`\\b${list.replace(/\./g, "\\??\\.")}\\??\\.length\\b`).test(text));
  const said = [];
  const description = /\bdescription=\{/.exec(headerTag);
  if (description) said.push(["the header's description", braced(headerTag, description.index + "description=".length)]);
  for (const match of code.matchAll(/<TablePanel\b/g)) {
    const tag = tagAt(code, match.index);
    const aside = /\baside=\{/.exec(tag);
    if (aside) said.push(["the list's `aside`", braced(tag, aside.index + "aside=".length)]);
  }
  for (const [where, text] of said) {
    if (counts(text)) fail(path, lineOf(code, header?.index ?? 0), `${where} counts the list's rows: the count lives in the pager alone. A header value is something the pager does not say ("3 overdue") (R5, R7)`);
  }
}

/* ── R2: check the record against the route, then flag repeated structures for human review ── */
// Backwards-compatible shorthand, not a closed list. Product-specific objects cite actual JSX.
const OBJECTS = {
  list: ["table-panel", "data-table", "grouped-list", "contact-record", "deals-closing-soon", "accounts-table", "members-table", "orders-workspace", "invoices-workspace", "filterable-table"],
  board: ["kanban-board", "pipeline-board", "deal-pipeline-board", "project-hub"],
  calendar: ["week-calendar", "month-calendar", "day-agenda", "shift-schedule", "calendar-bar", "cover-grid"],
  timeline: ["resource-timeline", "gantt-chart", "gantt-row"],
  queue: ["decision-queue", "blocked-work", "waiting-queue", "approvals-inbox", "access-requests"],
  inbox: ["support-inbox", "notifications-inbox", "approvals-inbox", "list-detail", "card-list-detail", "decision-queue"],
  record: ["record-page", "record-fields", "record-detail", "document-list", "activity-timeline", "pay-statement", "checklist"],
  report: ["report-view"],
  form: ["settings-row", "input", "select", "switch", "form-field", "form-wizard", "pick-or-create", "record-fields"],
  map: ["route-map", "operations-map", "dotted-map", "address-map", "seat-map", "floor-plan", "warehouse-map"],
  conversation: ["copilot-route", "chat-thread-view", "prompt-box", "conversation-viewer", "call-transcript", "discussion", "support-inbox"],
  empty: ["empty-state"],
};
for (const { route, path } of mounted) {
  const screen = screens.get(path);
  // The blank page of a project nobody has asked for anything yet draws no piece.
  if (!screen || (placeholder && path === entry)) continue;
  const row = declared.get(route);
  const object = row?.object.toLowerCase();
  if (!object || /^(?:—|-|_.*_)$/.test(object)) {
    fail(designPath, 0, `\`${route}\` names no main object: add its row to DESIGN.md's Screens table with what the person works on (R2)`);
  } else if (Object.hasOwn(OBJECTS, object)) {
    const pieces = new Set([...screen.imports].map((specifier) => specifier.split("/").at(-1)));
    if (!OBJECTS[object].some((piece) => pieces.has(piece))) {
      fail(path, 0, `DESIGN.md says \`${route}\` is a ${object}, but its code draws none (${OBJECTS[object].join(", ")}). Correct the row or name the actual domain object and its rendered piece (R2)`);
    }
  } else if (!showsPiece(screen, row)) {
    fail(designPath, 0, `\`${route}\`: for "${row.object}", name a rendered component (local JSX name or component slug) in Main object or Pieces, not just a reference, a frame or a basic control such as Input or Select (R2)`);
  }
}
const unblocked = [];
// R3: a screen starts from a block. Forms, records, a plain register, settings and the conversation have contracts of their own.
if (!placeholder) for (const { route, path } of mounted) {
  const row = declared.get(route);
  // The start is composed from an example, not from one block (registry/starts.md).
  if (path === entry && screens.get(path)?.rendered.has("startpage")) continue;
  const own = /(?::\w+|\/(?:new|edit|nuev[oa]|editar)|^\/chat|^\/settings)/.test(route) || screens.get(path)?.rendered.has("recordpage") || (route !== "/" && screens.get(path)?.rendered.has("tablepanel"));
  if (!row || own || /\bblock:[\w-]+/.test(row.pieces)) continue;
  const closest = /\bno block:\s*`?([\w-]+)`?\s*,\s*\S/.exec(row.pieces)?.[1];
  if (closest) unblocked.push(route);
  if (!closest) fail(designPath, 0, `\`${route}\` starts from no block. Mount the closest one as the page and cite it (\`block:slug\`), or write \`no block: <closest slug>, <what it lacks>\` in Pieces (R3)`);
  else if (!houseSlugs.has(closest)) fail(designPath, 0, `\`${route}\`: the house has no \`${closest}\`. Name the closest block or piece you looked at (R3)`);
}
// One screen in three may have no block that decides the same thing. More is a product drawn from scratch with an excuse a line.
const spare = Math.max(1, Math.floor(mounted.length / 3));
if (unblocked.length > spare) fail(designPath, 0, `${unblocked.length} screens say \`no block\` (${unblocked.join(", ")}): at most ${spare} here. Mount the closest block as the page and leave out what does not apply (R3)`);
// R8: columns measured on the page are the kit's, or their tops and edges drift apart.
for (const path of walk(join(SRC, "pages"))) {
  const code = stripComments(readFileSync(path, "utf8"));
  const loose = /@\w+\/page:(?:grid-cols-|flex-row|basis-|w-\d)/.exec(code);
  if (loose) fail(path, lineOf(code, loose.index), `${loose[0]}…: columns of the page's own. Working columns are \`Workspace\`, cards are \`Row\` and \`Cell\` (R8)`);
}
for (const [shape, routes] of repeatedStructures(mounted, screens)) {
  warn(designPath, 0, `repeated body in ${routes.join(", ")}: ${shape.slice(0, 160)}. Swap test: hide labels. If the decisions differ, change the evidence, its order or the next action; keep shared structure for the same work (registry/design.md §1, R2)`);
}

/* ── R1, R7, R8, R9: a record's own page is the record page, and says its state quietly ── */
// A record's own page is the page whose header has `back` (R5). It is read with the files beside it that it imports.
const RECORD_PAGE = "@/house/record/record-page";
/** The type a page's own markup may take (R9); the house's table keeps `text-table` for itself. */
const TYPE_SCALE = "text-xs, text-body, text-sm, text-heading, text-title, text-figure, text-2xl, text-display (the page's title is `PageTitle`'s, never written by a page)";
const OFF_SCALE = /\btext-(?:base|lg|xl|3xl|[4-9]xl)\b|\btext-\(length:/;
const besideOf = (path, code) =>
  [...code.matchAll(/from\s+"\.\/([\w./-]+)"/g)]
    .map((match) => [".tsx", ".ts"].map((extension) => join(path, "..", match[1] + extension)).find((candidate) => existsSync(candidate)))
    .filter(Boolean)
    .map((candidate) => stripComments(readFileSync(candidate, "utf8")));
for (const path of walk(join(SRC, "pages"))) {
  const code = stripComments(readFileSync(path, "utf8"));
  code.split("\n").forEach((line, index) => {
    const off = OFF_SCALE.exec(line);
    if (off) fail(path, index + 1, `\`${off[0]}\`, a type size outside the scale: a page's own markup takes ${TYPE_SCALE}, each for one job (R9, registry/design.md §3)`);
  });
  const header = /<ScreenHeader\b/.exec(code);
  if (!header || !/\bback=/.test(tagAt(code, header.index))) continue;
  const page = [code, ...besideOf(path, code)].join("\n");
  // A form or one block to decide on has Back too: its frame draws the title. Facts and sections are a record's.
  const task = /<PageBody\b[^>]*\bwidth="(?:form|reading|column)"/.test(page) && !/<(?:Facts|FactsGroup|RecordSection|RecordRows)\b/.test(page);
  if (!task && (!importsOf(page).includes(RECORD_PAGE) || !/<RecordPage\b/.test(page))) {
    fail(path, lineOf(code, header.index), "a record's own page (its header has `back`) not built on `RecordPage` (@/house/record/record-page; a form or a single decision is a `PageBody` with `width` `form` or `reading` instead): the title large, a few sections each titled outside its card, the history last; `figures` and `aside` when the record needs them (R1, registry/screens.md §3)");
  }
  const panels = (page.match(/<Panel\b/g) ?? []).length;
  if (panels > 3 || (panels >= 2 && /<Row\b/.test(page))) {
    fail(path, lineOf(code, header.index), `a record's page laid out as a grid of ${panels} cards: a record is one column of sections (\`RecordSection\`) and, when it has many facts, a side column of them (\`aside\`), never a \`Row\` of \`Panel\`s (R8, registry/screens.md §3)`);
  }
  const record = /<RecordPage\b/.exec(page);
  const stateProp = record && /\bstate=\{\s*<(\w+)/.exec(tagAt(page, record.index));
  if (stateProp && stateProp[1] !== "StateMark") fail(path, lineOf(code, header.index), `the record's own state drawn as \`${stateProp[1]}\`: on its page a record says its state once, unfilled, with \`StateMark\` (@/house/state/state-mark) (R9, registry/design.md §3)`);
  const badges = [...page.matchAll(/<StatusBadge\b/g)];
  if (badges.length > 2) fail(path, lineOf(code, header.index), `${badges.length} filled state badges on a record's page: the record's state is \`StateMark\`; a filled \`StatusBadge\` marks only an exception (a lapsed paper), at most two kinds of it (R9, registry/design.md §3)`);
  for (const badge of badges) {
    const before = page.slice(Math.max(0, badge.index - 240), badge.index);
    const mapped = before.lastIndexOf(".map(");
    if (mapped !== -1 && !/\?|&&|\bif\s*\(|\breturn\b/.test(before.slice(mapped))) {
      fail(path, lineOf(code, header.index), "a filled state badge on every row of a record's list: the normal state says nothing; mark only the row that is the exception (R9, registry/design.md §1)");
      break;
    }
  }
}

// A page that copies an example of the showcase skipped the decision.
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

const exampleShingles = walk(join(SRC, "examples")).map((path) => [path, shingles(path)]);
for (const path of pageFiles.filter((candidate) => rel(candidate).startsWith("src/pages/"))) {
  const mine = shingles(path);
  for (const [example, theirs] of exampleShingles) {
    let shared = 0;
    for (const shingle of mine) if (theirs.has(shingle)) shared += 1;
    const similarity = shared / (mine.size + theirs.size - shared || 1);
    if (similarity >= COPY_THRESHOLD) fail(path, 0, `a near-copy of ${rel(example)} (${Math.round(similarity * 100)}% alike): examples show range, they are not starting points. Start from the decision in registry/INDEX.md (R2)`);
  }
}

/* ── S1–S9: security (AGENTS.md, Security) ───────────────────────── */
const RAW_HTML = /\bdangerouslySetInnerHTML\b|\.(?:inner|outer)HTML\s*=|\binsertAdjacentHTML\(|\bdocument\.write(?:ln)?\(|(?<![\w.])eval\(|\bnew Function\(|\bsrcDoc\b|<iframe\b/g;
const NETWORK = /(?<![\w.])fetch\(|\bwindow\.fetch\b|\bnew XMLHttpRequest\b|\bnew EventSource\(|\bnavigator\.sendBeacon\(/;
const CLIENT_CALL = /\b(useApiQuery|apiSend|apiRequest|apiFetch)\s*(?:<(?:[^<>]|<[^<>]*>)*>)?\s*\(\s*([^,)]*)/g;
// A path written out, or one the scope narrows (`scoped("/api/…")`, `scope.scoped(…)`, `@/house/scope`): still written out inside.
const API_PATH = /^(?:null\b|["'`]\/api[/"'`?]|(?:\w+\.)?scoped\(\s*["'`]\/api[/"'`?])|\?\s*(?:(?:\w+\.)?scoped\(\s*)?["'`]\/api[/"'`?]/;
/** The runtime's own renderers: HTML in a same-origin frame, Markdown that turns a fence into one, and a registry with them in it. */
const RUNTIME_RENDERERS = /^(?:HtmlArtifactView|UiArtifactView|defaultArtifactRenderers|ArtifactRegistryProvider|MarkdownText|TimbalChat)$/;
const KEY_NAME = /\bVITE_\w*(?:KEY|SECRET|TOKEN|PASSWORD|PRIVATE|CREDENTIAL)\w*/;
const KEY_SHAPED =
  /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{10,}|\buis_live_[A-Za-z0-9]{8,}|\bgh[pousr]_[A-Za-z0-9]{30,}|\bxox[abpr]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----|\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/;
/** Storage of the device's own preferences (the theme, the rail) under the runtime's `timbal:` keys. */
const DEVICE_KEYS = new Set(["lib/storage.ts", "lib/theme.ts", "shell/rail.tsx"]);

/** The end of the block that opens at the first `{` from `from`: enough to read an effect's body. */
function blockAfter(code, from) {
  const open = code.indexOf("{", from);
  if (open < 0) return "";
  let depth = 0;
  for (let index = open; index < code.length; index += 1) {
    if (code[index] === "{") depth += 1;
    else if (code[index] === "}" && --depth === 0) return code.slice(open, index + 1);
  }
  return code.slice(open);
}

const samples = walk(join(SRC, "stacks/samples"));
for (const path of [...own, app, main, ...samples]) {
  const code = stripComments(readFileSync(path, "utf8"));
  const where = folderOf(path);
  const at = (match) => lineOf(code, match.index);

  for (const raw of code.matchAll(RAW_HTML)) fail(path, at(raw), `\`${raw[0].trim()}\`: never render HTML or run code you did not write; a model's or a tool's output is drawn by the thread's renderers (S2)`);
  const keyName = KEY_NAME.exec(code);
  if (keyName) fail(path, at(keyName), `${keyName[0]}: every VITE_ value is public in the bundle. A credential lives in the API (S3)`);
  const keyShaped = KEY_SHAPED.exec(code);
  if (keyShaped) fail(path, at(keyShaped), `a key-shaped string (${keyShaped[0].slice(0, 8)}…): no key in the code, not even a sample's; write an obvious stand-in (S3)`);
  if (where.startsWith("stacks/")) continue;

  if (!/^(?:lib\/api|house\/live|house\/stand-in)\//.test(where)) {
    const network = NETWORK.exec(code);
    if (network) fail(path, at(network), `\`${network[0]}\`: data comes through useApiQuery, apiSend or apiFetch (@/lib/api), which carry the session only to this origin's /api/ (S1)`);
  }
  if (where !== "lib/api/request.ts") {
    const direct = /\bauthFetch\b/.exec(code);
    if (direct) fail(path, at(direct), "authFetch outside @/lib/api: it attaches the session to any address. Use apiFetch, apiSend or useApiQuery (S1)");
  }
  if (!where.startsWith("lib/api/")) {
    for (const match of code.matchAll(CLIENT_CALL)) {
      const argument = match[2].trim();
      if (/^["'`](?:https?:)?\/\//.test(argument)) fail(path, at(match), `${match[1]} to another host: the API is this origin's /api/ (S1)`);
      else if (/^(?:pages|domain|app)\//.test(where) && !API_PATH.test(argument)) fail(path, at(match), `${match[1]}(${argument.slice(0, 30)}…): a screen's path is written out, "/api/…" or \`/api/…\`, never taken from data (S1)`);
    }
  }

  for (const match of code.matchAll(/import\s+\{([^}]*)\}\s+from\s+"@timbal-ai\/timbal-react[^"]*"/g)) {
    for (const name of match[1].split(",").map((part) => part.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0])) {
      if (RUNTIME_RENDERERS.test(name)) fail(path, at(match), `imports ${name} from the runtime: it draws model or tool HTML. The thread draws artifacts with its own renderers (src/chat/thread/slots.ts) (S2)`);
      if (name === "Thread" && where !== "chat/thread/chat-thread-view.tsx") fail(path, at(match), "the runtime's Thread outside ChatThreadView: mount ChatThread or the copilot, whose registry draws only the house's renderers (S2)");
      if (name === "ArtifactView" && !where.startsWith("chat/thread/")) fail(path, at(match), "ArtifactView outside the thread: outside its registry it falls back to the runtime's renderers (S2)");
    }
  }

  for (const match of code.matchAll(/\buseEffect\(/g)) {
    const body = blockAfter(code, match.index);
    const write = /\b(?:apiSend|apiRequest)\(|\bapiFetch\([^)]*\bmethod:\s*["'`](?:POST|PUT|PATCH|DELETE)/.exec(body);
    if (write) warn(path, at(match), "a write inside an effect: a write runs from a click or a submit, never from a page load or a URL (S4)");
  }

  for (const match of code.matchAll(/<a\b[^>]*>/g)) {
    const tag = match[0];
    if (/\btarget="_blank"/.test(tag) && !/\brel="[^"]*noopener/.test(tag)) fail(path, at(match), 'a link to a new tab without rel="noopener noreferrer" (S5)');
    const href = /\bhref=\{\s*([^}]*)\}/.exec(tag)?.[1];
    const checked = href && new RegExp(`\\bconst\\s+${href.trim().match(/^\w+/)?.[0] ?? "-"}\\s*=\\s*safeHref\\(`).test(code);
    if (href && !checked && !/^(?:safe\w*\b|["'`](?:\/|#|mailto:))/.test(href.trim())) fail(path, at(match), `href={${href.trim().slice(0, 30)}}: a link from data goes through safeHref (@/lib/safe-url) (S5)`);
  }
  const opened = /\bwindow\.open\(\s*(?!safe)/.exec(code);
  if (opened) fail(path, at(opened), "window.open with an address not passed through safeHref (@/lib/safe-url) (S5)");

  const keeps = /\b(?:localStorage|sessionStorage)\b/.exec(code);
  if (keeps && !DEVICE_KEYS.has(where) && !/import\s*\{[^}]*\bstorageKey\b[^}]*\}\s*from\s*"@\/lib\/storage"/.test(code)) {
    fail(path, at(keeps), "the browser's storage without storageKey (@/lib/storage): only preferences, under house: keys, which sign-out clears (S6)");
  }
  if (where !== "lib/sign-out.ts") {
    const logout = /\.logout\(/.exec(code);
    if (logout) fail(path, at(logout), "a sign-out of its own: signOut (@/lib/sign-out) also clears what the browser kept (S6)");
  }

  for (const match of code.matchAll(/addEventListener\(\s*["']message["']/g)) {
    if (!/\bevent\.source\b|\.source\s*!==?\s*window\.parent/.test(code.slice(match.index, match.index + 600))) fail(path, at(match), "a message listener that does not check who sent it: read it only when event.source is window.parent (S9)");
  }
}

{
  const slots = readFileSync(join(SRC, "chat/thread/slots.ts"), "utf8");
  const registry = /chatArtifactRenderers[^=]*=\s*\{([^}]*)\}/.exec(slots)?.[1] ?? "";
  const kinds = [...registry.matchAll(/(\w+)\s*:/g)].map((match) => match[1]);
  const extra = kinds.filter((kind) => !["question", "chart", "table", "json"].includes(kind));
  if (kinds.length === 0 || extra.length > 0) fail(join(SRC, "chat/thread/slots.ts"), 0, `the thread's registry draws ${extra.join(", ") || "nothing it can name"}: only question, chart, table and json (S2)`);
  if (!/override:\s*true/.test(readFileSync(join(SRC, "chat/thread/chat-thread-view.tsx"), "utf8"))) fail(join(SRC, "chat/thread/chat-thread-view.tsx"), 0, "the thread's artifacts without `override: true`: the runtime's renderers (HTML in a frame) would join the house's (S2)");
}

for (const name of [".env.example", "src/vite-env.d.ts", "vite.config.ts", "index.html", "README.md", "AGENTS.md", "DESIGN.md"]) {
  const path = join(ROOT, name);
  if (!existsSync(path)) continue;
  const text = readFileSync(path, "utf8");
  const keyName = KEY_NAME.exec(text);
  if (keyName) fail(path, lineOf(text, keyName.index), `${keyName[0]}: every VITE_ value is public in the bundle. A credential lives in the API (S3)`);
  const keyShaped = KEY_SHAPED.exec(text);
  if (keyShaped) fail(path, lineOf(text, keyShaped.index), `a key-shaped string (${keyShaped[0].slice(0, 8)}…) (S3)`);
}

/* ── 10: the base components are as their snapshot says ───────────────────────── */
// Nobody writes them there: a check that passed stands until any file it reads has a new stamp.
function stacksStamp() {
  const hash = createHash("sha256");
  const add = (path) => {
    const info = statSync(path, { throwIfNoEntry: false });
    if (info?.isDirectory()) for (const name of readdirSync(path).sort()) add(join(path, name));
    else hash.update(`${rel(path)} ${info ? `${info.size} ${info.mtimeMs} ${info.ctimeMs}` : "none"}\n`);
  };
  for (const name of ["src/stacks", "scripts", "registry/stacks.md", "src/app/config.ts"]) add(join(ROOT, name));
  return hash.digest("hex");
}
{
  const cache = join(ROOT, "node_modules/.cache/stacks-check.json");
  const stamp = stacksStamp();
  let passed;
  try {
    passed = JSON.parse(readFileSync(cache, "utf8"));
  } catch {
    passed = undefined;
  }
  if (passed?.stamp === stamp) console.log(passed.said);
  else {
    const stacks = spawnSync(process.execPath, [join(ROOT, "scripts/stacks-sync.mjs"), "--check"], { encoding: "utf8" });
    if (stacks.status !== 0) failures.push((stacks.stderr || stacks.stdout).trim());
    else {
      console.log(stacks.stdout.trim());
      if (existsSync(join(ROOT, "node_modules"))) {
        mkdirSync(dirname(cache), { recursive: true });
        writeFileSync(cache, JSON.stringify({ stamp, said: stacks.stdout.trim() }));
      }
    }
  }
}

/* ── 11: the platform's own gate ─────────────────────────────────── */
// Include the installed runtime's lint regardless of how the host runs its checks. It reads the product's code:
// the house and the gallery ship with the kit, and paint the colours of their data inline.
const platformLint = join(ROOT, "node_modules/@timbal-ai/timbal-react/dist/cli/timbal-ui-lint.mjs");
if (existsSync(platformLint)) {
  const files = own.filter((path) => path.endsWith(".tsx") && !/^src\/(?:house|gallery)\//.test(rel(path)));
  // It exits before a long answer has left the pipe: a few files at a time, and a cut answer is never a pass.
  for (let from = 0; from < files.length; from += 100) {
    const run = spawnSync(process.execPath, [platformLint, "--strict", "--json", ...files.slice(from, from + 100)], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    let report;
    try {
      report = JSON.parse(run.stdout);
    } catch {
      failures.push(`the platform's lint gave no readable answer (exit ${run.status}): ${String(run.stderr).trim().slice(0, 200) || "cut output"}`);
      continue;
    }
    for (const file of report.files ?? []) {
      if (file.passed) continue;
      for (const finding of file.findings ?? []) fail(file.file, finding.line, `the platform's lint (${finding.rule}): ${String(finding.message).split(". ")[0]}`);
    }
  }
}

// 14. No drawer for a record (R7): the product's pages and the example screens open a record on its own route.
for (const folder of ["pages", "gallery/screens"]) {
  const root = join(SRC, folder);
  if (!existsSync(root)) continue;
  for (const path of walk(root)) {
    for (const problem of drawerProblems(rel(path), readFileSync(path, "utf8"))) fail(path, problem.line, problem.message);
  }
}

// 15. How much a screen asks (R1, R3, R7, R9). Each page is read with the files beside it that it draws.
{
  const read = (path) => ({ path, text: readFileSync(path, "utf8") });
  const told = new Set();
  const tell = ({ path, line, message, warn: soft }) => {
    const once = `${path}:${line}:${message}`;
    if (told.has(once)) return;
    told.add(once);
    (soft ? warn : fail)(path, line, message);
  };
  if (!placeholder) for (const [path, { files }] of screens) loadProblems([...files].map(read), { entry: path === entry }).forEach(tell);
  // How wide each page is (R8): the reason is the work's, and a product where nobody chose is all `full`.
  if (!placeholder) {
    const widths = new Map([...screens].filter(([path]) => path !== entry && !/\/settings\//.test(path)).map(([path, { files }]) => [path, [...files].map(read)]));
    for (const files of widths.values()) [...widthProblems(files), ...rowProblems(files)].forEach(tell);
    const frames = [...widths.values()].map(frameWidth).filter((width) => width && width !== "record");
    if (frames.length > 4 && frames.every((width) => width === "full")) warn(designPath, 0, `${frames.length} pages and every one as wide as the window: a decision, a short list or a form reads better in \`column\`, \`reading\` or \`form\` (registry/screens.md §1, R8)`);
  }
  toneProblems([join(SRC, "app/states.ts"), ...walk(join(SRC, "pages")), ...(existsSync(join(SRC, "domain")) ? walk(join(SRC, "domain")) : [])].filter((path) => existsSync(path)).map(read)).forEach(tell);
  // The kit is blocks first: a product of several screens that mounts none was drawn from scratch.
  const mountedBlocks = new Set([...screens.values()].flatMap(({ rendered }) => [...blockSlugs].filter((slug) => rendered.has(slug.replaceAll("-", "")))));
  const work = mounted.filter(({ route }) => !/^\/(?:chat|settings|gallery)|:\w+|\/(?:new|edit|nuev[oa]|editar|nou|nova)\b/.test(route));
  // Advisory: a floor here only makes a builder add pieces to reach it.
  const drawn = contentPieces([...screens.values()].flatMap(({ imports }) => [...imports]));
  if (!placeholder && work.length > 3 && drawn.length < 8) {
    warn(designPath, 0, `${work.length} places to work drawn with ${drawn.length} pieces of over three hundred (${drawn.map((name) => name.split("/").at(-1)).join(", ")}): is each screen showing its own thing, or the same list with other words? Search for what each one has to show (\`bun run ux:find <what it says>\`), and add nothing that answers no question (R3)`);
  }
  if (!placeholder && work.length > 3 && !mountedBlocks.size) {
    // Advisory too: as a failure it put a block nobody needed on the first screen.
    warn(designPath, 0, `${work.length} places to work and none of the house's ${blockSlugs.size} blocks: was each drawn from scratch? Look at the closest ones (\`preview\`, registry/mcp.md) for the key step, and mount one whole where it fits the work (R3)`);
  }
}

for (const warning of warnings) console.warn(`  warn  ${warning}`);
if (failures.length > 0) {
  console.error(`design-check: ${failures.length} problem${failures.length === 1 ? "" : "s"}\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

/* ── 12: import inventory only. An adapted interaction or an original composition isn't an import. ── */
const imported = new Set([...screens.values()].flatMap(({ imports }) => [...imports]));
const stacksUsed = (pieces) => [...pieces].flatMap((specifier) => /^@\/stacks\/ui\/([\w-]+)$/.exec(specifier)?.[1] ?? []);
const stacksIn = stacksUsed(imported);
const housePieces = [...readFileSync(join(SRC, "house/catalog.ts"), "utf8").matchAll(/\bfrom: "(@\/[^"]+)"/g)].map((match) => match[1]);
const houseIn = housePieces.filter((from) => imported.has(from));
const stacksAll = existsSync(join(SRC, "stacks/ui")) ? readdirSync(join(SRC, "stacks/ui")).length : 0;
console.log(
  `design-check: ${screens.size} mounted page${screens.size === 1 ? "" : "s"} passed. Imports only: ${stacksIn.length} of the ${stacksAll} base components, ${houseIn.length} of the house's ${housePieces.length} pieces. This does not measure adaptation or distinctness.`,
);
const mainPieces = new Set(Object.values(OBJECTS).flat());
for (const [path, { imports: pieces }] of screens) {
  const used = stacksUsed(pieces);
  if (used.length < 3 || used.some((slug) => !BASICS.has(slug))) continue;
  if ([...pieces].some((name) => name.startsWith("@/house/") && mainPieces.has(name.split("/").at(-1)))) continue;
  console.log(`  note  ${rel(path)} imports only generic base controls (${used.slice(0, 5).join(", ")}${used.length > 5 ? "…" : ""}). Check the decision against \`bun run stacks:find <action and constraint>\`. A plain form or a bespoke interaction may already fit.`);
}
