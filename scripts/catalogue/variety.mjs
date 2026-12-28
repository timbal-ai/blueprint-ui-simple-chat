/**
 * How far apart two products are, read from their code: how they open, the picture, what follows and how it is laid
 * out, and the look (`config.look`). The same kit must not give the same app twice.
 *
 *   bun run design:variety                      this product beside the examples of the gallery
 *   bun run design:variety <app> <app> …        several built products beside each other
 *   bun run design:variety --recent=<file>      beside the prints a host keeps of what it built last
 *   bun run design:variety --json               this product's print, for that file
 *
 * It says how alike two are, from 0 to 1, and leaves with 1 when a pair reaches `ALIKE`. It cannot say which is better.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { DEFAULT_ACCENT, hueApart } from "../checks/look.mjs";
import { pageUsage, productRoutes } from "../checks/product-pages.mjs";
import { startShape } from "../checks/start-screen.mjs";

export const ALIKE = 0.5;
/** The same, for the page without its look: from here it is an example with other words. */
export const COPIED = 0.7;
const LOOK = /\baccent:\s*"(#[0-9a-fA-F]{6})",\s*nav:\s*"(\w+)",\s*rail:\s*"(\w+)",\s*corners:\s*"(\w+)"/;
const DEEP = new Set(["dark", "navy", "forest", "brand"]);
/** The three openings that read the same from afar: words, a picture, cards after it. */
const CARDED = new Set(["ask", "scene", "split"]);
/** What a product wears when nobody chose. */
const UNDRESSED = { accent: DEFAULT_ACCENT, nav: "rail", rail: "dark", corners: "soft" };

/** The look written in a file: a product's config, or an example's own. */
export function lookOf(text) {
  const [, accent, nav, rail, corners] = LOOK.exec(text) ?? [];
  return accent ? { accent, nav, rail, corners } : UNDRESSED;
}

const print = (name, files, look) => ({ name, ...startShape(files), look });
const load = (path) => ({ path, text: readFileSync(path, "utf8") });

/** A product's print, from its folder. Nothing while `/` is still the kit's placeholder. */
export function productPrint(root) {
  const src = join(root, "src");
  const home = productRoutes(readFileSync(join(src, "App.tsx"), "utf8")).find(({ route }) => route === "/");
  const path = home && join(src, `${home.module}.tsx`);
  if (!path || !existsSync(path)) return undefined;
  const files = [path, ...[...pageUsage(src, path).files].filter((file) => file !== path)].map(load);
  if (/@placeholder\b/.test(files[0].text)) return undefined;
  const config = readFileSync(join(src, "app/config.ts"), "utf8");
  const name = /VITE_APP_TITLE \|\| "([^"]+)"|\bname: "([^"]+)"/.exec(config);
  return print(name?.[1] ?? name?.[2] ?? basename(root), files, lookOf(config));
}

/** The prints a host keeps: one product's, or a list of them. */
export const readPrints = (path) => [JSON.parse(readFileSync(path, "utf8"))].flat(2);

export function examplePrints(root) {
  const folder = join(root, "src/gallery/starts");
  if (!existsSync(folder)) return [];
  return readdirSync(folder).filter((file) => file.endsWith("-start.tsx")).map((file) => {
    const source = load(join(folder, file));
    return print(file.replace(/\.tsx$/, ""), [source], lookOf(source.text));
  });
}

const shared = (a, b) => {
  const all = new Set([...a, ...b]);
  return all.size ? a.filter((item) => b.includes(item)).length / all.size : 0;
};

/** What two starts have in common, each part with its weight: the shape of the page counts for more than its colour. */
export function alike(a, b, { look = true } = {}) {
  const cells = ({ rows }) => [...new Set(rows.map((row) => row.split("+").length))];
  // An opening that tells (`brief`, `day`, `turn`) has no picture to compare: what follows it weighs for both.
  const pictured = a.scene.length + b.scene.length > 0;
  const parts = {
    opening: a.opening === b.opening ? 0.2 : CARDED.has(a.opening) && CARDED.has(b.opening) ? 0.1 : 0,
    picture: pictured ? 0.2 * shared(a.scene, b.scene) : 0,
    cards: (pictured ? 0.2 : 0.4) * shared(a.cards, b.cards),
    layout: a.rows.length + b.rows.length ? 0.15 * shared(cells(a), cells(b)) : a.opening === b.opening ? 0.15 : 0,
    ...(look && {
      colour: hueApart(a.look.accent, b.look.accent) < 25 ? 0.1 : 0,
      menu: a.look.nav === b.look.nav && DEEP.has(a.look.rail) === DEEP.has(b.look.rail) ? 0.1 : 0,
      corners: a.look.corners === b.look.corners ? 0.05 : 0,
    }),
  };
  const whole = look ? 1 : 0.75;
  return { score: Object.values(parts).reduce((sum, part) => sum + part, 0) / whole, same: Object.entries(parts).filter(([, part]) => part >= 0.05).map(([name]) => name) };
}

/** The closest of `others` to `one`. */
export const closest = (one, others, options) => others.map((other) => ({ name: other.name, ...alike(one, other, options) })).sort((a, b) => b.score - a.score)[0];

const line = ({ name, opening, scene, cards, rows, look }) =>
  `${name}\n  ${opening} · ${scene.join(", ") || "no scene"} · ${cards.join(", ") || "no cards"}${rows.length ? ` · ${rows.join(" / ")}` : ""}\n  ${look.accent} · ${look.nav} · ${look.rail} · ${look.corners}`;
const say = (a, b) => {
  const { score, same } = alike(a, b);
  console.log(`${score >= ALIKE ? "ALIKE " : "      "}${score.toFixed(2)}  ${a.name} — ${b.name}${same.length ? `  (${same.join(", ")})` : ""}`);
  return score >= ALIKE;
};

function main(args) {
  const root = resolve(import.meta.dirname, "../..");
  const folders = args.filter((arg) => !arg.startsWith("--"));
  const recent = args.find((arg) => arg.startsWith("--recent="))?.slice(9);
  const prints = (folders.length ? folders.map((folder) => resolve(folder)) : [root]).map((folder) => {
    const found = productPrint(folder);
    if (!found) throw new Error(`${folder}: "/" is not built yet.`);
    return found;
  });
  if (args.includes("--json")) return console.log(JSON.stringify(folders.length ? prints : prints[0]));
  for (const one of prints) console.log(line(one));
  console.log("");
  const others = recent ? readPrints(recent) : prints.length > 1 ? [] : examplePrints(root);
  const pairs = others.length ? prints.flatMap((one) => others.map((other) => [one, other])) : prints.flatMap((one, i) => prints.slice(i + 1).map((other) => [one, other]));
  const met = pairs.map(([a, b]) => say(a, b)).filter(Boolean).length;
  if (met) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
